<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">药房发药</h1>
        <p class="page-sub">仅对已缴费处方发药，发药后处方状态回写为已发药</p>
      </div>
      <el-button :icon="Refresh" @click="loadAll">刷新</el-button>
    </div>

    <el-tabs v-model="tab" class="main-tabs">
      <el-tab-pane name="pending">
        <template #label>待发药 <el-badge :value="pendingList.length" :hidden="!pendingList.length" type="danger" /></template>
        <section class="panel">
          <div class="toolbar">
            <el-input v-model="keyword" placeholder="处方号 / 患者姓名" clearable style="width: 280px" @keyup.enter="loadPending" @clear="loadPending">
              <template #prefix><el-icon><Search /></el-icon></template>
            </el-input>
            <el-button @click="loadPending">查询</el-button>
            <div class="spacer"></div>
            <span class="muted small">请核对患者姓名与药品明细后再发药</span>
          </div>

          <el-table :data="pendingList" v-loading="loading" stripe empty-text="暂无待发药处方">
            <el-table-column prop="prescriptionNo" label="处方号" width="170" />
            <el-table-column prop="patientName" label="患者" width="110" />
            <el-table-column prop="doctorName" label="开方医生" width="110" />
            <el-table-column label="类型" width="90">
              <template #default="{ row }">
                <el-tag size="small" effect="plain">{{ row.type === 'CHINESE' ? '中药' : '西药' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="药品数" width="90" align="center">
              <template #default="{ row }">{{ row.items?.length || 0 }}</template>
            </el-table-column>
            <el-table-column label="金额" width="110">
              <template #default="{ row }"><span class="amount">¥{{ money(row.totalAmount) }}</span></template>
            </el-table-column>
            <el-table-column label="结算方式" width="100">
              <template #default="{ row }">
                <el-tag size="small" :type="row.settleType === 'INSURANCE' ? 'success' : 'info'" effect="plain">
                  {{ row.settleType === 'INSURANCE' ? '医保' : '自费' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="开方时间" min-width="150">
              <template #default="{ row }">{{ formatTime(row.createdAt) }}</template>
            </el-table-column>
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" size="small" @click="openDispense(row)">核对发药</el-button>
              </template>
            </el-table-column>
          </el-table>
        </section>
      </el-tab-pane>

      <el-tab-pane label="发药记录" name="records">
        <section class="panel">
          <div class="toolbar">
            <el-date-picker v-model="recordDate" type="date" value-format="YYYY-MM-DD" placeholder="发药日期" style="width: 150px" @change="loadRecords" />
            <el-input v-model="recordKeyword" placeholder="处方号 / 患者" clearable style="width: 230px" @keyup.enter="loadRecords" @clear="loadRecords" />
            <el-button @click="loadRecords">查询</el-button>
          </div>

          <el-table :data="records" v-loading="loadingRecords" stripe empty-text="暂无发药记录">
            <el-table-column prop="prescriptionNo" label="处方号" width="170" />
            <el-table-column prop="patientName" label="患者" width="110" />
            <el-table-column prop="pharmacistName" label="发药药师" width="110" />
            <el-table-column label="药品明细" min-width="260">
              <template #default="{ row }">
                <span v-for="(it, i) in row.items" :key="i" class="drug-chip">{{ it.drugName }} ×{{ it.quantity }}</span>
              </template>
            </el-table-column>
            <el-table-column label="发药时间" width="160">
              <template #default="{ row }">{{ formatTime(row.dispensedAt) }}</template>
            </el-table-column>
          </el-table>

          <div class="pager">
            <el-pagination v-model:current-page="query.page" v-model:page-size="query.size" :total="total" :page-sizes="[10, 20, 50]" layout="total, sizes, prev, pager, next" @current-change="loadRecords" @size-change="loadRecords" />
          </div>
        </section>
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="dispenseDialog" title="处方核对与发药" width="620px" :close-on-click-modal="false">
      <template v-if="current">
        <div class="rx-head">
          <div class="rh-avatar">{{ current.patientName?.slice(0, 1) }}</div>
          <div class="rh-info">
            <strong>{{ current.patientName }}</strong>
            <span>{{ current.prescriptionNo }} · {{ current.type === 'CHINESE' ? '中药处方' : '西药处方' }} · {{ current.doctorName }}</span>
          </div>
          <el-tag type="success" effect="plain">{{ current.settleType === 'INSURANCE' ? '医保已结算' : '自费已结算' }}</el-tag>
        </div>

        <el-table :data="current.items" size="small" border>
          <el-table-column prop="drugName" label="药品名称" min-width="160" />
          <el-table-column prop="spec" label="规格" width="120" />
          <el-table-column prop="unit" label="单位" width="70" align="center" />
          <el-table-column prop="quantity" label="数量" width="70" align="center" />
          <el-table-column prop="usageText" label="用法" min-width="120" />
          <el-table-column prop="dosage" label="单次用量" width="95" />
          <el-table-column prop="days" label="天数" width="65" align="center" />
        </el-table>

        <el-form label-width="76px" style="margin-top: 16px">
          <el-form-item label="发药备注">
            <el-input v-model="remark" type="textarea" :rows="2" maxlength="255" placeholder="可填写用法交代、缺药替代等" />
          </el-form-item>
        </el-form>

        <el-alert type="info" :closable="false" show-icon title="确认发药后处方将锁定为“已发药”，不能再退费；如患者退药，请按院内退药流程处理。" />
      </template>
      <template #footer>
        <el-button @click="dispenseDialog = false">取消</el-button>
        <el-button type="primary" :loading="working" @click="confirmDispense">确认发药</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh, Search } from '@element-plus/icons-vue'
import { http } from '@/api/http'

const tab = ref('pending')
const pendingList = ref([])
const loading = ref(false)
const keyword = ref('')

const records = ref([])
const total = ref(0)
const loadingRecords = ref(false)
const recordDate = ref(today())
const recordKeyword = ref('')
const query = reactive({ page: 1, size: 10 })

const dispenseDialog = ref(false)
const current = ref(null)
const remark = ref('')
const working = ref(false)

function today() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function money(v) { return Number(v || 0).toFixed(2) }
function formatTime(v) { return v ? String(v).replace('T', ' ').slice(0, 16) : '-' }

async function loadPending() {
  loading.value = true
  try {
    pendingList.value = await http.get('/pharmacy/pending', { keyword: keyword.value || undefined })
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    loading.value = false
  }
}

async function loadRecords() {
  loadingRecords.value = true
  try {
    const data = await http.get('/pharmacy/records', { ...query, date: recordDate.value, keyword: recordKeyword.value || undefined })
    records.value = data.records || []
    total.value = data.total || 0
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    loadingRecords.value = false
  }
}

function loadAll() {
  loadPending()
  loadRecords()
}

function openDispense(row) {
  current.value = row
  remark.value = ''
  dispenseDialog.value = true
}

async function confirmDispense() {
  working.value = true
  try {
    await http.post(`/pharmacy/${current.value.id}/dispense`, { remark: remark.value })
    ElMessage.success('发药完成，处方状态已回写')
    dispenseDialog.value = false
    loadAll()
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    working.value = false
  }
}

onMounted(loadAll)
</script>

<style scoped>
.main-tabs :deep(.el-tabs__header) { margin-bottom: 14px; }
.main-tabs :deep(.el-tabs__item) { font-weight: 600; }
.pager { display: flex; justify-content: flex-end; margin-top: 16px; }
.rx-head { display: flex; align-items: center; gap: 12px; background: #f5f9fc; border: 1px solid #e2edf6; border-radius: 10px; padding: 12px 14px; margin-bottom: 16px; }
.rh-avatar { width: 42px; height: 42px; border-radius: 50%; background: linear-gradient(135deg, #2f7de1, #169c93); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 18px; }
.rh-info { flex: 1; display: flex; flex-direction: column; gap: 4px; }
.rh-info strong { font-size: 15px; }
.rh-info span { font-size: 11px; color: var(--muted); }
.drug-chip { display: inline-block; background: #f1f6fa; border-radius: 5px; padding: 2px 7px; margin: 2px 5px 2px 0; font-size: 11px; color: #4e6579; }
</style>
