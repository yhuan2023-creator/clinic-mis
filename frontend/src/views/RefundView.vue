<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">退费与冲正</h1>
        <p class="page-sub">严格执行“医保冲正 → 本地退款 → 票据作废”，未冲正不得退款</p>
      </div>
      <el-button :icon="Refresh" @click="loadAll">刷新</el-button>
    </div>

    <el-alert type="warning" :closable="false" show-icon>
      <template #title>
        退费顺序：先向医保平台发起冲正，冲正成功后才执行本地退款并作废票据；冲正失败将挂起转人工，未冲正前不会退款。
      </template>
    </el-alert>

    <el-tabs v-model="tab" class="main-tabs">
      <el-tab-pane label="可退费结算单" name="refundable">
        <section class="panel">
          <div class="toolbar">
            <el-date-picker v-model="refDate" type="date" value-format="YYYY-MM-DD" placeholder="结算日期" style="width: 150px" @change="loadRefundable" />
            <el-input v-model="keyword" placeholder="结算号 / 业务单号 / 患者" clearable style="width: 260px" @keyup.enter="loadRefundable" @clear="loadRefundable" />
            <el-button @click="loadRefundable">查询</el-button>
            <div class="spacer"></div>
            <span class="muted small">仅显示结算成功且未退费的单据</span>
          </div>

          <el-table :data="refundable" v-loading="loading" stripe empty-text="暂无可退费结算单">
            <el-table-column prop="settleNo" label="结算单号" width="170" />
            <el-table-column prop="bizNo" label="业务单号" width="160" />
            <el-table-column prop="patientName" label="患者" width="100" />
            <el-table-column label="方式" width="90">
              <template #default="{ row }">
                <el-tag size="small" :type="row.settleType === 'INSURANCE' ? 'success' : 'info'" effect="plain">
                  {{ row.settleType === 'INSURANCE' ? '医保' : '自费' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="总额" width="110">
              <template #default="{ row }">¥{{ money(row.totalAmount) }}</template>
            </el-table-column>
            <el-table-column label="医保支付" width="110">
              <template #default="{ row }"><span class="amount-ins">¥{{ money(row.insuranceAmount) }}</span></template>
            </el-table-column>
            <el-table-column label="个人自付" width="110">
              <template #default="{ row }"><span class="amount-self">¥{{ money(row.selfAmount) }}</span></template>
            </el-table-column>
            <el-table-column prop="invoiceNo" label="票据号" width="150" />
            <el-table-column label="结算时间" min-width="145">
              <template #default="{ row }">{{ formatTime(row.paidAt) }}</template>
            </el-table-column>
            <el-table-column label="操作" width="110" fixed="right">
              <template #default="{ row }">
                <el-button type="danger" plain size="small" @click="openRefund(row)">退费</el-button>
              </template>
            </el-table-column>
          </el-table>
        </section>
      </el-tab-pane>

      <el-tab-pane label="退费记录" name="records">
        <section class="panel">
          <div class="toolbar">
            <el-select v-model="query.status" placeholder="全部状态" clearable style="width: 140px" @change="loadRecords">
              <el-option v-for="(v, k) in statusMap" :key="k" :label="v.text" :value="k" />
            </el-select>
            <el-input v-model="query.keyword" placeholder="退费号 / 结算号 / 患者" clearable style="width: 260px" @keyup.enter="loadRecords" @clear="loadRecords" />
            <el-button @click="loadRecords">查询</el-button>
          </div>

          <el-table :data="records" v-loading="loadingRecords" stripe empty-text="暂无退费记录">
            <el-table-column prop="refundNo" label="退费单号" width="170" />
            <el-table-column prop="settleNo" label="原结算单号" width="170" />
            <el-table-column label="方式" width="90">
              <template #default="{ row }">
                <el-tag size="small" :type="row.refundType === 'INSURANCE' ? 'success' : 'info'" effect="plain">
                  {{ row.refundType === 'INSURANCE' ? '医保' : '自费' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="退费金额" width="110">
              <template #default="{ row }"><span class="amount-self">¥{{ money(row.amount) }}</span></template>
            </el-table-column>
            <el-table-column label="状态" width="110">
              <template #default="{ row }">
                <el-tag size="small" :type="statusMap[row.status]?.type || 'info'" effect="light">{{ statusMap[row.status]?.text || row.status }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="reason" label="退费原因" min-width="160" show-overflow-tooltip />
            <el-table-column prop="operatorName" label="操作员" width="90" />
            <el-table-column label="失败原因" min-width="160" show-overflow-tooltip>
              <template #default="{ row }"><span :style="{ color: row.failReason ? '#c0392b' : '#9aa9b7' }">{{ row.failReason || '-' }}</span></template>
            </el-table-column>
            <el-table-column label="申请时间" width="150">
              <template #default="{ row }">{{ formatTime(row.createdAt) }}</template>
            </el-table-column>
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="{ row }">
                <el-button v-if="row.status === 'MANUAL' || row.status === 'PENDING'" link type="warning" @click="retry(row)">重试冲正</el-button>
                <span v-else class="muted small">—</span>
              </template>
            </el-table-column>
          </el-table>

          <div class="pager">
            <el-pagination v-model:current-page="query.page" v-model:page-size="query.size" :total="total" :page-sizes="[10, 20, 50]" layout="total, sizes, prev, pager, next" @current-change="loadRecords" @size-change="loadRecords" />
          </div>
        </section>
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="refundDialog" title="退费办理" width="560px" :close-on-click-modal="false">
      <template v-if="current">
        <div class="refund-summary">
          <div class="rs-head">
            <span class="mono">{{ current.settleNo }}</span>
            <el-tag size="small" :type="current.settleType === 'INSURANCE' ? 'success' : 'info'" effect="plain">
              {{ current.settleType === 'INSURANCE' ? '医保结算' : '纯自费' }}
            </el-tag>
          </div>
          <div class="rs-grid">
            <div><span>患者</span><strong>{{ current.patientName }}</strong></div>
            <div><span>业务单号</span><strong class="mono">{{ current.bizNo }}</strong></div>
            <div><span>医疗总费用</span><strong>¥{{ money(current.totalAmount) }}</strong></div>
            <div><span>医保支付</span><strong class="amount-ins">¥{{ money(current.insuranceAmount) }}</strong></div>
            <div><span>个人自付</span><strong class="amount-self">¥{{ money(current.selfAmount) }}</strong></div>
            <div><span>票据号</span><strong class="mono">{{ current.invoiceNo || '-' }}</strong></div>
          </div>
        </div>

        <div v-if="current.settleType === 'INSURANCE'" class="flow-tip">
          <div class="flow-step">1<span>医保冲正</span></div>
          <div class="flow-arrow">→</div>
          <div class="flow-step">2<span>本地退款</span></div>
          <div class="flow-arrow">→</div>
          <div class="flow-step">3<span>票据作废</span></div>
        </div>

        <el-form label-width="80px">
          <el-form-item label="退费金额">
            <el-input :model-value="`¥ ${money(current.totalAmount)}`" disabled />
          </el-form-item>
          <el-form-item label="退费原因" required>
            <el-input v-model="reason" type="textarea" :rows="3" maxlength="255" show-word-limit placeholder="请填写退费原因，将记入审计日志" />
          </el-form-item>
        </el-form>

        <el-alert type="warning" :closable="false" show-icon title="退费后原处方 / 检验单将回到未结算状态，票据同步作废；已发药处方与已出报告的检验单不允许退费。" />
      </template>
      <template #footer>
        <el-button @click="refundDialog = false">取消</el-button>
        <el-button type="danger" :loading="working" @click="submitRefund">确认退费</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import { http } from '@/api/http'

const tab = ref('refundable')
const refDate = ref(today())
const keyword = ref('')
const refundable = ref([])
const loading = ref(false)

const records = ref([])
const total = ref(0)
const loadingRecords = ref(false)
const query = reactive({ page: 1, size: 10, status: null, keyword: '' })

const refundDialog = ref(false)
const current = ref(null)
const reason = ref('')
const working = ref(false)

const statusMap = {
  PENDING: { text: '待处理', type: 'info' },
  REVERSED: { text: '已冲正', type: 'warning' },
  SUCCESS: { text: '退费成功', type: 'success' },
  FAILED: { text: '退费失败', type: 'danger' },
  MANUAL: { text: '挂起转人工', type: 'danger' }
}

function today() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function money(v) { return Number(v || 0).toFixed(2) }
function formatTime(v) { return v ? String(v).replace('T', ' ').slice(0, 16) : '-' }

async function loadRefundable() {
  loading.value = true
  try {
    const data = await http.get('/settlements', { page: 1, size: 100, status: 'SUCCESS', date: refDate.value, keyword: keyword.value || undefined })
    refundable.value = data.records || []
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    loading.value = false
  }
}

async function loadRecords() {
  loadingRecords.value = true
  try {
    const data = await http.get('/refunds', { ...query })
    records.value = data.records || []
    total.value = data.total || 0
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    loadingRecords.value = false
  }
}

function loadAll() {
  loadRefundable()
  loadRecords()
}

function openRefund(row) {
  current.value = row
  reason.value = ''
  refundDialog.value = true
}

async function submitRefund() {
  if (!reason.value.trim()) {
    ElMessage.warning('请填写退费原因')
    return
  }
  working.value = true
  try {
    const data = await http.post('/refunds', { settleId: current.value.id, reason: reason.value })
    refundDialog.value = false
    if (data.status === 'SUCCESS') {
      ElMessage.success('退费成功，票据已作废')
    } else if (data.status === 'MANUAL') {
      ElMessageBox.alert(`医保冲正未成功，退费单已挂起转人工：${data.failReason || '请稍后重试'}`, '退费挂起', { type: 'warning' })
    } else {
      ElMessage.warning(`退费状态：${statusMap[data.status]?.text || data.status}`)
    }
    loadAll()
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    working.value = false
  }
}

async function retry(row) {
  try {
    await ElMessageBox.confirm('将重新发起医保冲正，成功后才执行本地退款。是否继续？', '重试冲正', { type: 'warning' })
    const data = await http.post(`/refunds/${row.id}/retry`)
    if (data.status === 'SUCCESS') ElMessage.success('冲正成功，退费已完成')
    else ElMessage.warning(data.failReason || '仍未冲正成功，已保持挂起')
    loadAll()
  } catch (e) {
    if (e !== 'cancel' && e !== 'close') ElMessage.error(e.message || '重试失败')
  }
}

onMounted(loadAll)
</script>

<style scoped>
.main-tabs :deep(.el-tabs__header) { margin-bottom: 14px; }
.main-tabs :deep(.el-tabs__item) { font-weight: 600; }
.pager { display: flex; justify-content: flex-end; margin-top: 16px; }

.refund-summary { border: 1px solid #e7eef5; border-radius: 11px; padding: 14px 16px; background: #fafcfe; margin-bottom: 14px; }
.rs-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.rs-head .mono { font-size: 13px; font-weight: 700; }
.rs-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 16px; }
.rs-grid > div { display: flex; flex-direction: column; gap: 4px; }
.rs-grid span { font-size: 10px; color: var(--muted); }
.rs-grid strong { font-size: 12px; }

.flow-tip { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; background: #fff8ec; border: 1px dashed #f0d9b5; border-radius: 10px; padding: 10px 14px; }
.flow-step { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #8a5a1f; }
.flow-step span { font-size: 11px; }
.flow-step::first-letter { font-weight: 700; }
.flow-arrow { color: #cba36a; }
</style>
