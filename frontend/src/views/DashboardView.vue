<template>
  <div class="page">
    <section class="hero-card">
      <div class="hero-main">
        <div class="hello">你好，{{ auth.user?.realName || auth.user?.username }}</div>
        <h2>{{ greeting }}，今天共有 <em>{{ stats[0]?.value ?? 0 }}</em> 项门诊业务等待处理</h2>
        <p>{{ dateText }} · {{ auth.user?.deptName || '仁心门诊部' }} · {{ roleText }}</p>
        <div class="hero-actions">
          <el-button v-if="can('patient:view')" type="primary" @click="$router.push('/patients')">
            <el-icon><UserFilled /></el-icon> 建档挂号
          </el-button>
          <el-button v-if="can('doctor:view')" @click="$router.push('/doctor')">
            <el-icon><Notebook /></el-icon> 进入医生站
          </el-button>
          <el-button v-if="can('settlement:view')" @click="$router.push('/cashier')">
            <el-icon><Money /></el-icon> 收费结算
          </el-button>
        </div>
      </div>
      <div class="hero-side">
        <div class="ring">
          <span>{{ clock }}</span>
          <small>当前时间</small>
        </div>
      </div>
    </section>

    <div class="stat-grid">
      <div v-for="s in stats" :key="s.label" class="stat-card">
        <div class="stat-label">{{ s.label }}</div>
        <div class="stat-value" :style="{ color: s.color }">{{ s.value }}<small v-if="s.unit">{{ s.unit }}</small></div>
        <div class="stat-extra">{{ s.extra }}</div>
      </div>
    </div>

    <div class="two-col">
      <section class="panel">
        <div class="panel-title">近 7 日业务趋势</div>
        <div v-if="daily.length" class="chart">
          <div v-for="d in daily" :key="d.day" class="bar-col">
            <div class="bar-track">
              <div class="bar" :style="{ height: barHeight(d) }">
                <span class="bar-tip">¥{{ money(d.totalAmount) }}</span>
              </div>
            </div>
            <div class="bar-label">{{ (d.day || '').slice(5) }}</div>
            <div class="bar-value">{{ d.settleCount }} 笔</div>
          </div>
        </div>
        <div v-else class="empty">暂无结算数据</div>
      </section>

      <section class="panel">
        <div class="panel-title">科室挂号分布</div>
        <div v-if="departments.length" class="dept-list">
          <div v-for="d in departments" :key="d.deptName" class="dept-row">
            <div class="dept-name">{{ d.deptName }}</div>
            <div class="dept-bar"><i :style="{ width: deptWidth(d) }"></i></div>
            <div class="dept-num">{{ d.regCount }} 人</div>
          </div>
        </div>
        <div v-else class="empty">暂无挂号数据</div>
      </section>
    </div>

    <div class="two-col">
      <section class="panel">
        <div class="panel-title">今日结算概览</div>
        <el-table :data="daily.slice(-5).reverse()" size="small" empty-text="今日暂无结算">
          <el-table-column prop="day" label="日期" width="110" />
          <el-table-column prop="settleCount" label="结算笔数" width="100" />
          <el-table-column label="总金额" min-width="110">
            <template #default="{ row }">¥{{ money(row.totalAmount) }}</template>
          </el-table-column>
          <el-table-column label="医保支付" min-width="110">
            <template #default="{ row }"><span class="amount-ins">¥{{ money(row.insuranceAmount) }}</span></template>
          </el-table-column>
          <el-table-column label="个人自付" min-width="110">
            <template #default="{ row }"><span class="amount-self">¥{{ money(row.selfAmount) }}</span></template>
          </el-table-column>
        </el-table>
      </section>

      <section class="panel">
        <div class="panel-title">待办提醒</div>
        <div v-if="todos.length" class="todo-list">
          <div v-for="t in todos" :key="t.label" class="todo-item" @click="$router.push(t.path)">
            <div class="todo-icon" :style="{ background: t.bg, color: t.color }">
              <el-icon><component :is="t.icon" /></el-icon>
            </div>
            <div class="todo-main">
              <strong>{{ t.label }}</strong>
              <span>{{ t.desc }}</span>
            </div>
            <div class="todo-count">{{ t.count }}</div>
            <el-icon class="todo-arrow"><ArrowRight /></el-icon>
          </div>
        </div>
        <div v-else class="empty">暂无待办事项</div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { auth, can } from '@/auth'
import { http } from '@/api/http'

