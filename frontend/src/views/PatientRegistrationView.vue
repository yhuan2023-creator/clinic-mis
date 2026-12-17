<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">建档挂号</h1>
        <p class="page-sub">核验患者身份、建立门诊档案并分配当日就诊队列</p>
      </div>
      <el-button type="primary" :icon="Plus" @click="openCreate">新建患者档案</el-button>
    </div>

    <el-tabs v-model="tab" class="main-tabs">
      <el-tab-pane label="患者档案" name="patients">
        <section class="panel">
          <div class="toolbar">
            <el-input v-model="patientQuery.keyword" placeholder="姓名 / 患者号 / 身份证 / 手机 / 医保号" clearable style="width: 340px" @keyup.enter="loadPatients" @clear="loadPatients">
              <template #prefix><el-icon><Search /></el-icon></template>
            </el-input>
            <el-button @click="loadPatients">查询</el-button>
            <div class="spacer"></div>
            <span class="muted small">敏感字段已加密存储，列表仅展示掩码</span>
          </div>

          <el-table :data="patients" v-loading="loadingPatients" stripe empty-text="暂无患者档案">
            <el-table-column prop="patientNo" label="患者号" width="130" />
            <el-table-column prop="name" label="姓名" width="100" />
            <el-table-column label="性别 / 年龄" width="110">
              <template #default="{ row }">{{ row.gender === 'M' ? '男' : '女' }} / {{ row.age ?? '-' }}</template>
            </el-table-column>
            <el-table-column prop="idCard" label="身份证号" min-width="170" />
            <el-table-column prop="phone" label="手机号" min-width="125" />
            <el-table-column prop="insuranceNo" label="医保人员编号" min-width="140" />
            <el-table-column label="建档时间" min-width="160">
              <template #default="{ row }">{{ formatTime(row.createdAt) }}</template>
            </el-table-column>
            <el-table-column label="操作" width="170" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="openRegister(row)">挂号</el-button>
                <el-button link @click="openEdit(row)">编辑</el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pager">
            <el-pagination
              v-model:current-page="patientQuery.page"
              v-model:page-size="patientQuery.size"
              :total="patientTotal"
              :page-sizes="[10, 20, 50]"
              layout="total, sizes, prev, pager, next"
              @current-change="loadPatients"
              @size-change="loadPatients"
            />
          </div>
        </section>
      </el-tab-pane>

      <el-tab-pane label="挂号队列" name="registrations">
        <section class="panel">
          <div class="toolbar">
            <el-date-picker v-model="regQuery.date" type="date" value-format="YYYY-MM-DD" placeholder="就诊日期" style="width: 150px" @change="loadRegistrations" />
            <el-select v-model="regQuery.deptId" placeholder="全部科室" clearable style="width: 140px" @change="loadRegistrations">
              <el-option v-for="d in departments" :key="d.id" :label="d.name" :value="d.id" />
            </el-select>
            <el-select v-model="regQuery.status" placeholder="全部状态" clearable style="width: 130px" @change="loadRegistrations">
              <el-option label="候诊" value="WAITING" />
              <el-option label="就诊中" value="IN_TREATMENT" />
              <el-option label="已完成" value="FINISHED" />
              <el-option label="已取消" value="CANCELLED" />
            </el-select>
            <el-input v-model="regQuery.keyword" placeholder="挂号号 / 患者姓名" clearable style="width: 210px" @keyup.enter="loadRegistrations" @clear="loadRegistrations" />
            <el-button @click="loadRegistrations">查询</el-button>
            <div class="spacer"></div>
            <el-button type="primary" plain :icon="Plus" @click="openRegister()">现场挂号</el-button>
          </div>

          <el-table :data="registrations" v-loading="loadingRegs" stripe empty-text="当日暂无挂号">
            <el-table-column prop="queueNo" label="序号" width="70" align="center" />
            <el-table-column prop="regNo" label="挂号号" width="150" />
            <el-table-column prop="patientName" label="患者" width="100" />
            <el-table-column label="性别 / 年龄" width="105">
              <template #default="{ row }">{{ row.gender === 'M' ? '男' : '女' }} / {{ row.age ?? '-' }}</template>
            </el-table-column>
            <el-table-column prop="deptName" label="科室" width="110" />
            <el-table-column prop="doctorName" label="接诊医生" width="110" />
            <el-table-column label="类型" width="90">
              <template #default="{ row }">
                <el-tag size="small" :type="row.visitType === 'EXPERT' ? 'warning' : 'info'" effect="plain">
                  {{ row.visitType === 'EXPERT' ? '专家' : '普通' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="分诊" width="80" align="center">
              <template #default="{ row }">
                <span v-if="row.triageLevel" :class="['tri', 'tri-' + row.triageLevel]">{{ row.triageLevel }} 级</span>
                <span v-else class="muted">-</span>
              </template>
            </el-table-column>
            <el-table-column label="挂号费" width="100">
              <template #default="{ row }">¥{{ money(row.regFee) }}</template>
            </el-table-column>
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="statusType(row.status)" size="small" effect="light">{{ statusText(row.status) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="{ row }">
                <el-button v-if="row.status === 'WAITING'" link type="danger" @click="cancelReg(row)">取消挂号</el-button>
                <span v-else class="muted small">—</span>
              </template>
            </el-table-column>
          </el-table>

          <div class="pager">
            <el-pagination
              v-model:current-page="regQuery.page"
              v-model:page-size="regQuery.size"
              :total="regTotal"
              :page-sizes="[10, 20, 50]"
              layout="total, sizes, prev, pager, next"
              @current-change="loadRegistrations"
              @size-change="loadRegistrations"
            />
          </div>
        </section>
      </el-tab-pane>
    </el-tabs>

    <!-- 建档 -->
    <el-dialog v-model="patientDialog" :title="editingPatient ? '编辑患者档案' : '新建患者档案'" width="640px" destroy-on-close>
      <el-form ref="patientFormRef" :model="patientForm" :rules="patientRules" label-width="92px">
        <div class="form-grid">
          <el-form-item label="姓名" prop="name"><el-input v-model="patientForm.name" maxlength="64" /></el-form-item>
          <el-form-item label="性别" prop="gender">
            <el-radio-group v-model="patientForm.gender">
              <el-radio value="M">男</el-radio>
              <el-radio value="F">女</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="出生日期"><el-date-picker v-model="patientForm.birthDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" /></el-form-item>
          <el-form-item label="身份证号" prop="idCard">
            <el-input v-model="patientForm.idCard" maxlength="18" :placeholder="editingPatient ? '留空则不修改' : '15 或 18 位'" />
          </el-form-item>
          <el-form-item label="手机号"><el-input v-model="patientForm.phone" maxlength="32" :placeholder="editingPatient ? '留空则不修改' : ''" /></el-form-item>
          <el-form-item label="医保人员编号"><el-input v-model="patientForm.insuranceNo" maxlength="64" :placeholder="editingPatient ? '留空则不修改' : '医保结算必填'" /></el-form-item>
          <el-form-item label="社保卡号"><el-input v-model="patientForm.cardNo" maxlength="64" :placeholder="editingPatient ? '留空则不修改' : ''" /></el-form-item>
          <el-form-item label="地址" class="full"><el-input v-model="patientForm.address" maxlength="255" /></el-form-item>
        </div>
        <el-alert v-if="!editingPatient" type="info" :closable="false" show-icon title="身份证号、手机号、医保编号将使用 AES-256-GCM 加密存储，并建立 HMAC 盲索引用于精确查询。" />
      </el-form>
      <template #footer>
        <el-button @click="patientDialog = false">取消</el-button>
        <el-button type="primary" :loading="savingPatient" @click="savePatient">保存</el-button>
      </template>
    </el-dialog>

    <!-- 挂号 -->
    <el-dialog v-model="registerDialog" title="门诊挂号" width="560px" destroy-on-close>
      <div v-if="selectedPatient" class="patient-banner">
        <div class="pb-avatar">{{ selectedPatient.name?.slice(0, 1) }}</div>
        <div>
          <strong>{{ selectedPatient.name }}</strong>
          <span>{{ selectedPatient.gender === 'M' ? '男' : '女' }} · {{ selectedPatient.age ?? '-' }} 岁 · {{ selectedPatient.patientNo }}</span>
        </div>
        <el-tag v-if="selectedPatient.insuranceNo && selectedPatient.insuranceNo !== '-'" type="success" effect="plain" size="small">医保</el-tag>
        <el-tag v-else type="info" effect="plain" size="small">自费</el-tag>
      </div>

      <el-form ref="registerFormRef" :model="registerForm" :rules="registerRules" label-width="86px">
        <el-form-item label="就诊科室" prop="deptId">
          <el-select v-model="registerForm.deptId" placeholder="请选择科室" style="width: 100%" @change="onDeptChange">
            <el-option v-for="d in departments" :key="d.id" :label="d.name" :value="d.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="接诊医生">
          <el-select v-model="registerForm.doctorId" placeholder="可不指定，由科室分配" clearable style="width: 100%">
            <el-option v-for="d in doctorOptions" :key="d.id" :label="`${d.realName}（${d.deptName || '本科室'}）`" :value="d.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="挂号类型" prop="visitType">
          <el-radio-group v-model="registerForm.visitType">
            <el-radio value="GENERAL">普通门诊</el-radio>
            <el-radio value="EXPERT">专家门诊</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="主诉">
          <el-input v-model="registerForm.chiefComplaint" type="textarea" :rows="3" maxlength="255" show-word-limit placeholder="患者主要症状、持续时间等" />
        </el-form-item>
      </el-form>
      <el-alert type="warning" :closable="false" show-icon title="挂号费在挂号时收取，退号仅限候诊状态；挂号完成后进入分诊与医生站队列。" />
      <template #footer>
        <el-button @click="registerDialog = false">取消</el-button>
        <el-button type="primary" :loading="savingReg" @click="saveRegistration">确认挂号</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import { http } from '@/api/http'

const tab = ref('patients')
const departments = ref([])
const doctorOptions = ref([])
const patients = ref([])
const patientTotal = ref(0)
const loadingPatients = ref(false)
const patientQuery = reactive({ page: 1, size: 10, keyword: '' })

const registrations = ref([])
const regTotal = ref(0)
const loadingRegs = ref(false)
const regQuery = reactive({ page: 1, size: 10, date: today(), deptId: null, status: null, keyword: '' })

const patientDialog = ref(false)
const editingPatient = ref(null)
const patientFormRef = ref()
const savingPatient = ref(false)
const patientForm = reactive(emptyPatient())
const patientRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  idCard: [{ pattern: /^$|^\d{15}$|^\d{17}[\dXx]$/, message: '身份证号格式不正确', trigger: 'blur' }]
}

const registerDialog = ref(false)
const selectedPatient = ref(null)
const registerFormRef = ref()
const savingReg = ref(false)
const registerForm = reactive({ patientId: null, deptId: null, doctorId: null, visitType: 'GENERAL', chiefComplaint: '' })
const registerRules = {
  deptId: [{ required: true, message: '请选择就诊科室', trigger: 'change' }],
  visitType: [{ required: true, message: '请选择挂号类型', trigger: 'change' }]
}

function today() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function emptyPatient() {
  return { name: '', gender: 'M', birthDate: null, idCard: '', phone: '', insuranceNo: '', cardNo: '', address: '' }
}
function money(v) { return Number(v || 0).toFixed(2) }
function formatTime(v) { return v ? String(v).replace('T', ' ').slice(0, 16) : '-' }
function statusText(s) { return { WAITING: '候诊', IN_TREATMENT: '就诊中', FINISHED: '已完成', CANCELLED: '已取消' }[s] || s }
function statusType(s) { return { WAITING: 'warning', IN_TREATMENT: 'primary', FINISHED: 'success', CANCELLED: 'info' }[s] || 'info' }

async function loadOptions() {
  try {
    departments.value = await http.get('/options/departments')
  } catch (e) { /* handled by interceptor */ }
}

async function loadPatients() {
  loadingPatients.value = true
  try {
    const data = await http.get('/patients', { ...patientQuery })
    patients.value = data.records || []
    patientTotal.value = data.total || 0
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    loadingPatients.value = false
  }
}

async function loadRegistrations() {
  loadingRegs.value = true
  try {
    const data = await http.get('/registrations', { ...regQuery })
    registrations.value = data.records || []
    regTotal.value = data.total || 0
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    loadingRegs.value = false
  }
}

function openCreate() {
  editingPatient.value = null
  Object.assign(patientForm, emptyPatient())
  patientDialog.value = true
}

function openEdit(row) {
  editingPatient.value = row
  Object.assign(patientForm, {
    name: row.name, gender: row.gender, birthDate: row.birthDate || null,
    idCard: '', phone: '', insuranceNo: '', cardNo: '', address: row.address || ''
  })
  patientDialog.value = true
}

async function savePatient() {
  await patientFormRef.value.validate(async (valid) => {
    if (!valid) return
    savingPatient.value = true
    try {
      if (editingPatient.value) {
        await http.put(`/patients/${editingPatient.value.id}`, { ...patientForm })
        ElMessage.success('患者档案已更新')
      } else {
        await http.post('/patients', { ...patientForm })
        ElMessage.success('患者建档成功')
      }
      patientDialog.value = false
      loadPatients()
    } catch (e) {
      ElMessage.error(e.message)
    } finally {
      savingPatient.value = false
    }
  })
}

function openRegister(patient) {
  selectedPatient.value = patient || null
  registerForm.patientId = patient?.id || null
  registerForm.deptId = null
  registerForm.doctorId = null
  registerForm.visitType = 'GENERAL'
  registerForm.chiefComplaint = ''
  doctorOptions.value = []
  registerDialog.value = true
}

async function onDeptChange(deptId) {
  registerForm.doctorId = null
  doctorOptions.value = []
  if (!deptId) return
  try {
    doctorOptions.value = await http.get('/options/doctors', { deptId })
  } catch (e) { /* ignore */ }
}

async function saveRegistration() {
  if (!registerForm.patientId) {
    ElMessage.warning('请先从患者档案选择患者')
    return
  }
  await registerFormRef.value.validate(async (valid) => {
    if (!valid) return
    savingReg.value = true
    try {
      const data = await http.post('/registrations', { ...registerForm })
      ElMessage.success(`挂号成功，${data.deptName || ''} 第 ${data.queueNo || '-'} 号`)
      registerDialog.value = false
      tab.value = 'registrations'
      regQuery.date = today()
      loadRegistrations()
    } catch (e) {
      ElMessage.error(e.message)
    } finally {
      savingReg.value = false
    }
  })
}

async function cancelReg(row) {
  try {
    await ElMessageBox.confirm(`确定取消 ${row.patientName} 的挂号（${row.regNo}）吗？挂号费将标记为已退。`, '取消挂号', { type: 'warning' })
    await http.post(`/registrations/${row.id}/cancel`)
    ElMessage.success('挂号已取消')
    loadRegistrations()
  } catch (e) {
    if (e !== 'cancel' && e !== 'close') ElMessage.error(e.message || '取消失败')
  }
}

onMounted(() => {
  loadOptions()
  loadPatients()
  loadRegistrations()
})
</script>

<style scoped>
.main-tabs :deep(.el-tabs__header) { margin-bottom: 14px; }
.main-tabs :deep(.el-tabs__item) { font-size: 14px; font-weight: 600; }
.pager { display: flex; justify-content: flex-end; margin-top: 16px; }

.patient-banner {
  display: flex; align-items: center; gap: 12px; background: #f5f9fc; border: 1px solid #e2edf6;
  border-radius: 10px; padding: 12px 14px; margin-bottom: 18px;
}
.pb-avatar { width: 42px; height: 42px; border-radius: 50%; background: linear-gradient(135deg, #2f7de1, #169c93); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 18px; }
.patient-banner > div:nth-child(2) { flex: 1; display: flex; flex-direction: column; gap: 3px; }
.patient-banner strong { font-size: 15px; }
.patient-banner span { font-size: 11.5px; color: var(--muted); }

.tri { font-size: 11px; padding: 2px 7px; border-radius: 9px; font-weight: 600; }
.tri-1 { background: #fdecea; color: #c0392b; }
.tri-2 { background: #fdf1e3; color: #b45309; }
.tri-3 { background: #eaf4ff; color: #2f6fb5; }
.tri-4 { background: #eef8f1; color: #2d7a46; }
</style>
