param([string]$BaseUrl = 'http://127.0.0.1:8080/api')
$ErrorActionPreference = 'Stop'
$base = $BaseUrl.TrimEnd('/')
$utf8 = [System.Text.Encoding]::UTF8

function Login([string]$u, [string]$p) {
    $body = @{ username = $u; password = $p } | ConvertTo-Json -Compress
    $r = Invoke-RestMethod "$base/auth/login" -Method Post -ContentType 'application/json; charset=utf-8' -Body $utf8.GetBytes($body)
    if ($r.code -ne 0) { throw "登录失败 $u : $($r.message)" }
    Write-Host "  login ok: $u"
    return $r.data.token
}
function AuthHeaders([string]$t) { return @{ Authorization = "Bearer $t" } }
function GetApi([string]$path, [string]$t) {
    $r = Invoke-RestMethod "$base$path" -Headers (AuthHeaders $t) -Method Get
    if ($r.code -ne 0) { throw "GET $path 失败: $($r.message)" }
    return $r.data
}
function SendApi([string]$method, [string]$path, [string]$t, $obj) {
    $json = if ($null -eq $obj) { '{}' } else { $obj | ConvertTo-Json -Depth 8 -Compress }
    try {
        $r = Invoke-RestMethod "$base$path" -Headers (AuthHeaders $t) -Method $method -ContentType 'application/json; charset=utf-8' -Body $utf8.GetBytes($json)
    } catch {
        throw "$method $path 失败: $($_.Exception.Message) $($_.ErrorDetails.Message)"
    }
    if ($r.code -ne 0) { throw "$method $path 失败: $($r.message)" }
    return $r.data
}
function ExpectFail([string]$label, [scriptblock]$block) {
    $failed = $false
    try { & $block }
    catch {
        $failed = $true
        Write-Host "  [OK] $label -> $($_.Exception.Message)"
    }
    if (-not $failed) { throw "ASSERT FAILED: $label expected failure but succeeded" }
}

function AssertText([object]$actual, [string]$expected, [string]$label) {
    if ("$actual" -ne $expected) { throw "ASSERT FAILED: $label expected=$expected actual=$actual" }
    Write-Host "  [OK] $label = $actual"
}

function AssertMoney([object]$actual, [string]$expected, [string]$label) {
    if ([decimal]$actual -ne [decimal]$expected) { throw "ASSERT FAILED: $label expected=$expected actual=$actual" }
    Write-Host "  [OK] $label = $actual"
}

Write-Host '=== 0. 登录 ==='
$admin   = Login 'admin' 'admin123'
$cashier = Login 'cashier01' '123456'
$doctor  = Login 'doctor01' '123456'

Write-Host '=== 1. 新患者+挂号+接诊 ==='
$patient = SendApi 'POST' '/patients' $cashier @{
    name = '退费与异常测试'; gender = 'F'; birthDate = '1988-08-08'
    idCard = '110101198808088888'; phone = '13900008888'
    insuranceNo = 'INS20260088'; cardNo = 'S88888888'; address = '测试地址二'
}
$reg = SendApi 'POST' '/registrations' $cashier @{
    patientId = $patient.id; deptId = 1; doctorId = 3; visitType = 'GENERAL'; chiefComplaint = '头痛'
}
SendApi 'POST' "/doctor/registrations/$($reg.id)/start" $doctor $null | Out-Null
Write-Host "  patientId=$($patient.id) registrationId=$($reg.id)"

Write-Host '=== 2. 自费处方 + 退费 ==='
$presc2 = SendApi 'POST' "/doctor/registrations/$($reg.id)/prescriptions" $doctor @{
    type = 'WESTERN'; items = @(@{ drugId = 3; quantity = 1; usageText = '口服'; dosage = '0.3g'; days = 2 }); remark = '退费测试'
}
Write-Host "  prescriptionId=$($presc2.id) total=$($presc2.totalAmount)"
AssertMoney $presc2.totalAmount '18.00' 'self-pay prescription total'
$settle2 = SendApi 'POST' '/settlements/pre-settle' $cashier @{ bizType = 'PRESCRIPTION'; bizId = $presc2.id; settleType = 'SELF' }
$confirmed2 = SendApi 'POST' "/settlements/$($settle2.id)/confirm" $cashier $null
Write-Host "  settleId=$($settle2.id) status=$($confirmed2.status) self=$($confirmed2.selfAmount)"
AssertText $confirmed2.status 'SUCCESS' 'self-pay settle status'
AssertMoney $confirmed2.selfAmount '18.00' 'self-pay amount'
$refund = SendApi 'POST' '/refunds' $cashier @{ settleId = $settle2.id; reason = '患者放弃取药' }
Write-Host "  refundId=$($refund.id) no=$($refund.refundNo) status=$($refund.status) amount=$($refund.amount)"
AssertText $refund.status 'SUCCESS' 'refund status'
AssertMoney $refund.amount '18.00' 'refund amount'
$record = GetApi "/doctor/registrations/$($reg.id)/record" $doctor
$prescAfter = $record.prescriptions | Where-Object { $_.id -eq $presc2.id }
Write-Host "  退费后处方状态=$($prescAfter.status) settleType=$($prescAfter.settleType) total=$($prescAfter.totalAmount)"
AssertText $prescAfter.status 'UNPAID' 'prescription restored after refund'
ExpectFail '同一结算单重复退费' { SendApi 'POST' '/refunds' $cashier @{ settleId = $settle2.id; reason = '重复退费' } | Out-Null }