const overview = ref(null)
const worklist = ref([])
const pendingBills = ref([])
const pendingDispense = ref([])
const labApplied = ref([])
const clock = ref('')
const now = ref(new Date())
let timer

const roleNames = { ADMIN: '系统管理员', CASHIER: '收费员', DOCTOR: '医师', PHARMACIST: '药师', LAB_TECH: '检验技师', NURSE: '护士', FINANCE: '财务' }
const roleText = computed(() => (auth.user?.roles || []).map((r) => roleNames[r] || r).join(' / '))
const greeting = computed(() => {
  const h = now.value.getHours()
  if (h < 11) return '上午好'
  if (h < 14) return '中午好'
  if (h < 18) return '下午好'
  return '晚上好'
})
const dateText = computed(() => now.value.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }))

function tick() {
  now.value = new Date()
  clock.value = now.value.toLocaleTimeString('zh-CN', { hour12: false })
}

const summary = computed(() => overview.value?.summary || {})
const daily = computed(() => overview.value?.daily || [])
const departments = computed(() => overview.value?.departments || [])
const maxDaily = computed(() => Math.max(1, ...daily.value.map((d) => Number(d.totalAmount || 0))))

const stats = computed(() => {
  if (overview.value) {
    return [
      { label: '门诊挂号', value: summary.value.registrationCount ?? 0, unit: '人次', extra: `挂号费 ¥${money(summary.value.registrationAmount)}` },
      { label: '结算笔数', value: summary.value.settleCount ?? 0, unit: '笔', extra: `退费 ${summary.value.refundCount ?? 0} 笔` },
      { label: '医疗总费用', value: `¥${money(summary.value.totalAmount)}`, extra: `医保 ¥${money(summary.value.insuranceAmount)}` },
      { label: '个人自付', value: `¥${money(summary.value.selfAmount)}`, extra: '近 7 日累计', color: '#b45309' }
    ]
  }
  return roleStats.value
})

const roleStats = computed(() => [
  { label: '待接诊', value: worklist.value.length, unit: '人', extra: '今日候诊队列' },
  { label: '待收费', value: pendingBills.value.length, unit: '单', extra: '处方与检验单' },
  { label: '待发药', value: pendingDispense.value.length, unit: '张', extra: '已缴费处方' },
  { label: '待检验', value: labApplied.value.length, unit: '单', extra: '已申请检验' }
])

const todos = computed(() => {
  const list = []
  if (worklist.value.length) list.push({ label: '医生站候诊', desc: '等待接诊的患者', count: worklist.value.length, path: '/doctor', icon: 'Notebook', bg: '#eaf2ff', color: '#2f7de1' })
  if (pendingBills.value.length) list.push({ label: '收费窗口待结算', desc: '处方 / 检验申请', count: pendingBills.value.length, path: '/cashier', icon: 'Money', bg: '#fef6e7', color: '#b45309' })
  if (pendingDispense.value.length) list.push({ label: '药房待发药', desc: '已缴费处方', count: pendingDispense.value.length, path: '/pharmacy', icon: 'Box', bg: '#e8f8f4', color: '#169c93' })
  if (labApplied.value.length) list.push({ label: '检验待接收', desc: '新提交的检验申请', count: labApplied.value.length, path: '/lab', icon: 'DataLine', bg: '#f0ecff', color: '#6b5bd2' })
  return list
})

function money(v) {
  return Number(v || 0).toFixed(2)
}
function barHeight(d) {
  return Math.max(4, (Number(d.totalAmount || 0) / maxDaily.value) * 100) + '%'
}
function deptWidth(d) {
  const max = Math.max(1, ...departments.value.map((x) => Number(x.regCount || 0)))
  return Math.max(4, (Number(d.regCount || 0) / max) * 100) + '%'
}

async function load() {
  const end = new Date()
  const start = new Date()
  start.setDate(start.getDate() - 6)
  const params = { from: localDate(start), to: localDate(end) }
  const tasks = []
  if (can('report:view')) {
    tasks.push(http.get('/reports/overview', params).then((data) => { overview.value = data }).catch(() => {}))
  }
  if (can('doctor:view')) {
    tasks.push(http.get('/doctor/worklist').then((data) => { worklist.value = data || [] }).catch(() => {}))
  }
  if (can('settlement:view')) {
    tasks.push(http.get('/settlements/pending').then((data) => { pendingBills.value = data || [] }).catch(() => {}))
  }
  if (can('pharmacy:view')) {
    tasks.push(http.get('/pharmacy/pending').then((data) => { pendingDispense.value = data || [] }).catch(() => {}))
  }
  if (can('lab:view')) {
    tasks.push(http.get('/lab/orders', { status: 'APPLIED', page: 1, size: 100 }).then((data) => { labApplied.value = data.records || [] }).catch(() => {}))
  }
  await Promise.allSettled(tasks)
}

