<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">检验管理</h1>
        <p class="page-sub">接收申请 → 采样 → 录入结果，报告自动回传医生站</p>
      </div>
      <el-button :icon="Refresh" @click="load">刷新</el-button>
    </div>

    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-icon blue"><el-icon><Document /></el-icon></div>
        <div><div class="stat-label">待接收</div><div class="stat-value">{{ counts.APPLIED }}</div></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon amber"><el-icon><Aim /></el-icon></div>
        <div><div class="stat-label">已采样</div><div class="stat-value">{{ counts.SAMPLED }}</div></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon green"><el-icon><CircleCheck /></el-icon></div>
        <div><div class="stat-label">已出报告</div><div class="stat-value">{{ counts.REPORTED }}</div></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon teal"><el-icon><Money /></el-icon></div>
        <div><div class="stat-label">本页检验金额</div><div class="stat-value">¥{{ money(pageAmount) }}</div></div>
      </div>
    </div>

    <section class="panel">
      <div class="toolbar">
        <el-radio-group v-model="status" @change="load">
          <el-radio-button value="">全部</el-radio-button>
          <el-radio-button value="APPLIED">待接收</el-radio-button>
          <el-radio-button value="ACCEPTED">已接收</el-radio-button>
          <el-radio-button value="SAMPLED">已采样</el-radio-button>
          <el-radio-button value="REPORTED">已报告</el-radio-button>
        </el-radio-group>
        <el-date-picker v-model="date" type="date" value-format="YYYY-MM-DD" placeholder="申请日期" style="width: 150px" @change="load" />
        <el-input v-model="keyword" placeholder="检验单号 / 患者" clearable style="width: 230px" @keyup.enter="load" @clear="load" />
        <el-button @click="load">查询</el-button>
      </div>

      <el-table :data="rows" v-loading="loading" stripe empty-text="暂无检验申请">
        <el-table-column prop="orderNo" label="检验单号" width="170" />
        <el-table-column prop="patientName" label="患者" width="100" />
        <el-table-column prop="doctorName" label="申请医生" width="100" />
        <el-table-column label="检验项目" min-width="240">
          <template #default="{ row }">
            <span v-for="it in row.items" :key="it.id" class="item-chip">{{ it.itemName }}</span>
          </template>
        </el-table-column>
        <el-table-column label="金额" width="100">
          <template #default="{ row }">¥{{ money(row.totalAmount) }}</template>
        </el-table-column>
        <el-table-column label="缴费" width="80" align="center">
          <template #default="{ row }">
            <el-tag size="small" :type="row.paid ? 'success' : 'info'" effect="plain">{{ row.paid ? '已缴' : '未缴' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="statusMap[row.status]?.type || 'info'" effect="light">{{ statusMap[row.status]?.text || row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="申请时间" width="150">
          <template #default="{ row }">{{ formatTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button v-if="row.status === 'APPLIED'" link type="primary" @click="accept(row)">接收</el-button>
            <el-button v-if="row.status === 'APPLIED' || row.status === 'ACCEPTED'" link type="warning" @click="sample(row)">采样</el-button>
            <el-button v-if="row.status === 'ACCEPTED' || row.status === 'SAMPLED'" link type="success" @click="openReport(row)">录入结果</el-button>
            <el-button v-if="row.status === 'REPORTED'" link type="primary" @click="openReport(row, true)">查看报告</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pager">
        <el-pagination v-model:current-page="query.page" v-model:page-size="query.size" :total="total" :page-sizes="[10, 20, 50]" layout="total, sizes, prev, pager, next" @current-change="load" @size-change="load" />
      </div>
    </section>

    <el-dialog v-model="reportDialog" :title="readonly ? '检验报告' : '录入检验结果'" width="760px" :close-on-click-modal="false">
      <template v-if="current">
        <div class="report-head">
          <div>
            <strong>{{ current.patientName }}</strong>
            <span>{{ current.orderNo }} · 申请医生 {{ current.doctorName }}</span>
          </div>
          <el-tag :type="statusMap[current.status]?.type" effect="light">{{ statusMap[current.status]?.text }}</el-tag>
        </div>

        <el-table :data="current.items" size="small" border>
          <el-table-column prop="itemName" label="项目" width="130" />
          <el-table-column label="结果值" width="150">
            <template #default="{ row }">
              <el-input v-if="!readonly" v-model="row._value" size="small" placeholder="数值/文字" />
              <strong v-else>{{ row.resultValue || '-' }}</strong>
            </template>
          </el-table-column>
          <el-table-column label="单位" width="100">
            <template #default="{ row }"><span class="muted">{{ row.unit || '-' }}</span></template>
          </el-table-column>
          <el-table-column label="参考范围" width="120">
            <template #default="{ row }"><span class="muted">{{ row.refRange || '-' }}</span></template>
          </el-table-column>
          <el-table-column label="异常" width="110">
            <template #default="{ row }">
              <el-select v-if="!readonly" v-model="row._flag" size="small" placeholder="自动">
                <el-option label="自动判断" value="" />
                <el-option label="正常" value="NORMAL" />
                <el-option label="偏高" value="HIGH" />
                <el-option label="偏低" value="LOW" />
              </el-select>
              <el-tag v-else size="small" :type="flagType(row.abnormalFlag)" effect="plain">{{ flagText(row.abnormalFlag) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="备注" min-width="130">
            <template #default="{ row }">
              <el-input v-if="!readonly" v-model="row._remark" size="small" placeholder="选填" />
              <span v-else class="muted">{{ row.remark || '-' }}</span>
            </template>
          </el-table-column>
        </el-table>

        <div v-if="!readonly" class="auto-tip">
          <el-icon><InfoFilled /></el-icon>
          结果值填写数值时，系统按参考范围自动判断偏高/偏低；也可手动指定。所有项目必须填写结果才能提交。
        </div>
      </template>
      <template #footer>
        <el-button @click="reportDialog = false">{{ readonly ? '关闭' : '取消' }}</el-button>
        <el-button v-if="!readonly" type="primary" :loading="working" @click="submitReport">提交报告</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh, Document, Aim, CircleCheck, Money, InfoFilled } from '@element-plus/icons-vue'
import { http } from '@/api/http'

const rows = ref([])
const total = ref(0)
const loading = ref(false)
const status = ref('')
const date = ref(today())
const keyword = ref('')
const query = reactive({ page: 1, size: 10 })

const reportDialog = ref(false)
const current = ref(null)
const readonly = ref(false)
const working = ref(false)

const statusMap = {
  APPLIED: { text: '待接收', type: 'info' },
  ACCEPTED: { text: '已接收', type: 'warning' },
  SAMPLED: { text: '已采样', type: 'primary' },
  REPORTED: { text: '已报告', type: 'success' },
  CANCELLED: { text: '已取消', type: 'danger' }
}

const counts = computed(() => {
  const c = { APPLIED: 0, SAMPLED: 0, REPORTED: 0 }
  rows.value.forEach(r => { if (c[r.status] !== undefined) c[r.status]++ })
  return c
})
const pageAmount = computed(() => rows.value.reduce((s, r) => s + Number(r.totalAmount || 0), 0))

function today() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function money(v) { return Number(v || 0).toFixed(2) }
function formatTime(v) { return v ? String(v).replace('T', ' ').slice(0, 16) : '-' }
function flagText(f) { return { HIGH: '偏高', LOW: '偏低', NORMAL: '正常' }[f] || '-' }
function flagType(f) { return { HIGH: 'danger', LOW: 'warning', NORMAL: 'success' }[f] || 'info' }

async function load() {
  loading.value = true
  try {
    const data = await http.get('/lab/orders', {
      ...query,
      status: status.value || undefined,
      date: date.value || undefined,
      keyword: keyword.value || undefined
    })
    rows.value = data.records || []
    total.value = data.total || 0
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    loading.value = false
  }
}

async function accept(row) {
  try {
    await http.post(`/lab/orders/${row.id}/accept`)
    ElMessage.success('已接收检验申请')
    load()
  } catch (e) { ElMessage.error(e.message) }
}

async function sample(row) {
  try {
    await http.post(`/lab/orders/${row.id}/sample`)
    ElMessage.success('已登记采样')
    load()
  } catch (e) { ElMessage.error(e.message) }
}

function openReport(row, ro = false) {
  readonly.value = ro
  current.value = {
    ...row,
    items: (row.items || []).map(it => ({
      ...it,
      _value: it.resultValue || '',
      _flag: it.abnormalFlag || '',
      _remark: it.remark || ''
    }))
  }
  reportDialog.value = true
}

async function submitReport() {
  const items = current.value.items
  if (items.some(it => !String(it._value).trim())) {
    ElMessage.warning('请填写所有检验项目的结果值')
    return
  }
  working.value = true
  try {
    await http.post(`/lab/orders/${current.value.id}/report`, {
      results: items.map(it => ({
        labItemId: it.labItemId,
        resultValue: String(it._value).trim(),
        unit: it.unit || undefined,
        refRange: it.refRange || undefined,
        abnormalFlag: it._flag || undefined,
        remark: it._remark || undefined
      }))
    })
    ElMessage.success('检验报告已提交并回传医生站')
    reportDialog.value = false
    load()
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    working.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.stat-card { align-items: center; }
.item-chip { display: inline-block; background: #f1f6fa; border-radius: 5px; padding: 2px 7px; margin: 2px 5px 2px 0; font-size: 11px; color: #4e6579; }
.pager { display: flex; justify-content: flex-end; margin-top: 16px; }
.report-head { display: flex; align-items: center; justify-content: space-between; background: #f5f9fc; border: 1px solid #e2edf6; border-radius: 10px; padding: 11px 14px; margin-bottom: 14px; }
.report-head > div { display: flex; flex-direction: column; gap: 4px; }
.report-head strong { font-size: 15px; }
.report-head span { font-size: 11px; color: var(--muted); }
.auto-tip { display: flex; align-items: center; gap: 7px; margin-top: 12px; padding: 9px 12px; background: #f0f8ff; border-radius: 8px; font-size: 11px; color: #4d7695; }
</style>