Write-Host '=== 3. 医保结果未知 -> 查询 -> 成功 ==='
$presc3 = SendApi 'POST' "/doctor/registrations/$($reg.id)/prescriptions" $doctor @{
    type = 'WESTERN'; items = @(@{ drugId = 4; quantity = 1; usageText = '口服'; dosage = '0.5g'; days = 1 }); remark = '异常测试'
}
Write-Host "  prescriptionId=$($presc3.id) total=$($presc3.totalAmount)"
SendApi 'PUT' '/admin/configs/insurance.mock.mode' $admin @{ value = 'UNKNOWN'; remark = 'E2E 异常测试' } | Out-Null
$unknown = SendApi 'POST' '/settlements/pre-settle' $cashier @{ bizType = 'PRESCRIPTION'; bizId = $presc3.id; settleType = 'INSURANCE' }
Write-Host "  settleId=$($unknown.id) status=$($unknown.status)"
AssertText $unknown.status 'UNKNOWN' 'insurance unknown status'
ExpectFail '结果未知时直接确认' { SendApi 'POST' "/settlements/$($unknown.id)/confirm" $cashier $null | Out-Null }
$q1 = SendApi 'POST' "/settlements/$($unknown.id)/query" $cashier $null
Write-Host "  第一次查询 status=$($q1.status)"
AssertText $q1.status 'UNKNOWN' 'first query status'
Start-Sleep -Seconds 1
$q2 = SendApi 'POST' "/settlements/$($unknown.id)/query" $cashier $null
Write-Host "  第二次查询 status=$($q2.status) ins=$($q2.insuranceAmount) self=$($q2.selfAmount)"
AssertText $q2.status 'SUCCESS' 'second query status'
AssertMoney $q2.insuranceAmount '6.80' 'unknown-flow insurance amount'
AssertMoney $q2.selfAmount '1.70' 'unknown-flow self amount'
SendApi 'PUT' '/admin/configs/insurance.mock.mode' $admin @{ value = 'NORMAL'; remark = '恢复' } | Out-Null
ExpectFail '已成功结算重复预结算' { SendApi 'POST' '/settlements/pre-settle' $cashier @{ bizType = 'PRESCRIPTION'; bizId = $presc3.id; settleType = 'SELF' } | Out-Null }

Write-Host '=== 4. 收费员日结 ==='
$close = SendApi 'POST' '/daily-close' $cashier @{}
Write-Host "  closeId=$($close.id) date=$($close.closeDate) total=$($close.totalAmount) ins=$($close.insuranceAmount) self=$($close.selfAmount) refund=$($close.refundAmount) count=$($close.settleCount) status=$($close.status)"
AssertText $close.status 'CLOSED' 'daily close status'
AssertMoney $close.totalAmount '66.50' 'daily close total'
AssertMoney $close.insuranceAmount '49.90' 'daily close insurance'
AssertMoney $close.selfAmount '16.60' 'daily close self'
AssertMoney $close.refundAmount '18.00' 'daily close refund'
if ([int]$close.settleCount -ne 3) { throw "ASSERT FAILED: daily close settleCount expected=3 actual=$($close.settleCount)" }
Write-Host "  [OK] daily close settle count = $($close.settleCount)"
ExpectFail '日结后继续收费' { SendApi 'POST' '/settlements/pre-settle' $cashier @{ bizType = 'PRESCRIPTION'; bizId = $presc3.id; settleType = 'SELF' } | Out-Null }
$list = GetApi '/daily-close' $cashier
Write-Host "  日结记录数=$(@($list).Count)"
if (@($list).Count -lt 1) { throw 'ASSERT FAILED: daily close list is empty' }
Write-Host '=== 附加场景完成 ==='