function localDate(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

onMounted(() => {
  tick()
  timer = setInterval(tick, 1000)
  load()
})
onUnmounted(() => clearInterval(timer))
</script>

<style scoped>
.hero-card {
  display: flex; justify-content: space-between; gap: 24px;
  background: linear-gradient(115deg, #0e3550 0%, #14536b 55%, #177a78 100%);
  border-radius: 16px; padding: 26px 30px; color: #eaf6fb; position: relative; overflow: hidden;
}
.hero-card::after { content: ""; position: absolute; right: 18%; top: -60px; width: 240px; height: 240px; border-radius: 50%; background: rgba(255,255,255,.05); }
.hello { font-size: 12px; color: #9fc4d6; letter-spacing: 1px; }
.hero-main h2 { margin: 10px 0 8px; font-size: 23px; font-weight: 600; letter-spacing: .4px; }
.hero-main h2 em { font-style: normal; color: #64e0d3; font-size: 30px; margin: 0 4px; }
.hero-main p { margin: 0; font-size: 12px; color: #9fc4d6; }
.hero-actions { display: flex; gap: 10px; margin-top: 20px; flex-wrap: wrap; }
.hero-side { display: flex; align-items: center; padding-right: 6px; }
.ring {
  width: 118px; height: 118px; border-radius: 50%; border: 1px solid rgba(255,255,255,.20);
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  background: rgba(255,255,255,.05); backdrop-filter: blur(4px);
}
.ring span { font-size: 19px; font-weight: 700; font-family: Consolas, monospace; letter-spacing: 1px; }
.ring small { font-size: 10px; color: #9fc4d6; margin-top: 5px; }
.stat-value small { font-size: 12px; margin-left: 4px; font-weight: 400; color: var(--muted); }

.chart { display: flex; align-items: flex-end; gap: 12px; height: 210px; padding: 8px 6px 0; }
.bar-col { flex: 1; display: flex; flex-direction: column; align-items: center; height: 100%; }
.bar-track { flex: 1; width: 100%; display: flex; align-items: flex-end; justify-content: center; }
.bar { width: 60%; max-width: 34px; border-radius: 7px 7px 3px 3px; background: linear-gradient(180deg, #38b6aa, #2f7de1); position: relative; transition: height .4s; min-height: 4px; }
.bar-tip { position: absolute; top: -20px; left: 50%; transform: translateX(-50%); font-size: 9px; color: #6d8296; white-space: nowrap; opacity: 0; transition: opacity .15s; }
.bar:hover .bar-tip { opacity: 1; }
.bar-label { font-size: 11px; color: #7f8fa0; margin-top: 8px; }
.bar-value { font-size: 10px; color: #a6b4c2; }

.dept-list { display: flex; flex-direction: column; gap: 16px; padding: 10px 2px; }
.dept-row { display: flex; align-items: center; gap: 12px; }
.dept-name { width: 82px; font-size: 12.5px; color: #415a70; }
.dept-bar { flex: 1; height: 9px; background: #eef3f8; border-radius: 6px; overflow: hidden; }
.dept-bar i { display: block; height: 100%; border-radius: 6px; background: linear-gradient(90deg, #38b6aa, #2f7de1); }
.dept-num { width: 52px; text-align: right; font-size: 12px; color: #6d8296; }

.todo-list { display: flex; flex-direction: column; }
.todo-item { display: flex; align-items: center; gap: 12px; padding: 13px 4px; border-bottom: 1px dashed #edf2f7; cursor: pointer; }
.todo-item:last-child { border-bottom: none; }
.todo-item:hover { background: #fafcfe; }
.todo-icon { width: 38px; height: 38px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; }
.todo-main { flex: 1; display: flex; flex-direction: column; gap: 3px; }
.todo-main strong { font-size: 13px; }
.todo-main span { font-size: 11px; color: var(--muted); }
.todo-count { font-size: 20px; font-weight: 700; color: #1f3b52; }
.todo-arrow { color: #b3c1ce; }

@media (max-width: 720px) {
  .hero-side { display: none; }
  .hero-card { padding: 20px; }
}
</style>
