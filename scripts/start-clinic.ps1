#requires -version 5.1
# Start MySQL 3307 and the clinic application. ASCII-only on purpose:
# Windows PowerShell 5.1 reads BOM-less scripts as ANSI.
$ErrorActionPreference = 'Stop'

$root      = Split-Path -Parent $PSScriptRoot
$base      = Join-Path $env:LOCALAPPDATA 'ClinicMIS'
$runtime   = Join-Path $root '.runtime'
$dataDir   = Join-Path $base 'mysql-data'
$runDir    = Join-Path $runtime 'app'
$myIni     = Join-Path $base 'my.ini'
$backup    = Join-Path $base 'backup\clinic-backup.sql'
$appPid    = Join-Path $runtime 'app.pid'
$mysqlHome = 'C:\Program Files\MySQL\MySQL Server 8.0'
$mysqld    = Join-Path $mysqlHome 'bin\mysqld.exe'
$mysql     = Join-Path $mysqlHome 'bin\mysql.exe'
$java      = Join-Path $root '.tools\jdk-17.0.21+9\bin\java.exe'
$jar       = Join-Path $root 'backend\target\clinic-mis.jar'

function Test-Port([int]$port) {
    $client = New-Object System.Net.Sockets.TcpClient
    try {
        $iar = $client.BeginConnect('127.0.0.1', $port, $null, $null)
        if (-not $iar.AsyncWaitHandle.WaitOne(300)) { return $false }
        $client.EndConnect($iar)
        return $true
    } catch {
        return $false
    } finally {
        $client.Close()
    }
}

function Wait-Port([int]$port, [int]$seconds) {
    $deadline = (Get-Date).AddSeconds($seconds)
    while ((Get-Date) -lt $deadline) {
        if (Test-Port $port) { return $true }
        Start-Sleep -Milliseconds 500
    }
    return $false
}

function Invoke-MySql([string]$sql) {
    & $mysql '--host=127.0.0.1' '--port=3307' '--user=root' '--default-character-set=utf8mb4' -e $sql
    if ($LASTEXITCODE -ne 0) { throw "mysql command failed: $sql" }
}

New-Item -ItemType Directory -Force -Path $base, (Join-Path $base 'backup'), $runtime, $runDir, (Join-Path $runtime 'tmp') | Out-Null

if (-not (Test-Path $java)) { throw "JDK not found: $java" }
if (-not (Test-Path $jar)) { throw "Application jar not found: $jar" }
if (-not (Test-Path $mysqld)) { throw "MySQL not found: $mysqld" }

# ---- MySQL ----
if (-not (Test-Path (Join-Path $dataDir 'mysql'))) {
    Write-Host 'MySQL data directory is missing, initializing a new instance...'
    New-Item -ItemType Directory -Force -Path $dataDir | Out-Null
    & $mysqld "--initialize-insecure" "--basedir=$mysqlHome" "--datadir=$dataDir"
    if ($LASTEXITCODE -ne 0) { throw 'MySQL initialization failed.' }
}

$p = $base.Replace('\', '/')
if (-not (Test-Path $myIni)) {
    $ini = @"
[mysqld]
basedir=C:/Program Files/MySQL/MySQL Server 8.0
datadir=$p/mysql-data
port=3307
mysqlx=0
skip-log-bin
character-set-server=utf8mb4
collation-server=utf8mb4_0900_ai_ci
tmpdir=$p/tmp
log-error=$p/mysql-err.log
pid-file=$p/mysql.pid
[client]
port=3307
default-character-set=utf8mb4
"@
    $ini | Set-Content -Encoding ascii $myIni
}
New-Item -ItemType Directory -Force -Path (Join-Path $base 'tmp') | Out-Null

if (-not (Test-Port 3307)) {
    Write-Host 'Starting MySQL on port 3307...'
    Start-Process -FilePath $mysqld -ArgumentList "--defaults-file=$myIni" -WindowStyle Hidden | Out-Null
    if (-not (Wait-Port 3307 60)) {
        $log = Join-Path $base 'mysql-err.log'
        if (Test-Path $log) { Get-Content $log -Tail 30 }
        throw 'MySQL did not start within 60 seconds.'
    }
}

# First run: restore the logical backup when present.
$count = (& $mysql '--host=127.0.0.1' '--port=3307' '--user=root' '--default-character-set=utf8mb4' -N -e "SELECT COUNT(*) FROM information_schema.schemata WHERE schema_name='clinic'").Trim()
if ($count -eq '0') {
    if (Test-Path $backup) {
        Write-Host 'Restoring database from the last backup...'
        Copy-Item $backup (Join-Path $base 'restore.sql') -Force
        & $mysql '--host=127.0.0.1' '--port=3307' '--user=root' '--default-character-set=utf8mb4' -e "SET NAMES utf8mb4; SOURCE $p/restore.sql;"
        if ($LASTEXITCODE -ne 0) { throw 'Backup restore failed.' }
        Remove-Item (Join-Path $base 'restore.sql') -Force -ErrorAction SilentlyContinue
    } else {
        Write-Host 'Importing schema.sql and seed.sql...'
        Copy-Item (Join-Path $root 'sql\schema.sql') (Join-Path $base 'schema.sql') -Force
        Copy-Item (Join-Path $root 'sql\seed.sql') (Join-Path $base 'seed.sql') -Force
        & $mysql '--host=127.0.0.1' '--port=3307' '--user=root' '--default-character-set=utf8mb4' -e "SET NAMES utf8mb4; DROP DATABASE IF EXISTS clinic; SOURCE $p/schema.sql; SOURCE $p/seed.sql;"
        if ($LASTEXITCODE -ne 0) { throw 'Schema import failed.' }
    }
}

Invoke-MySql "CREATE USER IF NOT EXISTS 'clinic'@'%' IDENTIFIED BY 'ClinicDemo@2026'; GRANT ALL PRIVILEGES ON clinic.* TO 'clinic'@'%'; FLUSH PRIVILEGES;"

# ---- Application ----
if (Test-Port 8080) {
    Write-Host 'Application is already listening on 8080.'
    Start-Process 'http://127.0.0.1:8080'
    exit 0
}

Copy-Item $jar (Join-Path $runDir 'clinic-mis.jar') -Force
$stdout = Join-Path $runDir 'app.out.log'
$stderr = Join-Path $runDir 'app.err.log'
Remove-Item $stdout, $stderr -Force -ErrorAction SilentlyContinue

Write-Host 'Starting clinic application on port 8080...'
$proc = Start-Process -FilePath $java `
    -ArgumentList @('-Dfile.encoding=UTF-8', "-Djava.io.tmpdir=$runtime\tmp", '-jar', (Join-Path $runDir 'clinic-mis.jar'), '--server.port=8080') `
    -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr -PassThru
$proc.Id | Set-Content $appPid

$ok = $false
for ($i = 0; $i -lt 60; $i++) {
    Start-Sleep -Milliseconds 500
    try {
        $h = Invoke-RestMethod -Uri 'http://127.0.0.1:8080/api/health' -TimeoutSec 2
        if ($h.code -eq 0) { $ok = $true; break }
    } catch { }
}
if (-not $ok) {
    if (Test-Path $stderr) { Get-Content $stderr -Tail 40 }
    throw 'Application did not become healthy. See app.err.log.'
}

Write-Host ''
Write-Host 'Clinic system is ready: http://127.0.0.1:8080'
Write-Host 'Login: admin / admin123'
Start-Process 'http://127.0.0.1:8080'
