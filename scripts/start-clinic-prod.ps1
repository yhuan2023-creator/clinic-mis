#requires -version 5.1
# Production/delivery launcher.
# ASCII-only on purpose: Windows PowerShell 5.1 reads BOM-less scripts as ANSI.
$ErrorActionPreference = 'Stop'
$OutputEncoding = New-Object System.Text.UTF8Encoding($false)
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$root      = Split-Path -Parent $PSScriptRoot
$base      = Join-Path $env:LOCALAPPDATA 'ClinicMIS'
$runtime   = Join-Path $root '.runtime'
$dataDir   = Join-Path $base 'mysql-data'
$runDir    = Join-Path $runtime 'app'
$myIni     = Join-Path $base 'my.ini'
$appPid    = Join-Path $runtime 'app.pid'
$envFile   = Join-Path $root '.env'

function Import-DotEnv([string]$path) {
    Get-Content -LiteralPath $path -Encoding UTF8 | ForEach-Object {
        $line = $_.Trim()
        if ($line.Length -eq 0 -or $line.StartsWith('#')) { return }
        $idx = $line.IndexOf('=')
        if ($idx -lt 1) { return }
        $key = $line.Substring(0, $idx).Trim()
        $value = $line.Substring($idx + 1).Trim()
        if ($value.Length -ge 2 -and $value.StartsWith('"') -and $value.EndsWith('"')) {
            $value = $value.Substring(1, $value.Length - 2)
        }
        [Environment]::SetEnvironmentVariable($key, $value, 'Process')
    }
}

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
    & $mysql '--host=127.0.0.1' "--port=$mysqlPort" '--user=root' '--default-character-set=utf8mb4' -e $sql
    if ($LASTEXITCODE -ne 0) { throw "mysql command failed: $sql" }
}

function Import-SqlFile([string]$path) {
    $text = Get-Content -LiteralPath $path -Raw -Encoding UTF8
    $text | & $mysql '--host=127.0.0.1' "--port=$mysqlPort" '--user=root' '--default-character-set=utf8mb4'
    if ($LASTEXITCODE -ne 0) { throw "SQL import failed: $path" }
}

if (-not (Test-Path -LiteralPath $envFile)) {
    throw 'Missing .env. Copy .env.example to .env and fill in the required values.'
}
Import-DotEnv $envFile

foreach ($name in @('DB_PASSWORD', 'CLINIC_ADMIN_PASSWORD', 'CLINIC_AES_KEY', 'CLINIC_HMAC_KEY', 'CLINIC_JWT_SECRET')) {
    $value = [Environment]::GetEnvironmentVariable($name, 'Process')
    if ([string]::IsNullOrWhiteSpace($value)) {
        throw "Required setting $name is missing. Fill it in .env."
    }
}

$dbUser = if ($env:DB_USERNAME) { $env:DB_USERNAME } else { 'clinic' }
$dbPassword = $env:DB_PASSWORD
$port = if ($env:CLINIC_PORT) { [int]$env:CLINIC_PORT } else { 8080 }
$mysqlPort = if ($env:MYSQL_PORT) { [int]$env:MYSQL_PORT } else { 3307 }
$base = if ($env:CLINIC_BASE) { $env:CLINIC_BASE } else { Join-Path $env:LOCALAPPDATA 'ClinicMIS' }
$dataDir = Join-Path $base 'mysql-data'
$myIni = Join-Path $base 'my.ini'
$backup = Join-Path $base 'backup\clinic-backup.sql'
if (-not $env:DB_URL) {
    $env:DB_URL = "jdbc:mysql://127.0.0.1:$mysqlPort/clinic?useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai&useSSL=false&allowPublicKeyRetrieval=true&rewriteBatchedStatements=true"
}

$mysqlHome = if ($env:MYSQL_HOME) { $env:MYSQL_HOME } else { 'C:\Program Files\MySQL\MySQL Server 8.0' }
$mysqld    = Join-Path $mysqlHome 'bin\mysqld.exe'
$mysql     = Join-Path $mysqlHome 'bin\mysql.exe'

$java = if ($env:CLINIC_JAVA) { $env:CLINIC_JAVA }
        elseif (Test-Path (Join-Path $root '.tools\jdk-17.0.21+9\bin\java.exe')) { Join-Path $root '.tools\jdk-17.0.21+9\bin\java.exe' }
        elseif ($env:JAVA_HOME) { Join-Path $env:JAVA_HOME 'bin\java.exe' }
        else { $null }

$jar = Join-Path $root 'app\clinic-mis.jar'
if (-not (Test-Path -LiteralPath $jar)) { $jar = Join-Path $root 'backend\target\clinic-mis.jar' }

New-Item -ItemType Directory -Force -Path $base, (Join-Path $base 'backup'), $runtime, $runDir, (Join-Path $runtime 'tmp') | Out-Null

