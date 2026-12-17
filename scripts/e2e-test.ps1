param([string]$BaseUrl = 'http://127.0.0.1:8080/api')
$ErrorActionPreference = 'Stop'
$base = $BaseUrl.TrimEnd('/')
$utf8 = [System.Text.Encoding]::UTF8

function Login([string]$u, [string]$p) {
    $body = @{ username = $u; password = $p } | ConvertTo-Json -Compress
    $r = Invoke-RestMethod "$base/auth/login" -Method Post -ContentType 'application/json; charset=utf-8' -Body $utf8.GetBytes($body)
    if ($r.code -ne 0) { throw "登录失败 $u : $($r.message)" }
    Write-Host "  login ok: $u / $($r.data.user.realName) roles=$($r.data.user.roles -join ',')"
    return $r.data.token
}

function AuthHeaders([string]$t) { return @{ Authorization = "Bearer $t" } }

function GetApi([string]$path, [string]$t) {
    $r = Invoke-RestMethod "$base$path" -Headers (AuthHeaders $t) -Method Get
    if ($r.code -ne 0) { throw "GET $path 失败: $($r.message)" }
    return $r.data
}

function PostApi([string]$path, [string]$t, $obj) {
    $json = if ($null -eq $obj) { '{}' } else { $obj | ConvertTo-Json -Depth 8 -Compress }
    try {
        $r = Invoke-RestMethod "$base$path" -Headers (AuthHeaders $t) -Method Post -ContentType 'application/json; charset=utf-8' -Body $utf8.GetBytes($json)
    } catch {
        $detail = $_.ErrorDetails.Message
        throw "POST $path 失败: $($_.Exception.Message) $detail"
    }
    if ($r.code -ne 0) { throw "POST $path 失败: $($r.message)" }
    return $r.data
}

function AssertText([object]$actual, [string]$expected, [string]$label) {
    if ("$actual" -ne $expected) { throw "ASSERT FAILED: $label expected=$expected actual=$actual" }
    Write-Host "  [OK] $label = $actual"
}

function AssertMoney([object]$actual, [string]$expected, [string]$label) {
    if ([decimal]$actual -ne [decimal]$expected) { throw "ASSERT FAILED: $label expected=$expected actual=$actual" }
    Write-Host "  [OK] $label = $actual"
}

Write-Host '=== 1. 登录 ==='
$cashier = Login 'cashier01' '123456'
$doctor  = Login 'doctor01' '123456'
$nurse   = Login 'nurse01' '123456'
$pharm   = Login 'pharmacist01' '123456'
$lab     = Login 'lab01' '123456'
$finance = Login 'finance01' '123456'

Write-Host '=== 2. 建档 ==='
$patient = PostApi '/patients' $cashier @{
    name = '端到端测试患者'; gender = 'M'; birthDate = '1990-05-12'
    idCard = '110101199005129999'; phone = '13800001234'
    insuranceNo = 'INS20260001'; cardNo = 'S12345678'; address = '测试地址'
}
Write-Host "  patientId=$($patient.id) patientNo=$($patient.patientNo) name=$($patient.name) idCard=$($patient.idCard)"
$patientId = $patient.id

Write-Host '=== 3. 挂号 ==='
$reg = PostApi '/registrations' $cashier @{
    patientId = $patientId; deptId = 1; doctorId = 3; visitType = 'GENERAL'; chiefComplaint = '咳嗽三天'
}
Write-Host "  registrationId=$($reg.id) regNo=$($reg.regNo) status=$($reg.status) fee=$($reg.regFee)"
AssertMoney $reg.regFee '10.00' 'registration fee'
$regId = $reg.id

Write-Host '=== 4. 分诊 ==='
$triage = PostApi "/triage/$regId" $nurse @{
    level = '3'; chiefComplaint = '咳嗽三天，无发热'; temperature = 36.8
    pulse = 80; breathing = 18; bloodPressure = '120/80'
}
Write-Host "  triageLevel=$($triage.level) nurse=$($triage.nurseName)"
AssertText $triage.level '3' 'triage level'

Write-Host '=== 5. 医生接诊 ==='
$started = PostApi "/doctor/registrations/$regId/start" $doctor $null
Write-Host "  status=$($started.status) doctor=$($started.doctorName)"
AssertText $started.status 'IN_TREATMENT' 'registration started'

Write-Host '=== 6. 诊断 ==='
$diag = PostApi "/doctor/registrations/$regId/diagnoses" $doctor @{
    icdCode = 'J00'; icdName = '急性上呼吸道感染'; text = '咽部充血，双肺呼吸音清'
}
Write-Host "  diagnosisId=$($diag.id) icd=$($diag.icdName)"

Write-Host '=== 7. 开处方 ==='
$presc = PostApi "/doctor/registrations/$regId/prescriptions" $doctor @{
    type = 'WESTERN'
    items = @(
        @{ drugId = 1; quantity = 2; usageText = '口服'; dosage = '0.5g'; days = 3 }
    )
    remark = '饭后服用'
}
Write-Host "  prescriptionId=$($presc.id) no=$($presc.prescriptionNo) total=$($presc.totalAmount) status=$($presc.status)"
AssertMoney $presc.totalAmount '25.00' 'prescription total'
AssertText $presc.status 'UNPAID' 'prescription status'
$prescId = $presc.id

