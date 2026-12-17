#requires -version 5.1
# Stop the application, back up the database, then stop MySQL.
# ASCII-only on purpose: Windows PowerShell 5.1 reads BOM-less scripts as ANSI.
$ErrorActionPreference = 'Stop'

$root      = Split-Path -Parent $PSScriptRoot
$base      = if ($env:CLINIC_BASE) { $env:CLINIC_BASE } else { Join-Path $env:LOCALAPPDATA 'ClinicMIS' }
$appPid    = Join-Path $root '.runtime\app.pid'
$backupDir = Join-Path $base 'backup'
$backup    = Join-Path $backupDir 'clinic-backup.sql'
$mysqlPort = if ($env:MYSQL_PORT) { [int]$env:MYSQL_PORT } else { 3307 }
$mysqlHome = if ($env:MYSQL_HOME) { $env:MYSQL_HOME } else { 'C:\Program Files\MySQL\MySQL Server 8.0' }
$mysqldump = Join-Path $mysqlHome 'bin\mysqldump.exe'
$admin     = Join-Path $mysqlHome 'bin\mysqladmin.exe'

New-Item -ItemType Directory -Force -Path $backupDir | Out-Null

function Test-Port([int]$port) {
    $client = New-Object System.Net.Sockets.TcpClient
    try {
        $iar = $client.BeginConnect('127.0.0.1', $port, $null, $null)
        if (-not $iar.AsyncWaitHandle.WaitOne(500)) { return $false }
        $client.EndConnect($iar)
        return $true
    } catch {
        return $false
    } finally {
        $client.Close()
    }
}

if (Test-Path $appPid) {
    $procId = (Get-Content $appPid -ErrorAction SilentlyContinue | Select-Object -First 1)
    if ($procId) {
        try {
            Stop-Process -Id ([int]$procId) -Force -ErrorAction Stop
            Write-Host "Stopped application process $procId."
        } catch {
            Write-Host "Application process $procId was not running."
        }
    }
    Remove-Item $appPid -Force -ErrorAction SilentlyContinue
}

Start-Sleep -Seconds 1

if (Test-Port $mysqlPort) {
    try {
        & $mysqldump '--host=127.0.0.1' "--port=$mysqlPort" '--user=root' '--default-character-set=utf8mb4' '--databases' 'clinic' "--result-file=$backup"
        if ($LASTEXITCODE -ne 0) { throw 'mysqldump failed' }
        Write-Host "Database backup updated: $backup"
    } catch {
        Write-Warning 'Database backup failed; MySQL will stay running to avoid data loss.'
        exit 1
    }

    & $admin '--host=127.0.0.1' "--port=$mysqlPort" '--user=root' shutdown
    Write-Host 'MySQL stopped.'
} else {
    Write-Host 'MySQL is not running.'
}

Write-Host 'Clinic system stopped.'
