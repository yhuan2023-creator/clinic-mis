<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">收费日结</h1>
        <p class="page-sub">日结后当日数据锁定，次日方可继续操作</p>
      </div>
      <el-button type="primary" :icon="Lock" @click="doClose">执行日结</el-button>
    </div>

    <section class="panel">
      <div class="toolbar">
        <el-date-picker v-model="date" type="date" value-format="YYYY-MM-DD" placeholder="日结日期" style="width: 160px" @change="load" />
        <el-button :icon="Refresh" @click="load">查询</el-button>
        <div class="spacer"></div>
        <el-tag v-if="closed" type="success" effect="light"><el-icon><CircleCheck /></el-icon> 该日已完成日结</el-tag>
        <el-tag v-else type="warning" effect="light"><el-icon><Warning /></el-icon> 该日尚未日结</el-tag>
      </div>

      <div class="close-hero" :class="{ done: closed }">
        <div class="hero-icon"><el-icon><Calendar /></el-icon></div>
        <div class="hero-main">
          <div class="hero-date">{{ date }}</div>
          <div class="hero-sub">{{ closed ? '当日账目已锁定，收费与退费操作将被拒绝' : '汇总当日收费、医保与退费数据，确认无误后执行日结' }}</div>
        </div>
        <div class="hero-amount">
          <span>当日收费合计</span>
          <strong>¥{{ money(dayTotal) }}</strong>
        </div>
      </div>

      <div class="stat-grid close-stats">
        <div class="stat-card"><div class="stat-icon blue"><el-icon><Tickets /></el-icon></div><div><div class="stat-label">结算笔数</div><div class="stat-value">{{ daySettleCount }}</div></div></div>
        <div class="stat-card"><div class="stat-icon teal"><el-icon><Money /></el-icon></div><div><div class="stat-label">医疗总费用</div><div class="stat-value">¥{{ money(dayTotal) }}</div></div></div>
        <div class="stat-card"><div class="stat-icon green"><el-icon><Wallet /></el-icon></div><div><div class="stat-label">医保支付</div><div class="stat-value">¥{{ money(dayInsurance) }}</div></div></div>
        <div class="stat-card"><div class="stat-icon amber"><el-icon><CreditCard /></el-icon></div><div><div class="stat-label">个人自付</div><div class="stat-value">¥{{ money(daySelf) }}</div></div></div>
        <div class="stat-card"><div class="stat-icon rose"><el-icon><RefreshLeft /></el-icon></div><div><div class="stat-label">退费金额</div><div class="stat-value">¥{{ money(dayRefund) }}</div></div></div>
        <div class="stat-card"><div class="stat-icon gray"><el-icon><User /></el-icon></div><div><div class="stat-label">挂号费</div><div class="stat-value">¥{{ money(dayReg) }}</div></div></div>
      </div>
    </section>

    <section class="panel">
      <div class="panel-title">日结记录</div>
      <el-table :data="rows" v-loading="loading" stripe empty-text="该日期暂无日结记录">
        <el-table-column label="日结日期" width="130">
          <template #default="{ row }">{{ row.closeDate }}</template>
        </el-table-column>
        <el-table-column label="收费员" width="110">
          <template #default="{ row }">{{ row.cashierName || row.cashierId }}</template>
        </el-table-column>
        <el-table-column label="结算笔数" width="100" align="right">
          <template #default="{ row }">{{ row.settleCount }}</template>
        </el-table-column>
        <el-table-column label="医疗总费用" width="130" align="right">
          <template #default="{ row }">¥{{ money(row.totalAmount) }}</template>
        </el-table-column>
        <el-table-column label="医保支付" width="130" align="right">
          <template #default="{ row }"><span class="amount-ins">¥{{ money(row.insuranceAmount) }}</span></template>
        </el-table-column>
        <el-table-column label="个人自付" width="130" align="right">
          <template #default="{ row }"><span class="amount-self">¥{{ money(row.selfAmount) }}</span></template>
        </el-table-column>
        <el-table-column label="退费金额" width="120" align="right">
          <template #default="{ row }">¥{{ money(row.refundAmount) }}</template>
        </el-table-column>
        <el-table-column label="挂号费" width="110" align="right">
          <template #default="{ row }">¥{{ money(row.regAmount) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }"><el-tag size="small" type="success" effect="plain">已日结</el-tag></template>
        </el-table-column>
        <el-table-column label="日结时间" width="160">
          <template #default="{ row }">{{ formatTime(row.closedAt) }}</template>
        </el-table-column>
      </el-table>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Lock, Refresh, CircleCheck, Warning, Calendar, Tickets, Money, Wallet, CreditCard, RefreshLeft, User } from '@element-plus/icons-vue'
import { http } from '@/api/http'

const date = ref(today())
const rows = ref([])
const loading = ref(false)

const closed = computed(() => rows.value.some(r => String(r.closeDate) === date.value && r.status === 'CLOSED'))
const first = computed(() => rows.value.find(r => String(r.closeDate) === date.value) || {})
const dayTotal = computed(() => first.value.totalAmount || 0)
const dayInsurance = computed(() => first.value.insuranceAmount || 0)
const daySelf = computed(() => first.value.selfAmount || 0)
const dayRefund = computed(() => first.value.refundAmount || 0)
const dayReg = computed(() => first.value.regAmount || 0)
const daySettleCount = computed(() => first.value.settleCount || 0)

function today() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function money(v) { return Number(v || 0).toFixed(2) }
function formatTime(v) { return v ? String(v).replace('T', ' ').slice(0, 16) : '-' }

async function load() {
  loading.value = true
  try {
    rows.value = await http.get('/daily-close', { date: date.value })
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    loading.value = false
  }
}

async function doClose() {
  if (closed.value) { ElMessage.info('该日期已完成日结'); return }
  try {
    await ElMessageBox.confirm(
      `确认对 ${date.value} 执行日结？日结后当日收费与退费数据将锁定，无法再操作。`,
      '执行日结',
      { type: 'warning', confirmButtonText: '确认日结', cancelButtonText: '再核对一下' }
    )
    const data = await http.post('/daily-close', { date: date.value })
    ElMessage.success(`日结完成：${data.settleCount || 0} 笔，合计 ¥${money(data.totalAmount)}`)
    load()
  } catch (e) {
    if (e !== 'cancel' && e !== 'close') ElMessage.error(e.message || '日结失败')
  }
}

onMounted(load)
</script>

<style scoped>
.close-hero { display: flex; align-items: center; gap: 16px; padding: 20px 22px; border-radius: 12px; background: linear-gradient(120deg, #eef6ff, #f2fbf8); border: 1px solid #dcebf8; margin-bottom: 16px; }
.close-hero.done { background: linear-gradient(120deg, #eefaf3, #f4fbf7); border-color: #cdecd9; }
.hero-icon { width: 52px; height: 52px; border-radius: 14px; background: #fff; color: #2f7de1; display: flex; align-items: center; justify-content: center; font-size: 24px; box-shadow: 0 4px 14px rgba(47, 125, 225, .12); }
.close-hero.done .hero-icon { color: #16a394; }
.hero-main { flex: 1; }
.hero-date { font-size: 21px; font-weight: 800; letter-spacing: .2px; color: var(--ink); }
.hero-sub { font-size: 11px; color: var(--muted); margin-top: 5px; }
.hero-amount { text-align: right; }
.hero-amount span { display: block; font-size: 10px; color: var(--muted); margin-bottom: 3px; }
.hero-amount strong { font-size: 24px; color: #d9534f; letter-spacing: -.4px; }
.close-stats { margin-bottom: 16px; }
</style>
