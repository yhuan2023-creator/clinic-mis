<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">统计报表</h1>
        <p class="page-sub">门诊量、结算构成、退费与药品消耗总览</p>
      </div>
      <div class="range-bar">
        <el-radio-group v-model="preset" @change="applyPreset">
          <el-radio-button value="today">今日</el-radio-button>
          <el-radio-button value="7">近 7 天</el-radio-button>
          <el-radio-button value="30">近 30 天</el-radio-button>
          <el-radio-button value="custom">自定义</el-radio-button>
        </el-radio-group>
        <el-date-picker v-if="preset === 'custom'" v-model="range" type="daterange" value-format="YYYY-MM-DD" start-placeholder="开始" end-placeholder="结束" style="width: 250px" @change="load" />
        <el-button :icon="Refresh" @click="load">刷新</el-button>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-icon blue"><el-icon><User /></el-icon></div>
        <div><div class="stat-label">门诊挂号量</div><div class="stat-value">{{ s.registrationCount || 0 }}<small>人次</small></div></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon teal"><el-icon><Tickets /></el-icon></div>
        <div><div class="stat-label">结算笔数</div><div class="stat-value">{{ s.settleCount || 0 }}<small>笔</small></div></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon green"><el-icon><Money /></el-icon></div>
        <div><div class="stat-label">医疗总收入</div><div class="stat-value">¥{{ money(s.totalAmount) }}</div></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon amber"><el-icon><Wallet /></el-icon></div>
        <div><div class="stat-label">医保支付</div><div class="stat-value">¥{{ money(s.insuranceAmount) }}</div></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon rose"><el-icon><CreditCard /></el-icon></div>
        <div><div class="stat-label">个人自付</div><div class="stat-value">¥{{ money(s.selfAmount) }}</div></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon gray"><el-icon><RefreshLeft /></el-icon></div>
        <div><div class="stat-label">退费金额</div><div class="stat-value">¥{{ money(s.refundAmount) }}<small>{{ s.refundCount || 0 }} 笔</small></div></div>
      </div>
    </div>

    <div class="two-col report-cols">
      <section class="panel">
        <div class="panel-title">每日结算趋势 <span class="muted small">{{ data.from }} 至 {{ data.to }}</span></div>
        <div v-if="daily.length" class="bar-chart">
          <div v-for="d in daily" :key="d.day" class="bar-item">
            <div class="bar-value">¥{{ shortMoney(d.totalAmount) }}</div>
            <div class="bar-track">
              <div class="bar-fill" :style="{ height: barHeight(d.totalAmount) }"></div>
              <div class="bar-ins" :style="{ height: barInsHeight(d) }"></div>
            </div>
            <div class="bar-label">{{ String(d.day).slice(5) }}</div>
          </div>
        </div>
        <el-empty v-else description="所选区间暂无结算数据" :image-size="80" />
        <div class="legend"><span class="dot total"></span>总收入 <span class="dot ins"></span>医保支付</div>
      </section>

      <section class="panel">
        <div class="panel-title">结算状态分布</div>
        <div class="status-list">
          <div v-for="(v, k) in s.statusCount || {}" :key="k" class="status-row">
            <span class="status-name"><el-tag size="small" :type="statusMap[k]?.type || 'info'" effect="plain">{{ statusMap[k]?.text || k }}</el-tag></span>
            <div class="status-track"><div class="status-fill" :class="k.toLowerCase()" :style="{ width: statusWidth(v) }"></div></div>
            <strong>{{ v }}</strong>
          </div>
          <el-empty v-if="!Object.keys(s.statusCount || {}).length" description="暂无数据" :image-size="70" />
        </div>
      </section>
    </div>

    <div class="two-col report-cols">
      <section class="panel">
        <div class="panel-title">科室挂号分布</div>
        <el-table :data="departments" size="small" stripe>
          <el-table-column prop="deptName" label="科室" />
          <el-table-column prop="regCount" label="挂号量" width="100" align="right" />
          <el-table-column label="挂号费" width="120" align="right">
            <template #default="{ row }">¥{{ money(row.regAmount) }}</template>
          </el-table-column>
          <el-table-column label="占比" width="130">
            <template #default="{ row }">
              <div class="mini-track"><div class="mini-fill" :style="{ width: deptWidth(row.regCount) }"></div></div>
            </template>
          </el-table-column>
        </el-table>
      </section>

      <section class="panel">
        <div class="panel-title">药品消耗 Top 10</div>
        <el-table :data="topDrugs" size="small" stripe empty-text="暂无药品数据">
          <el-table-column type="index" label="#" width="45" />
          <el-table-column prop="drugName" label="药品" min-width="140" show-overflow-tooltip />
          <el-table-column prop="quantity" label="数量" width="80" align="right" />
          <el-table-column label="金额" width="110" align="right">
            <template #default="{ row }">¥{{ money(row.amount) }}</template>
          </el-table-column>
        </el-table>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh, User, Tickets, Money, Wallet, CreditCard, RefreshLeft } from '@element-plus/icons-vue'
