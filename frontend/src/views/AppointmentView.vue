<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">预约管理</h1>
        <p class="page-sub">医生排班、号源与线上预约签到；预约只锁号，到院窗口缴费取号</p>
      </div>
      <div class="head-actions">
        <el-button :icon="Refresh" @click="refreshAll">刷新</el-button>
        <el-button v-if="can('appointment:manage')" type="primary" :icon="Plus" @click="openSchedule()">新增排班</el-button>
      </div>
    </div>

    <el-tabs v-model="tab" @tab-change="onTab">
      <el-tab-pane label="预约签到" name="appointments">
        <section class="panel">
          <div class="toolbar">
            <el-date-picker v-model="apptQuery.date" type="date" value-format="YYYY-MM-DD" placeholder="就诊日期" style="width: 150px" @change="loadAppointments" />
            <el-select v-model="apptQuery.status" placeholder="全部状态" clearable style="width: 130px" @change="loadAppointments">
              <el-option v-for="s in statusOptions" :key="s.value" :label="s.label" :value="s.value" />
            </el-select>
            <el-input v-model="apptQuery.keyword" placeholder="预约号 / 患者 / 手机" clearable style="width: 220px" @keyup.enter="loadAppointments" @clear="loadAppointments" />
            <el-button @click="loadAppointments">查询</el-button>
          </div>

          <el-table :data="appointments" v-loading="loadingAppts" stripe empty-text="暂无预约">
            <el-table-column prop="appointmentNo" label="预约号" width="165" />
            <el-table-column label="患者" min-width="130">
              <template #default="{ row }">
                <strong>{{ row.patientName }}</strong>
                <div class="sub-text">{{ row.patientPhone }}</div>
              </template>
            </el-table-column>
            <el-table-column label="医生 / 科室" min-width="140">
              <template #default="{ row }">
                <div>{{ row.doctorName }}</div>
                <div class="sub-text">{{ row.deptName }}</div>
              </template>
            </el-table-column>
            <el-table-column label="就诊时间" width="150">
              <template #default="{ row }">{{ row.date }} {{ (row.time || '').slice(0, 5) }}</template>
            </el-table-column>
            <el-table-column label="来源" width="90">
              <template #default="{ row }">
                <el-tag size="small" effect="plain">{{ row.source === 'MINIPROGRAM' ? '小程序' : '窗口' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag size="small" :type="statusType(row.status)">{{ statusLabel(row.status) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="挂号单" width="150">
              <template #default="{ row }">
                <span v-if="row.registrationId">#{{ row.registrationId }}</span>
                <span v-else class="sub-text">未签到</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="170" fixed="right">
              <template #default="{ row }">
                <el-button
                  v-if="row.status === 'BOOKED' && row.date === today && can('appointment:checkin')"
                  link type="primary" @click="checkIn(row)">签到转挂号</el-button>
                <el-button
                  v-if="row.status === 'BOOKED' && can('appointment:manage')"
                  link type="danger" @click="cancelAppointment(row)">取消</el-button>
                <span v-if="row.status !== 'BOOKED'" class="sub-text">—</span>
              </template>
            </el-table-column>
          </el-table>

          <div class="pager">
            <el-pagination
              v-model:current-page="apptQuery.page"
              v-model:page-size="apptQuery.size"
              :total="apptTotal"
              layout="total, prev, pager, next"
              @current-change="loadAppointments" />
          </div>
        </section>
      </el-tab-pane>

      <el-tab-pane label="医生排班" name="schedules">
        <section class="panel">
          <div class="toolbar">
            <el-date-picker v-model="scheduleFrom" type="date" value-format="YYYY-MM-DD" placeholder="开始日期" style="width: 150px" @change="loadSchedules" />
            <span class="range-sep">至</span>
            <el-date-picker v-model="scheduleTo" type="date" value-format="YYYY-MM-DD" placeholder="结束日期" style="width: 150px" @change="loadSchedules" />
            <el-select v-model="scheduleDeptId" placeholder="全部科室" clearable style="width: 140px" @change="loadSchedules">
              <el-option v-for="d in departments" :key="d.id" :label="d.name" :value="d.id" />
            </el-select>
            <el-button @click="loadSchedules">查询</el-button>
          </div>

          <el-table :data="schedules" v-loading="loadingSchedules" stripe empty-text="该时间段暂无排班">
            <el-table-column label="日期" width="120">
              <template #default="{ row }">{{ row.date }}</template>
            </el-table-column>
            <el-table-column label="时段" width="90">
              <template #default="{ row }">{{ row.period === 'AM' ? '上午' : '下午' }}</template>
            </el-table-column>
            <el-table-column label="医生" min-width="120">
              <template #default="{ row }">
                <strong>{{ row.doctorName }}</strong>
                <div class="sub-text">{{ row.deptName }}</div>
              </template>
            </el-table-column>
            <el-table-column label="诊间时间" width="130">
              <template #default="{ row }">{{ (row.startTime || '').slice(0, 5) }} - {{ (row.endTime || '').slice(0, 5) }}</template>
            </el-table-column>
            <el-table-column label="号源" width="120">
              <template #default="{ row }">
                <span :class="{ 'text-danger': row.availableSlots === 0 }">{{ row.availableSlots }}</span>
                <span class="sub-text"> / {{ row.totalSlots }}</span>
              </template>
            </el-table-column>
            <el-table-column label="号别" width="90">
              <template #default="{ row }">{{ row.visitType === 'EXPERT' ? '专家号' : '普通号' }}</template>
            </el-table-column>
            <el-table-column label="状态" width="90">
              <template #default="{ row }">
                <el-tag size="small" :type="row.status === 'OPEN' ? 'success' : 'info'">{{ row.status === 'OPEN' ? '开放' : '停诊' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="170" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="openSlots(row)">查看号源</el-button>
                <el-button v-if="row.status === 'OPEN' && can('appointment:manage')" link type="danger" @click="closeSchedule(row)">停诊</el-button>
              </template>
            </el-table-column>
          </el-table>
        </section>
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="scheduleDialog" title="新增医生排班" width="560px" destroy-on-close>
      <el-form :model="scheduleForm" label-width="96px">
        <el-form-item label="科室">
          <el-select v-model="scheduleForm.deptId" placeholder="选择科室" style="width: 100%" @change="onDeptChange">
            <el-option v-for="d in departments" :key="d.id" :label="d.name" :value="d.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="医生">
          <el-select v-model="scheduleForm.doctorId" placeholder="先选科室" style="width: 100%">
            <el-option v-for="d in dialogDoctors" :key="d.id" :label="d.realName" :value="d.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="排班日期">
          <el-date-picker v-model="scheduleForm.date" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
        </el-form-item>
        <el-form-item label="时段">
          <el-radio-group v-model="scheduleForm.period">
            <el-radio-button value="AM">上午</el-radio-button>
            <el-radio-button value="PM">下午</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="起止时间">
          <el-time-picker v-model="scheduleForm.startTime" value-format="HH:mm:ss" format="HH:mm" placeholder="开始" style="width: 46%" />
          <span class="range-sep">-</span>
          <el-time-picker v-model="scheduleForm.endTime" value-format="HH:mm:ss" format="HH:mm" placeholder="结束" style="width: 46%" />
        </el-form-item>
        <el-form-item label="号源间隔">
          <el-input-number v-model="scheduleForm.slotMinutes" :min="5" :max="120" :step="5" />
          <span class="form-hint">分钟 / 号</span>
        </el-form-item>
        <el-form-item label="每号人数">
          <el-input-number v-model="scheduleForm.capacity" :min="1" :max="50" />
          <span class="form-hint">默认 1 人</span>
        </el-form-item>
        <el-form-item label="号别">
          <el-radio-group v-model="scheduleForm.visitType">
            <el-radio-button value="GENERAL">普通号</el-radio-button>
            <el-radio-button value="EXPERT">专家号</el-radio-button>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="scheduleDialog = false">取消</el-button>
        <el-button type="primary" :loading="savingSchedule" @click="saveSchedule">创建排班</el-button>
      </template>
    </el-dialog>

    <el-drawer v-model="slotDrawer" :title="slotTitle" size="420px">
      <el-table :data="slotList" stripe empty-text="暂无号源">
        <el-table-column label="时间" width="110">
          <template #default="{ row }">{{ (row.startTime || '').slice(0, 5) }}</template>
        </el-table-column>
        <el-table-column label="已约 / 容量" width="110">
          <template #default="{ row }">{{ row.booked }} / {{ row.capacity }}</template>
        </el-table-column>
        <el-table-column label="状态">
          <template #default="{ row }">
            <el-tag size="small" :type="row.status === 'OPEN' ? 'success' : row.status === 'FULL' ? 'warning' : 'info'">
              {{ row.status === 'OPEN' ? '可预约' : row.status === 'FULL' ? '已约满' : '已关闭' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-drawer>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Refresh } from '@element-plus/icons-vue'
import { http } from '@/api/http'
import { can } from '@/auth'

const tab = ref('appointments')
const today = localDate()

function localDate(d = new Date()) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const statusOptions = [
  { value: 'BOOKED', label: '已预约' },
  { value: 'CHECKED_IN', label: '已签到' },
  { value: 'CANCELLED', label: '已取消' },
  { value: 'COMPLETED', label: '已完成' }
]
const statusLabel = (s) => statusOptions.find((x) => x.value === s)?.label || s
const statusType = (s) => ({ BOOKED: 'primary', CHECKED_IN: 'success', CANCELLED: 'info', COMPLETED: 'success' }[s] || 'info')

const appointments = ref([])
const apptTotal = ref(0)
const loadingAppts = ref(false)
const apptQuery = reactive({ page: 1, size: 20, date: today, status: '', keyword: '' })

const schedules = ref([])
const loadingSchedules = ref(false)
const scheduleFrom = ref(today)
const scheduleTo = ref(addDays(today, 7))
const scheduleDeptId = ref(null)
const departments = ref([])

const scheduleDialog = ref(false)
const savingSchedule = ref(false)
const dialogDoctors = ref([])
const scheduleForm = reactive({
  deptId: null,
  doctorId: null,
  date: today,
  period: 'AM',
  startTime: '08:00:00',
  endTime: '12:00:00',
  slotMinutes: 15,
  capacity: 1,
  visitType: 'GENERAL'
})

const slotDrawer = ref(false)
const slotList = ref([])
const slotTitle = ref('号源')

onMounted(async () => {
  await loadDepartments()
  await Promise.all([loadAppointments(), loadSchedules()])
})

function addDays(date, days) {
  const d = new Date(`${date}T00:00:00`)
  d.setDate(d.getDate() + days)
  return localDate(d)
}

function onTab(name) {
  if (name === 'appointments') loadAppointments()
  else loadSchedules()
}

async function loadDepartments() {
  try {
    departments.value = await http.get('/options/departments')
  } catch (e) {
    ElMessage.error(e.message)
  }
}

async function loadAppointments() {
  loadingAppts.value = true
  try {
    const result = await http.get('/appointments', {
      page: apptQuery.page,
      size: apptQuery.size,
      date: apptQuery.date || undefined,
      status: apptQuery.status || undefined,
      keyword: apptQuery.keyword || undefined
    })
    appointments.value = result.records
    apptTotal.value = result.total
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    loadingAppts.value = false
  }
}

async function loadSchedules() {
  loadingSchedules.value = true
  try {
    schedules.value = await http.get('/schedules', {
      from: scheduleFrom.value || undefined,
      to: scheduleTo.value || undefined,
      deptId: scheduleDeptId.value || undefined
    })
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    loadingSchedules.value = false
  }
}

async function refreshAll() {
  await Promise.all([loadAppointments(), loadSchedules()])
}

async function checkIn(row) {
  await ElMessageBox.confirm(
    `确认为 ${row.patientName} 签到并生成挂号单？签到后按窗口已收挂号费处理。`,
    '签到转挂号',
    { type: 'warning' }
  )
  try {
    await http.post(`/appointments/${row.id}/check-in`)
    ElMessage.success('签到成功，已生成挂号单')
    await loadAppointments()
  } catch (e) {
    ElMessage.error(e.message)
  }
}

async function cancelAppointment(row) {
  const { value } = await ElMessageBox.prompt('请填写取消原因', '取消预约', {
    inputValue: '患者临时取消',
    inputValidator: (v) => (v && v.trim() ? true : '请填写原因')
  })
  try {
    await http.post(`/appointments/${row.id}/cancel`, { reason: value })
    ElMessage.success('预约已取消，号源已释放')
    await loadAppointments()
    await loadSchedules()
  } catch (e) {
    ElMessage.error(e.message)
  }
}

async function openSchedule() {
  scheduleForm.deptId = null
  scheduleForm.doctorId = null
  scheduleForm.date = today
  scheduleForm.period = 'AM'
  scheduleForm.startTime = '08:00:00'
  scheduleForm.endTime = '12:00:00'
  scheduleForm.slotMinutes = 15
  scheduleForm.capacity = 1
  scheduleForm.visitType = 'GENERAL'
  dialogDoctors.value = []
  scheduleDialog.value = true
}

async function onDeptChange(deptId) {
  scheduleForm.doctorId = null
  dialogDoctors.value = deptId ? await http.get('/options/doctors', { deptId }) : []
}

async function saveSchedule() {
  if (!scheduleForm.deptId || !scheduleForm.doctorId || !scheduleForm.date) {
    ElMessage.warning('请选择科室、医生和日期')
    return
  }
  savingSchedule.value = true
  try {
    await http.post('/schedules', scheduleForm)
    ElMessage.success('排班已创建，号源已生成')
    scheduleDialog.value = false
    await loadSchedules()
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    savingSchedule.value = false
  }
}

async function openSlots(row) {
  slotTitle.value = `${row.doctorName} · ${row.date} ${row.period === 'AM' ? '上午' : '下午'}`
  slotList.value = await http.get(`/schedules/${row.id}/slots`)
  slotDrawer.value = true
}

async function closeSchedule(row) {
  await ElMessageBox.confirm('停诊后该排班不再接受新预约，已预约患者不受影响。', '确认停诊', { type: 'warning' })
  try {
    await http.post(`/schedules/${row.id}/close`)
    ElMessage.success('已停诊')
    await loadSchedules()
  } catch (e) {
    ElMessage.error(e.message)
  }
}
</script>

<style scoped>
.head-actions { display: flex; gap: 8px; }
.sub-text { color: var(--muted); font-size: 11px; margin-top: 2px; }
.range-sep { color: var(--muted); margin: 0 6px; }
.form-hint { margin-left: 8px; color: var(--muted); font-size: 12px; }
.text-danger { color: #d9534f; font-weight: 700; }
</style>
