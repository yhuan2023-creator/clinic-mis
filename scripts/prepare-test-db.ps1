# Create an isolated test database clinic_test and import schema + seed.
# This never touches the development database clinic.
$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$mysqlHome = if ($env:MYSQL_HOME) { $env:MYSQL_HOME } else { 'C:\Program Files\MySQL\MySQL Server 8.0' }
$mysql = Join-Path $mysqlHome 'bin\mysql.exe'
$port = if ($env:MYSQL_PORT) { $env:MYSQL_PORT } else { '3307' }
$db = 'clinic_test'

if (-not (Test-Path $mysql)) {
    throw "mysql.exe not found: $mysql. Set MYSQL_HOME first."
}

$tmp = Join-Path $env:TEMP 'clinic-test-db'
New-Item -ItemType Directory -Force -Path $tmp | Out-Null

function Convert-SqlForTestDb([string]$path) {
    $sql = Get-Content -Raw -Encoding UTF8 $path
    $sql = $sql -replace 'CREATE DATABASE IF NOT EXISTS clinic\b', "CREATE DATABASE IF NOT EXISTS $db"
    $sql = $sql -replace '(?m)^USE clinic;', "USE $db;"
    return $sql
}

$schema = Convert-SqlForTestDb (Join-Path $root 'sql\schema.sql')
$seed = Convert-SqlForTestDb (Join-Path $root 'sql\seed.sql')
$schemaFile = Join-Path $tmp 'schema-test.sql'
$seedFile = Join-Path $tmp 'seed-test.sql'
Set-Content -Path $schemaFile -Value $schema -Encoding UTF8
Set-Content -Path $seedFile -Value $seed -Encoding UTF8

$rootArgs = @('-h127.0.0.1', "-P$port", '-uroot', '--default-character-set=utf8mb4')
if ($env:MYSQL_ROOT_PASSWORD) {
    $env:MYSQL_PWD = $env:MYSQL_ROOT_PASSWORD
}

Write-Host "[1/4] Recreate test database $db ..."
& $mysql @rootArgs -e "DROP DATABASE IF EXISTS $db; CREATE DATABASE $db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;"
if ($LASTEXITCODE -ne 0) { throw "Failed to create test database. Check MySQL and root access." }

Write-Host "[2/4] Import schema ..."
$schemaPath = $schemaFile.Replace('\', '/')
& $mysql @rootArgs -e "SOURCE $schemaPath"
if ($LASTEXITCODE -ne 0) { throw "Failed to import test schema." }

Write-Host "[3/4] Import seed ..."
$seedPath = $seedFile.Replace('\', '/')
& $mysql @rootArgs -e "SOURCE $seedPath"
if ($LASTEXITCODE -ne 0) { throw "Failed to import test seed." }

Write-Host "[4/4] Grant clinic user access to test database ..."
& $mysql @rootArgs -e "GRANT ALL PRIVILEGES ON $db.* TO 'clinic'@'%'; FLUSH PRIVILEGES;"
if ($LASTEXITCODE -ne 0) { throw "Failed to grant clinic user." }

$tables = & $mysql @rootArgs -N -B -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='$db';"
Write-Host "Test database ready: $db, tables=$tables, port=$port."
