<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">收费结算</h1>
        <p class="page-sub">医保实时结算与纯自费收费，先结算后发药 / 检查</p>
      </div>
      <div class="head-actions">
        <el-tag type="success" effect="plain" size="large">医保接口：{{ mockMode }}</el-tag>
        <el-button :icon="Refresh" @click="refreshAll">刷新</el-button>
      </div>
    </div>

    <el-tabs v-model="tab" class="main-tabs">
      <el-tab-pane name="pending">
        <template #label>待收费 <el-badge :value="bills.length" :hidden="!bills.length" type="danger" /></template>
        <section class="panel">
          <div class="toolbar">
            <el-input v-model="billKeyword" placeholder="处方号 / 检验单号 / 患者姓名" clearable style="width: 300px" @keyup.enter="loadBills" @clear="loadBills">
              <template #prefix><el-icon><Search /></el-icon></template>
            </el-input>
            <el-button @click="loadBills">查询</el-button>
            <div class="spacer"></div>
            <span class="muted small">共 {{ bills.length }} 笔待结算</span>
          </div>

          <el-table :data="bills" v-loading="loadingBills" stripe empty-text="暂无待收费项目">
            <el-table-column label="类型" width="95">
              <template #default="{ row }">
                <el-tag size="small" :type="row.bizType === 'PRESCRIPTION' ? '' : 'success'" effect="plain">
                  {{ row.bizType === 'PRESCRIPTION' ? '处方' : '检验' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="bizNo" label="业务单号" width="165" />
            <el-table-column prop="patientName" label="患者" width="100" />
            <el-table-column prop="doctorName" label="开单医生" width="100" />
            <el-table-column prop="itemCount" label="项目数" width="80" align="center" />
            <el-table-column label="应收金额" width="120">
              <template #default="{ row }"><span class="amount">¥{{ money(row.totalAmount) }}</span></template>
            </el-table-column>
            <el-table-column label="开单时间" min-width="150">
              <template #default="{ row }">{{ formatTime(row.createdAt) }}</template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" size="small" @click="startSettle(row)">收费结算</el-button>
              </template>
            </el-table-column>
          </el-table>
        </section>
      </el-tab-pane>

      <el-tab-pane label="结算记录" name="records">
        <section class="panel">
          <div class="toolbar">
            <el-date-picker v-model="query.date" type="date" value-format="YYYY-MM-DD" placeholder="结算日期" style="width: 150px" @change="loadRecords" />
            <el-select v-model="query.status" placeholder="全部状态" clearable style="width: 130px" @change="loadRecords">
              <el-option v-for="(v, k) in statusMap" :key="k" :label="v.text" :value="k" />
            </el-select>
            <el-select v-model="query.settleType" placeholder="全部类型" clearable style="width: 130px" @change="loadRecords">
              <el-option label="医保结算" value="INSURANCE" />
              <el-option label="纯自费" value="SELF" />
            </el-select>
            <el-input v-model="query.keyword" placeholder="结算号 / 业务单号 / 请求号" clearable style="width: 240px" @keyup.enter="loadRecords" @clear="loadRecords" />
            <el-button @click="loadRecords">查询</el-button>
          </div>

          <el-table :data="records" v-loading="loadingRecords" stripe empty-text="暂无结算记录">
            <el-table-column prop="settleNo" label="结算单号" width="170" />
            <el-table-column prop="bizNo" label="业务单号" width="160" />
            <el-table-column prop="patientName" label="患者" width="95" />
            <el-table-column label="方式" width="90">
              <template #default="{ row }">
                <el-tag size="small" :type="row.settleType === 'INSURANCE' ? 'success' : 'info'" effect="plain">
                  {{ row.settleType === 'INSURANCE' ? '医保' : '自费' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="总额" width="100">
              <template #default="{ row }">¥{{ money(row.totalAmount) }}</template>
            </el-table-column>
            <el-table-column label="医保支付" width="100">
              <template #default="{ row }"><span class="amount-ins">¥{{ money(row.insuranceAmount) }}</span></template>
            </el-table-column>
            <el-table-column label="个人自付" width="100">
              <template #default="{ row }"><span class="amount-self">¥{{ money(row.selfAmount) }}</span></template>
            </el-table-column>
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag size="small" :type="statusMap[row.status]?.type || 'info'" effect="light">{{ statusMap[row.status]?.text || row.status }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="cashierName" label="收费员" width="90" />
            <el-table-column label="结算时间" min-width="150">
              <template #default="{ row }">{{ formatTime(row.paidAt || row.createdAt) }}</template>
            </el-table-column>
            <el-table-column label="操作" width="170" fixed="right">
              <template #default="{ row }">
                <el-button v-if="row.status === 'UNKNOWN'" link type="warning" @click="querySettle(row)">查询结果</el-button>
                <el-button v-if="row.status === 'SUCCESS'" link type="primary" @click="printSettle(row)">打印票据</el-button>
                <el-button link @click="showDetail(row)">详情</el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pager">
            <el-pagination v-model:current-page="query.page" v-model:page-size="query.size" :total="total" :page-sizes="[10, 20, 50]" layout="total, sizes, prev, pager, next" @current-change="loadRecords" @size-change="loadRecords" />
          </div>
        </section>
      </el-tab-pane>
    </el-tabs>

    <!-- 结算对话框 -->
    <el-dialog v-model="settleDialog" title="门诊收费结算" width="620px" :close-on-click-modal="false" @closed="resetSettle">
      <template v-if="bill">
        <div class="bill-head">
          <div class="bh-type">{{ bill.bizType === 'PRESCRIPTION' ? '处方' : '检验申请' }}</div>
          <div class="bh-main">
            <strong>{{ bill.bizNo }}</strong>
            <span>{{ bill.patientName }} · {{ bill.doctorName }} · {{ bill.itemCount }} 个项目</span>
          </div>
          <div class="bh-amount">¥{{ money(bill.totalAmount) }}</div>
        </div>

        <template v-if="step === 'choose'">
          <div class="settle-choice">
            <button type="button" :class="['choice-card', { active: settleType === 'INSURANCE' }]" @click="settleType = 'INSURANCE'">
              <div class="cc-icon ins"><el-icon><Money /></el-icon></div>
              <strong>医保实时结算</strong>
              <span>读取参保待遇，上传明细预结算，患者确认自付后正式结算</span>
              <em>需患者已登记医保人员编号</em>
            </button>
            <button type="button" :class="['choice-card', { active: settleType === 'SELF' }]" @click="settleType = 'SELF'">
              <div class="cc-icon self"><el-icon><Wallet /></el-icon></div>
              <strong>纯自费结算</strong>
              <span>不依赖医保接口，断网时仍可完成收费</span>
              <em>全额由患者个人承担</em>
            </button>
          </div>
          <el-alert v-if="settleType === 'INSURANCE'" type="info" :closable="false" show-icon title="正式结算前会先进行医保预结算，展示医保支付与个人自付金额；患者确认后再提交正式结算。" />
          <el-alert v-else type="success" :closable="false" show-icon title="自费流程完全独立于医保接口，网络中断时也可正常收费。" />
        </template>

        <template v-else>
          <div class="settle-summary">
            <div class="ss-row"><span>结算单号</span><strong class="mono">{{ settle?.settleNo }}</strong></div>
            <div class="ss-row"><span>结算方式</span><strong>{{ settle?.settleType === 'INSURANCE' ? '医保实时结算' : '纯自费' }}</strong></div>
            <div class="ss-row"><span>医疗总费用</span><strong>¥{{ money(settle?.totalAmount) }}</strong></div>
            <div class="ss-row ins"><span>医保统筹支付</span><strong>¥{{ money(settle?.insuranceAmount) }}</strong></div>
            <div class="ss-row self"><span>个人自付</span><strong>¥{{ money(settle?.selfAmount) }}</strong></div>
            <div v-if="settle?.insuranceTradeNo" class="ss-row"><span>医保交易号</span><strong class="mono">{{ settle.insuranceTradeNo }}</strong></div>
          </div>

          <el-alert v-if="settle?.status === 'UNKNOWN'" type="warning" :closable="false" show-icon title="医保交易结果未知：系统已挂起该笔结算，请先查询交易结果，禁止直接重复提交。" />
          <el-alert v-if="settle?.status === 'FAILED'" type="error" :closable="false" show-icon :title="`医保结算失败：${settle.failReason || settle.failCode || '未知原因'}`" />
          <el-alert v-if="step === 'success'" type="success" :closable="false" show-icon title="结算成功，处方 / 检验单状态已回写，可打印票据。" />
        </template>
      </template>

      <template #footer>
        <template v-if="step === 'choose'">
          <el-button @click="settleDialog = false">取消</el-button>
          <el-button type="primary" :loading="working" @click="doPreSettle">预结算</el-button>
        </template>
        <template v-else-if="step === 'preview'">
          <el-button @click="settleDialog = false">稍后处理</el-button>
          <el-button v-if="settle?.status === 'UNKNOWN'" type="warning" :loading="working" @click="doQuery">查询交易结果</el-button>
          <el-button v-else-if="settle?.status === 'FAILED'" type="primary" plain :loading="working" @click="switchSelf">转为自费</el-button>
          <el-button v-else type="primary" :loading="working" @click="doConfirm">确认收费</el-button>
        </template>
        <template v-else>
          <el-button @click="settleDialog = false">关闭</el-button>
          <el-button type="primary" :loading="working" @click="doPrint">打印票据</el-button>
        </template>
      </template>
    </el-dialog>

    <!-- 详情 -->
    <el-dialog v-model="detailDialog" title="结算单详情" width="620px">
      <el-descriptions v-if="detail" :column="2" border size="small">
        <el-descriptions-item label="结算单号">{{ detail.settleNo }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ statusMap[detail.status]?.text }}</el-descriptions-item>
        <el-descriptions-item label="业务单号">{{ detail.bizNo }}</el-descriptions-item>
        <el-descriptions-item label="患者">{{ detail.patientName }}</el-descriptions-item>
        <el-descriptions-item label="方式">{{ detail.settleType === 'INSURANCE' ? '医保' : '自费' }}</el-descriptions-item>
        <el-descriptions-item label="收费员">{{ detail.cashierName }}</el-descriptions-item>
        <el-descriptions-item label="总金额">¥{{ money(detail.totalAmount) }}</el-descriptions-item>
        <el-descriptions-item label="医保支付">¥{{ money(detail.insuranceAmount) }}</el-descriptions-item>
        <el-descriptions-item label="个人自付">¥{{ money(detail.selfAmount) }}</el-descriptions-item>
        <el-descriptions-item label="请求号">{{ detail.requestNo }}</el-descriptions-item>
        <el-descriptions-item label="医保交易号" :span="2">{{ detail.insuranceTradeNo || '-' }}</el-descriptions-item>
        <el-descriptions-item label="失败原因" :span="2">
          <span :style="{ color: detail.failReason ? '#c0392b' : 'inherit' }">{{ detail.failReason || '-' }}</span>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Money, Refresh, Search, Wallet } from '@element-plus/icons-vue'
import { http } from '@/api/http'

const tab = ref('pending')
const bills = ref([])
const billKeyword = ref('')
const loadingBills = ref(false)

const records = ref([])
const total = ref(0)
const loadingRecords = ref(false)
const query = reactive({ page: 1, size: 10, status: null, settleType: null, date: today(), keyword: '' })

const settleDialog = ref(false)
const settleType = ref('INSURANCE')
const bill = ref(null)
const settle = ref(null)
const step = ref('choose')
const working = ref(false)

const detailDialog = ref(false)
const detail = ref(null)

const statusMap = {
  PENDING: { text: '待结算', type: 'info' },
  SETTLING: { text: '结算中', type: 'warning' },
  SUCCESS: { text: '结算成功', type: 'success' },
  FAILED: { text: '结算失败', type: 'danger' },
  UNKNOWN: { text: '结果未知', type: 'warning' },
  REVERSED: { text: '已冲正', type: 'info' }
}

const mockMode = computed(() => {
  const modes = { NORMAL: '正常', FAIL: '故障模拟', TIMEOUT: '超时模拟', NETWORK: '断网模拟', UNKNOWN: '未知模拟' }
  return localStorage.getItem('clinic_mock_mode') || '正常'
})

function today() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function money(v) { return Number(v || 0).toFixed(2) }
function formatTime(v) { return v ? String(v).replace('T', ' ').slice(0, 16) : '-' }

async function loadBills() {
  loadingBills.value = true
  try {
    bills.value = await http.get('/settlements/pending', { keyword: billKeyword.value || undefined })
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    loadingBills.value = false
  }
}

async function loadRecords() {
  loadingRecords.value = true
  try {
    const data = await http.get('/settlements', { ...query })
    records.value = data.records || []
    total.value = data.total || 0
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    loadingRecords.value = false
  }
}

function refreshAll() {
  loadBills()
  loadRecords()
}

function startSettle(row) {
  bill.value = row
  settle.value = null
  settleType.value = 'INSURANCE'
  step.value = 'choose'
  settleDialog.value = true
}

function resetSettle() {
  bill.value = null
  settle.value = null
  step.value = 'choose'
}

async function doPreSettle() {
  if (!bill.value) return
  working.value = true
  try {
    settle.value = await http.post('/settlements/pre-settle', {
      bizType: bill.value.bizType,
      bizId: bill.value.bizId,
      settleType: settleType.value
    })
    step.value = 'preview'
    if (settle.value.status === 'SUCCESS') step.value = 'success'
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    working.value = false
  }
}

async function doConfirm() {
  working.value = true
  try {
    settle.value = await http.post(`/settlements/${settle.value.id}/confirm`)
    if (settle.value.status === 'SUCCESS') {
      step.value = 'success'
      ElMessage.success('结算成功')
      loadBills()
      loadRecords()
    } else if (settle.value.status === 'UNKNOWN') {
      ElMessage.warning('交易结果未知，请先查询')
    } else {
      ElMessage.error(settle.value.failReason || '结算失败')
    }
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    working.value = false
  }
}

async function doQuery() {
  working.value = true
  try {
    settle.value = await http.post(`/settlements/${settle.value.id}/query`)
    if (settle.value.status === 'SUCCESS') {
      step.value = 'success'
      ElMessage.success('查询成功，已完成结算')
      loadBills()
      loadRecords()
    } else if (settle.value.status === 'FAILED') {
      ElMessage.error(settle.value.failReason || '医保返回结算失败')
    } else {
      ElMessage.info('医保仍在处理中，请稍后再次查询')
    }
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    working.value = false
  }
}

async function switchSelf() {
  settleType.value = 'SELF'
  await doPreSettle()
}

async function doPrint() {
  working.value = true
  try {
    settle.value = await http.post(`/settlements/${settle.value.id}/print`)
    printReceipt(settle.value)
    loadRecords()
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    working.value = false
  }
}

async function printSettle(row) {
  try {
    const data = await http.post(`/settlements/${row.id}/print`)
    printReceipt(data)
    loadRecords()
  } catch (e) {
    ElMessage.error(e.message)
  }
}

function printReceipt(s) {
  const w = window.open('', '_blank', 'width=420,height=640')
  if (!w) {
    ElMessage.warning('浏览器拦截了打印窗口，请允许弹窗')
    return
  }
  const html = `
    <html><head><meta charset="utf-8"><title>门诊收费票据</title>
    <style>
      body{font-family:"Microsoft YaHei",monospace;padding:18px;color:#111;font-size:12px}
      h2{text-align:center;margin:0 0 4px;font-size:16px;letter-spacing:2px}
      .sub{text-align:center;font-size:10px;color:#666;margin-bottom:12px}
      .line{border-top:1px dashed #999;margin:10px 0}
      .row{display:flex;justify-content:space-between;margin:6px 0}
      .total{font-size:16px;font-weight:bold}
      .foot{text-align:center;color:#777;font-size:10px;margin-top:16px}
    </style></head><body>
      <h2>仁心门诊部</h2>
      <div class="sub">门诊收费票据（电子）</div>
      <div class="row"><span>票据号</span><span>${s.invoiceNo || '-'}</span></div>
      <div class="row"><span>结算单号</span><span>${s.settleNo || '-'}</span></div>
      <div class="row"><span>患者</span><span>${s.patientName || '-'}</span></div>
      <div class="row"><span>业务单号</span><span>${s.bizNo || '-'}</span></div>
      <div class="row"><span>结算方式</span><span>${s.settleType === 'INSURANCE' ? '医保实时结算' : '纯自费'}</span></div>
      <div class="line"></div>
      <div class="row"><span>医疗总费用</span><span>¥${money(s.totalAmount)}</span></div>
      <div class="row"><span>医保统筹支付</span><span>¥${money(s.insuranceAmount)}</span></div>
      <div class="row total"><span>个人自付</span><span>¥${money(s.selfAmount)}</span></div>
      <div class="line"></div>
      <div class="row"><span>收费员</span><span>${s.cashierName || '-'}</span></div>
      <div class="row"><span>结算时间</span><span>${formatTime(s.paidAt || new Date())}</span></div>
      <div class="foot">本票据为系统演示打印件，不作为正式报销凭证</div>
      <script>window.onload=()=>{window.print()}<\/script>
    </body></html>`
  w.document.write(html)
  w.document.close()
}

function showDetail(row) {
  detail.value = row
  detailDialog.value = true
}

onMounted(() => {
  loadBills()
  loadRecords()
})
</script>

<style scoped>
.head-actions { display: flex; align-items: center; gap: 10px; }
.main-tabs :deep(.el-tabs__header) { margin-bottom: 14px; }
.main-tabs :deep(.el-tabs__item) { font-weight: 600; }
.pager { display: flex; justify-content: flex-end; margin-top: 16px; }

.bill-head { display: flex; align-items: center; gap: 14px; background: #f5f9fc; border: 1px solid #e2edf6; border-radius: 11px; padding: 14px 16px; margin-bottom: 18px; }
.bh-type { background: #e8f2fb; color: #2f6fb5; font-size: 11px; padding: 5px 8px; border-radius: 6px; }
.bh-main { flex: 1; display: flex; flex-direction: column; gap: 4px; }
.bh-main strong { font-size: 14px; font-family: Consolas, monospace; }
.bh-main span { font-size: 11px; color: var(--muted); }
.bh-amount { font-size: 24px; font-weight: 700; color: #b45309; }

.settle-choice { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 14px; }
.choice-card { text-align: left; border: 1.5px solid #e3ebf3; background: #fff; border-radius: 12px; padding: 16px; cursor: pointer; transition: all .15s; display: flex; flex-direction: column; gap: 6px; }
.choice-card:hover { border-color: #b8d6e8; }
.choice-card.active { border-color: #2f7de1; background: #f7fbff; box-shadow: 0 5px 16px rgba(47, 125, 225, .10); }
.cc-icon { width: 38px; height: 38px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 19px; margin-bottom: 3px; }
.cc-icon.ins { background: #e8f8f4; color: #169c93; }
.cc-icon.self { background: #fdf3e6; color: #b45309; }
.choice-card strong { font-size: 14px; }
.choice-card span { font-size: 11px; color: #6d8093; line-height: 1.6; }
.choice-card em { font-style: normal; font-size: 10px; color: #a2b0be; }

.settle-summary { background: #fbfcfe; border: 1px solid #e9eff5; border-radius: 11px; padding: 14px 16px; margin-bottom: 14px; }
.ss-row { display: flex; justify-content: space-between; padding: 7px 0; font-size: 12.5px; border-bottom: 1px dashed #edf2f7; }
.ss-row:last-child { border-bottom: none; }
.ss-row span { color: #71869a; }
.ss-row.ins strong { color: #169c93; }
.ss-row.self strong { color: #b45309; font-size: 22px; }

@media (max-width: 720px) {
  .settle-choice { grid-template-columns: 1fr; }
}
</style>
