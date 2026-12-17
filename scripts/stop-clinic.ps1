#requires -version 5.1
# Stop the application, back up the database, then stop MySQL.
$ErrorActionPreference = 'Stop'

$root      = Split-Path -Parent $PSScriptRoot
$base      = Join-Path $env:LOCALAPPDATA 'ClinicMIS'
$appPid    = Join-Path $root '.runtime\app.pid'
$backup    = Join-Path $base 'backup\clinic-backup.sql'
$mysqlHome = 'C:\Program Files\MySQL\MySQL Server 8.0'
$mysqldump = Join-Path $mysqlHome 'bin\mysqldump.exe'
$admin     = Join-Path $mysqlHome 'bin\mysqladmin.exe'

New-Item -ItemType Directory -Force -Path $base, (Join-Path $base 'backup') | Out-Null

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

if (Test-Port 3307) {
    try {
        & $mysqldump '--host=127.0.0.1' '--port=3307' '--user=root' '--default-character-set=utf8mb4' '--databases' 'clinic' "--result-file=$backup"
        if ($LASTEXITCODE -ne 0) { throw 'mysqldump failed' }
        Write-Host 'Database backup updated.'
    } catch {
        Write-Warning 'Database backup failed; MySQL will stay running to avoid data loss.'
        exit 1
    }

    & $admin '--host=127.0.0.1' '--port=3307' '--user=root' shutdown
    Write-Host 'MySQL stopped.'
} else {
    Write-Host 'MySQL is not running.'
}

Write-Host 'Clinic system stopped.'