if (-not $java -or -not (Test-Path -LiteralPath $java)) { throw "JDK 17 not found. Set JAVA_HOME or CLINIC_JAVA in .env." }
if (-not (Test-Path -LiteralPath $jar)) { throw "Application jar not found: $jar" }
if (-not (Test-Path -LiteralPath $mysqld)) { throw "MySQL not found. Set MYSQL_HOME in .env." }

# ---- MySQL ----
if (-not (Test-Path (Join-Path $dataDir 'mysql'))) {
    Write-Host 'Initializing a new MySQL instance...'
    New-Item -ItemType Directory -Force -Path $dataDir | Out-Null
    & $mysqld "--initialize-insecure" "--basedir=$mysqlHome" "--datadir=$dataDir"
    if ($LASTEXITCODE -ne 0) { throw 'MySQL initialization failed.' }
}

$p = $base.Replace('\', '/')
if (-not (Test-Path -LiteralPath $myIni)) {
    $ini = @"
[mysqld]
basedir=$($mysqlHome.Replace('\','/'))
datadir=$p/mysql-data
port=$mysqlPort
mysqlx=0
skip-log-bin
character-set-server=utf8mb4
collation-server=utf8mb4_0900_ai_ci
tmpdir=$p/tmp
log-error=$p/mysql-err.log
pid-file=$p/mysql.pid
[client]
port=$mysqlPort
default-character-set=utf8mb4
"@
    $ini | Set-Content -Encoding ascii $myIni
}
New-Item -ItemType Directory -Force -Path (Join-Path $base 'tmp') | Out-Null

if (-not (Test-Port $mysqlPort)) {
    Write-Host "Starting MySQL on port $mysqlPort..."
    Start-Process -FilePath $mysqld -ArgumentList "--defaults-file=$myIni" -WindowStyle Hidden | Out-Null
    if (-not (Wait-Port $mysqlPort 60)) {
        $log = Join-Path $base 'mysql-err.log'
        if (Test-Path $log) { Get-Content $log -Tail 30 }
        throw "MySQL did not start within 60 seconds."
    }
}

# First run: create schema + reference data, but never demo users.
$count = (& $mysql '--host=127.0.0.1' "--port=$mysqlPort" '--user=root' '--default-character-set=utf8mb4' -N -e "SELECT COUNT(*) FROM information_schema.schemata WHERE schema_name='clinic'").Trim()
if ($count -eq '0') {
    if (Test-Path -LiteralPath $backup) {
        Write-Host 'Restoring database from the last backup...'
        Import-SqlFile $backup
    } else {
        Write-Host 'Importing schema.sql and seed.sql...'
        Import-SqlFile (Join-Path $root 'sql\schema.sql')
        Import-SqlFile (Join-Path $root 'sql\seed.sql')
    }
}

$escaped = $dbPassword.Replace("'", "''")
Invoke-MySql "CREATE USER IF NOT EXISTS '$dbUser'@'%' IDENTIFIED BY '$escaped'; ALTER USER '$dbUser'@'%' IDENTIFIED BY '$escaped'; GRANT ALL PRIVILEGES ON clinic.* TO '$dbUser'@'%'; FLUSH PRIVILEGES;"

# ---- Application ----
if (Test-Port $port) {
    throw "Port $port is already in use. Stop the running application first."
}

Copy-Item $jar (Join-Path $runDir 'clinic-mis.jar') -Force
$stdout = Join-Path $runDir 'app.out.log'
$stderr = Join-Path $runDir 'app.err.log'
Remove-Item $stdout, $stderr -Force -ErrorAction SilentlyContinue

Write-Host "Starting clinic application on port $port (profile: prod)..."
$proc = Start-Process -FilePath $java `
    -ArgumentList @('-Dfile.encoding=UTF-8', "-Djava.io.tmpdir=$runtime\tmp", '-jar', (Join-Path $runDir 'clinic-mis.jar'), '--spring.profiles.active=prod', "--server.port=$port") `
    -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr -PassThru
$proc.Id | Set-Content $appPid

$ok = $false
for ($i = 0; $i -lt 90; $i++) {
    Start-Sleep -Milliseconds 500
    try {
        $h = Invoke-RestMethod -Uri "http://127.0.0.1:$port/api/health" -TimeoutSec 2
        if ($h.code -eq 0) { $ok = $true; break }
    } catch { }
}
if (-not $ok) {
    if (Test-Path $stderr) { Get-Content $stderr -Tail 60 }
    throw 'Application did not become healthy. See .runtime/app/app.err.log.'
}

Write-Host ''
Write-Host "Clinic system is ready: http://127.0.0.1:$port"
Write-Host "Login user: $env:CLINIC_ADMIN_USERNAME (password is in .env)"
Start-Process "http://127.0.0.1:$port"