import { http } from '@/api/http'

const preset = ref('7')
const range = ref([])
const data = reactive({ from: '', to: '', summary: {}, departments: [], daily: [], topDrugs: [] })
const loading = ref(false)

const s = computed(() => data.summary || {})
const departments = computed(() => data.departments || [])
const daily = computed(() => data.daily || [])
const topDrugs = computed(() => data.topDrugs || [])
const maxDaily = computed(() => Math.max(1, ...daily.value.map(d => Number(d.totalAmount || 0))))
const maxDept = computed(() => Math.max(1, ...departments.value.map(d => Number(d.regCount || 0))))

const statusMap = {
  PENDING: { text: '待结算', type: 'info' },
  SETTLING: { text: '结算中', type: 'warning' },
  SUCCESS: { text: '结算成功', type: 'success' },
  FAILED: { text: '结算失败', type: 'danger' },
  UNKNOWN: { text: '结果未知', type: 'warning' },
  REVERSED: { text: '已冲正', type: 'info' }
}

function fmt(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function applyPreset(p) {
  const now = new Date()
  if (p === 'today') range.value = [fmt(now), fmt(now)]
  else if (p === '7') { const s = new Date(now); s.setDate(s.getDate() - 6); range.value = [fmt(s), fmt(now)] }
  else if (p === '30') { const s = new Date(now); s.setDate(s.getDate() - 29); range.value = [fmt(s), fmt(now)] }
  if (p !== 'custom') load()
}
function money(v) { return Number(v || 0).toFixed(2) }
function shortMoney(v) {
  const n = Number(v || 0)
  return n >= 10000 ? `${(n / 10000).toFixed(1)}万` : n.toFixed(0)
}
function barHeight(v) { return `${Math.max(4, (Number(v || 0) / maxDaily.value) * 100)}%` }
function barInsHeight(d) {
  const total = Number(d.totalAmount || 0)
  return `${Math.max(2, (Number(d.insuranceAmount || 0) / maxDaily.value) * 100)}%`
}
function statusWidth(v) {
  const total = Object.values(s.value.statusCount || {}).reduce((a, b) => a + Number(b), 0) || 1
  return `${Math.max(3, (Number(v) / total) * 100)}%`
}
function deptWidth(v) { return `${Math.max(2, (Number(v || 0) / maxDept.value) * 100)}%` }

async function load() {
  if (!range.value || range.value.length !== 2) { ElMessage.warning('请选择统计区间'); return }
  loading.value = true
  try {
    const res = await http.get('/reports/overview', { from: range.value[0], to: range.value[1] })
    data.from = res.from
    data.to = res.to
    data.summary = res.summary || {}
    data.departments = res.departments || []
    data.daily = res.daily || []
    data.topDrugs = res.topDrugs || []
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    loading.value = false
  }
}

onMounted(() => { applyPreset('7') })
</script>

<style scoped>
.range-bar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.report-cols { align-items: start; }
.stat-value small { font-size: 10px; font-weight: 500; color: var(--muted); margin-left: 4px; }
.bar-chart { display: flex; align-items: flex-end; gap: 8px; height: 210px; padding: 20px 4px 0; }
.bar-item { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; height: 100%; }
.bar-value { font-size: 9px; color: var(--muted); height: 18px; white-space: nowrap; }
.bar-track { flex: 1; width: 100%; max-width: 34px; display: flex; flex-direction: column; justify-content: flex-end; position: relative; background: #f4f7fa; border-radius: 5px 5px 0 0; overflow: hidden; }
.bar-fill { width: 100%; background: linear-gradient(180deg, #4f9cf0, #2f7de1); border-radius: 5px 5px 0 0; transition: height .4s; }
.bar-ins { width: 100%; background: #16a394; opacity: .9; }
.bar-label { font-size: 9px; color: var(--muted); margin-top: 6px; white-space: nowrap; }
.legend { display: flex; align-items: center; gap: 12px; font-size: 10px; color: var(--muted); margin-top: 10px; justify-content: flex-end; }
.dot { width: 8px; height: 8px; border-radius: 2px; display: inline-block; margin-right: 4px; }
.dot.total { background: #2f7de1; }
.dot.ins { background: #16a394; }
.status-list { display: flex; flex-direction: column; gap: 12px; padding-top: 6px; }
.status-row { display: grid; grid-template-columns: 100px 1fr 40px; gap: 10px; align-items: center; }
.status-track { height: 9px; background: #f0f4f8; border-radius: 5px; overflow: hidden; }
.status-fill { height: 100%; border-radius: 5px; background: #7f8ea0; }
.status-fill.success { background: #16a394; }
.status-fill.failed { background: #d9534f; }
.status-fill.unknown { background: #e6a23c; }
.status-fill.reversed { background: #9aa9b7; }
.status-row strong { font-size: 12px; text-align: right; }
.mini-track { height: 6px; background: #eef3f8; border-radius: 4px; overflow: hidden; }
.mini-fill { height: 100%; background: linear-gradient(90deg, #4f9cf0, #16a394); border-radius: 4px; }
</style>