Write-Host '=== 8. 开检验单 ==='
$labOrder = PostApi "/doctor/registrations/$regId/lab-orders" $doctor @{ labItemIds = @(1, 5) }
Write-Host "  labOrderId=$($labOrder.id) no=$($labOrder.orderNo) total=$($labOrder.totalAmount) paid=$($labOrder.paid)"
AssertMoney $labOrder.totalAmount '33.00' 'lab order total'
$labId = $labOrder.id

Write-Host '=== 9. 待收费 ==='
$pending = GetApi '/settlements/pending' $cashier
Write-Host "  pendingCount=$($pending.Count)"
$pending | ForEach-Object { Write-Host "    $($_.bizType) #$($_.bizId) $($_.bizNo) $($_.patientName) amount=$($_.totalAmount)" }

Write-Host '=== 10. 处方医保预结算+确认 ==='
$p1 = PostApi '/settlements/pre-settle' $cashier @{ bizType = 'PRESCRIPTION'; bizId = $prescId; settleType = 'INSURANCE' }
Write-Host "  settleId=$($p1.id) no=$($p1.settleNo) status=$($p1.status) total=$($p1.totalAmount) ins=$($p1.insuranceAmount) self=$($p1.selfAmount)"
AssertText $p1.status 'PENDING' 'prescription pre-settle status'
AssertMoney $p1.insuranceAmount '20.00' 'prescription insurance amount'
AssertMoney $p1.selfAmount '5.00' 'prescription self amount'
$c1 = PostApi "/settlements/$($p1.id)/confirm" $cashier $null
Write-Host "  confirmed status=$($c1.status) ins=$($c1.insuranceAmount) self=$($c1.selfAmount)"
AssertText $c1.status 'SUCCESS' 'prescription settle status'
AssertMoney $c1.insuranceAmount '20.00' 'confirmed insurance amount'
AssertMoney $c1.selfAmount '5.00' 'confirmed self amount'
$inv1 = PostApi "/settlements/$($p1.id)/print" $cashier $null
Write-Host "  invoice=$($inv1.invoiceNo) status=$($inv1.status)"

Write-Host '=== 11. 检验医保预结算+确认 ==='
$p2 = PostApi '/settlements/pre-settle' $cashier @{ bizType = 'LAB'; bizId = $labId; settleType = 'INSURANCE' }
Write-Host "  settleId=$($p2.id) no=$($p2.settleNo) status=$($p2.status) total=$($p2.totalAmount) ins=$($p2.insuranceAmount) self=$($p2.selfAmount)"
AssertText $p2.status 'PENDING' 'lab pre-settle status'
$c2 = PostApi "/settlements/$($p2.id)/confirm" $cashier $null
Write-Host "  confirmed status=$($c2.status) ins=$($c2.insuranceAmount) self=$($c2.selfAmount)"
AssertText $c2.status 'SUCCESS' 'lab settle status'
AssertMoney $c2.insuranceAmount '23.10' 'lab insurance amount'
AssertMoney $c2.selfAmount '9.90' 'lab self amount'

Write-Host '=== 12. 药房发药 ==='
$disp = PostApi "/pharmacy/$prescId/dispense" $pharm @{ remark = '已核对' }
Write-Host "  dispenseId=$($disp.id) status=$($disp.status) pharmacist=$($disp.pharmacistName)"
AssertText $disp.status 'DISPENSED' 'pharmacy dispense status'

Write-Host '=== 13. 检验接收/采样/报告 ==='
$acc = PostApi "/lab/orders/$labId/accept" $lab $null
Write-Host "  accepted status=$($acc.status)"
$sam = PostApi "/lab/orders/$labId/sample" $lab $null
Write-Host "  sampled status=$($sam.status)"
$report = PostApi "/lab/orders/$labId/report" $lab @{
    results = @(
        @{ labItemId = 1; resultValue = '6.2'; unit = '10^9/L'; refRange = '3.5-9.5' },
        @{ labItemId = 5; resultValue = '5.4'; unit = 'mmol/L'; refRange = '3.9-6.1' }
    )
}
Write-Host "  reported status=$($report.status) items=$(@($report.items).Count)"
AssertText $report.status 'REPORTED' 'lab report status'
if (@($report.items).Count -ne 2) { throw "ASSERT FAILED: lab report items expected=2 actual=$(@($report.items).Count)" }
Write-Host "  [OK] lab report items = $(@($report.items).Count)"

Write-Host '=== 14. 退费（检验单，报告前已结算） ==='
try {
    $refund = PostApi '/refunds' $cashier @{ settleId = $p2.id; reason = '患者取消检验' }
    Write-Host "  refundId=$($refund.id) no=$($refund.refundNo) status=$($refund.status) amount=$($refund.amount)"
} catch {
    Write-Host "  退费预期失败（报告已出）: $($_.Exception.Message)"
}

Write-Host '=== 15. 日结 ==='
$close = PostApi '/daily-close' $finance @{ date = (Get-Date -Format 'yyyy-MM-dd') }
Write-Host "  closeId=$($close.id) date=$($close.closeDate) total=$($close.totalAmount) count=$($close.settleCount) status=$($close.status)"
AssertText $close.status 'CLOSED' 'daily close status'

Write-Host '=== E2E 完成 ==='
