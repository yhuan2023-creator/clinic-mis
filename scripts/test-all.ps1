<#
.SYNOPSIS
  Run the clinic backend test suite: unit tests, integration tests, functional E2E tests.
.DESCRIPTION
  Default runs all three stages. Unit tests need no database. Integration tests use the
  local MySQL (MYSQL_PORT, default 3307) and the isolated database clinic_test. Functional
  tests reset clinic_test, start a temporary application on port 18080, run the two E2E
  scripts, and stop the application. The development database "clinic" is never touched.
.EXAMPLE
  powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts\test-all.ps1
.EXAMPLE
  powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts\test-all.ps1 -UnitOnly
.EXAMPLE
  powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts\test-all.ps1 -FunctionalOnly
.EXAMPLE
  powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts\test-all.ps1 -SkipFunctional
#>
param(
    [switch]$UnitOnly,
    [switch]$IntegrationOnly,
    [switch]$FunctionalOnly,
    [switch]$SkipFunctional,
    [int]$FunctionalPort = 18080
)

$ErrorActionPreference = 'Stop'

$selected = @($UnitOnly, $IntegrationOnly, $FunctionalOnly) | Where-Object { $_ }
if ($selected.Count -gt 1) {
    throw 'Use only one of -UnitOnly, -IntegrationOnly or -FunctionalOnly.'
}

$root = Split-Path -Parent $PSScriptRoot
$javaHome = $env:JAVA_HOME
if (-not $javaHome) { $javaHome = Join-Path $root '.tools\jdk-17.0.21+9' }
$java = Join-Path $javaHome 'bin\java.exe'
if (-not (Test-Path $java)) {
    throw "JDK 17 not found. Set JAVA_HOME or install to .tools\jdk-17.0.21+9."
}
$env:JAVA_HOME = $javaHome
$env:PATH = "$javaHome\bin;$env:PATH"

$mvn = Join-Path $root '.tools\apache-maven-3.9.16\bin\mvn.cmd'
if (-not (Test-Path $mvn)) { $mvn = 'mvn.cmd' }
$pom = Join-Path $root 'backend\pom.xml'
$repo = Join-Path $env:TEMP 'clinic-m2'
$mvnBase = @("-Dmaven.repo.local=$repo", '-f', $pom)

function Invoke-Maven([string[]]$goals) {
    & $mvn @($mvnBase + $goals)
    if ($LASTEXITCODE -ne 0) { throw "Maven failed: $($goals -join ' ')" }
}

function Invoke-PrepareTestDb {
    $script = Join-Path $root 'scripts\prepare-test-db.ps1'
    & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $script
    if ($LASTEXITCODE -ne 0) { throw 'prepare-test-db.ps1 failed.' }
}

$runUnit = (-not $IntegrationOnly) -and (-not $FunctionalOnly)
$runIntegration = (-not $UnitOnly) -and (-not $FunctionalOnly)
$runFunctional = (-not $UnitOnly) -and (-not $IntegrationOnly) -and (-not $SkipFunctional)

$unitTests = 'CryptoServiceTest,MaskUtilTest,BizNoServiceTest,JwtUtilTest,MockInsuranceClientTest,SettlementServiceTest,RefundServiceTest'

if ($runUnit) {
    Write-Host ''
    Write-Host '=== Stage 1/3: unit tests ===' -ForegroundColor Cyan
    Invoke-Maven @("-Dtest=$unitTests", 'test')
}

if ($runIntegration) {
    Write-Host ''
    Write-Host '=== Stage 2/3: integration tests (MySQL clinic_test) ===' -ForegroundColor Cyan
    Invoke-PrepareTestDb
    Invoke-Maven @('-Dtest=ClinicApplicationIntegrationTest,AppointmentIntegrationTest', 'test')
}

if ($runFunctional) {
    Write-Host ''
    Write-Host '=== Stage 3/3: functional E2E tests (temporary app + clinic_test) ===' -ForegroundColor Cyan

    $jar = Join-Path $root 'backend\target\clinic-mis.jar'
    if (-not (Test-Path $jar)) {
        Write-Host 'JAR not found, building it first...'
        Invoke-Maven @('-DskipTests', 'package')
    }

    if (Get-NetTCPConnection -LocalPort $FunctionalPort -State Listen -ErrorAction SilentlyContinue) {
        throw "Port $FunctionalPort is already in use. Choose another port with -FunctionalPort."
    }

    # Each functional run starts from a clean clinic_test database.
    Invoke-PrepareTestDb

    $temp = Join-Path $env:TEMP 'clinic-functional'
    New-Item -ItemType Directory -Force -Path $temp | Out-Null
    New-Item -ItemType Directory -Force -Path (Join-Path $temp 'tmp') | Out-Null
    $outLog = Join-Path $temp 'app.out.log'
    $errLog = Join-Path $temp 'app.err.log'
    Remove-Item $outLog, $errLog -ErrorAction SilentlyContinue

    $apiBase = "http://127.0.0.1:$FunctionalPort/api"
    $dbPassword = if ($env:DB_PASSWORD) { $env:DB_PASSWORD } else { 'ClinicDemo@2026' }
    $dbPort = if ($env:MYSQL_PORT) { $env:MYSQL_PORT } else { '3307' }
    $dbUrl = "jdbc:mysql://127.0.0.1:$dbPort/clinic_test?useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true&useSSL=false"
    $appArgs = @(
        '-Dfile.encoding=UTF-8',
        "-Djava.io.tmpdir=$(Join-Path $temp 'tmp')",
        '-jar', $jar,
        "--server.port=$FunctionalPort",
        "--spring.datasource.url=$dbUrl",
        '--spring.datasource.username=clinic',
        "--spring.datasource.password=$dbPassword",
        '--clinic.demo.enabled=true'
    )

    Write-Host "Starting temporary application on $apiBase ..."
    $proc = Start-Process -FilePath $java -ArgumentList $appArgs -WorkingDirectory $root `
        -RedirectStandardOutput $outLog -RedirectStandardError $errLog -PassThru -WindowStyle Hidden

    try {
        $ready = $false
        for ($i = 0; $i -lt 60; $i++) {
            Start-Sleep -Seconds 1
            if ($proc.HasExited) { break }
            try {
                $health = Invoke-RestMethod "$apiBase/health" -TimeoutSec 2
                if ($health.code -eq 0 -and $health.data.status -eq 'UP') { $ready = $true; break }
            } catch { }
        }
        if (-not $ready) {
            Write-Host '--- app stdout tail ---' -ForegroundColor Yellow
            if (Test-Path $outLog) { Get-Content $outLog -Tail 40 }
            Write-Host '--- app stderr tail ---' -ForegroundColor Yellow
            if (Test-Path $errLog) { Get-Content $errLog -Tail 40 }
            throw 'Temporary application did not become healthy.'
        }
        Write-Host 'Temporary application is healthy.'

        & powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $root 'scripts\e2e-test.ps1') -BaseUrl $apiBase
        if ($LASTEXITCODE -ne 0) { throw 'e2e-test.ps1 failed.' }

        & powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $root 'scripts\e2e-extra.ps1') -BaseUrl $apiBase
        if ($LASTEXITCODE -ne 0) { throw 'e2e-extra.ps1 failed.' }
    }
    finally {
        if ($proc -and -not $proc.HasExited) {
            Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
            $proc.WaitForExit(10000) | Out-Null
        }
    }
}

Write-Host ''
Write-Host '=== All requested test stages passed ===' -ForegroundColor Green
