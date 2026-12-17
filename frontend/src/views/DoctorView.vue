<template>
  <div class="doctor-page">
    <aside class="queue-panel">
      <div class="queue-head">
        <div>
          <h2>医生工作站</h2>
          <p>{{ auth.user?.deptName || '门诊' }} · {{ auth.user?.realName }}</p>
        </div>
        <el-button circle :icon="Refresh" size="small" @click="loadWorklist" />
      </div>

      <el-segmented v-model="listMode" :options="modeOptions" block size="small" />

      <div class="queue-list" v-loading="loadingList">
        <template v-if="listMode === 'wait'">
          <div v-for="r in worklist" :key="r.id" :class="['queue-card', { active: selectedId === r.id }]" @click="openRecord(r.id)">
            <div class="qc-top">
              <span class="qc-no">{{ r.queueNo }}</span>
              <strong>{{ r.patientName }}</strong>
              <el-tag size="small" :type="r.status === 'WAITING' ? 'warning' : 'primary'" effect="plain">
                {{ r.status === 'WAITING' ? '候诊' : '就诊中' }}
              </el-tag>
            </div>
            <div class="qc-meta">{{ r.gender === 'M' ? '男' : '女' }} · {{ r.age ?? '-' }} 岁 · {{ r.visitType === 'EXPERT' ? '专家' : '普通' }}</div>
            <div class="qc-complaint">{{ r.chiefComplaint || '未填写主诉' }}</div>
            <div class="qc-foot">
              <span v-if="r.triageLevel" :class="['tri', 'tri-' + r.triageLevel]">{{ r.triageLevel }} 级</span>
              <span class="muted small">{{ r.regNo }}</span>
            </div>
          </div>
          <el-empty v-if="!worklist.length" description="暂无候诊患者" :image-size="70" />
        </template>

        <template v-else>
          <el-date-picker v-model="historyDate" type="date" value-format="YYYY-MM-DD" size="small" style="width: 100%; margin-bottom: 10px" @change="loadHistory" />
          <div v-for="r in historyList" :key="r.id" :class="['queue-card', { active: selectedId === r.id }]" @click="openRecord(r.id)">
            <div class="qc-top">
              <span class="qc-no">{{ r.queueNo }}</span>
              <strong>{{ r.patientName }}</strong>
              <el-tag size="small" type="success" effect="plain">已完成</el-tag>
            </div>
            <div class="qc-meta">{{ r.deptName }} · {{ r.doctorName }}</div>
            <div class="qc-complaint">{{ r.chiefComplaint || '未填写主诉' }}</div>
          </div>
          <el-empty v-if="!historyList.length" description="当日无接诊记录" :image-size="70" />
        </template>
      </div>
    </aside>

    <section class="record-panel">
      <div v-if="!record" class="record-empty">
        <div class="re-icon"><el-icon><Notebook /></el-icon></div>
        <h3>选择一位患者开始接诊</h3>
        <p>从左侧候诊队列选择患者，查看分诊信息、记录诊断并开具处方或检验申请。</p>
      </div>

      <template v-else>
        <header class="record-head">
          <div class="rh-patient">
            <div class="rh-avatar">{{ record.registration.patientName?.slice(0, 1) }}</div>
            <div>
              <div class="rh-name">
                {{ record.registration.patientName }}
                <el-tag size="small" :type="record.registration.status === 'IN_TREATMENT' ? 'primary' : record.registration.status === 'FINISHED' ? 'success' : 'warning'" effect="light">
                  {{ regStatusText(record.registration.status) }}
                </el-tag>
              </div>
              <div class="rh-meta">
                {{ record.registration.gender === 'M' ? '男' : '女' }} · {{ record.registration.age ?? '-' }} 岁
                · {{ record.registration.deptName }} · 第 {{ record.registration.queueNo }} 号
                · {{ record.registration.regNo }}
              </div>
            </div>
          </div>
          <div class="rh-actions">
            <el-button v-if="record.registration.status === 'WAITING'" type="primary" :loading="acting" @click="startVisit">开始接诊</el-button>
            <el-button v-if="record.registration.status === 'IN_TREATMENT'" type="success" plain :loading="acting" @click="finishVisit">完成接诊</el-button>
          </div>
        </header>

        <div class="record-body">
          <div class="record-grid">
            <section class="panel info-panel">
              <div class="panel-title">患者与分诊</div>
              <div class="info-rows">
                <div><span>联系电话</span><strong>{{ record.registration.phone || '-' }}</strong></div>
                <div><span>身份证号</span><strong>{{ record.registration.idCard || '-' }}</strong></div>
                <div><span>挂号类型</span><strong>{{ record.registration.visitType === 'EXPERT' ? '专家门诊' : '普通门诊' }}</strong></div>
                <div><span>挂号时间</span><strong>{{ formatTime(record.registration.createdAt) }}</strong></div>
              </div>
              <div class="chief">
                <label>主诉</label>
                <p>{{ record.registration.chiefComplaint || '未填写' }}</p>
              </div>
              <div v-if="record.triage" class="triage-box">
                <div class="tb-head">
                  <span :class="['tri', 'tri-' + record.triage.level]">{{ record.triage.level }} 级</span>
                  <strong>{{ triageLabel(record.triage.level) }}</strong>
                  <span class="muted small">护士 {{ record.triage.nurseName }}</span>
                </div>
                <div class="tb-vitals">
                  <span>体温 <b>{{ record.triage.temperature ?? '-' }}</b> ℃</span>
                  <span>脉搏 <b>{{ record.triage.pulse ?? '-' }}</b> 次/分</span>
                  <span>呼吸 <b>{{ record.triage.breathing ?? '-' }}</b> 次/分</span>
                  <span>血压 <b>{{ record.triage.bloodPressure || '-' }}</b></span>
                </div>
              </div>
              <div v-else class="muted small" style="margin-top: 12px">尚未分诊</div>
            </section>

            <section class="panel">
              <div class="panel-title">诊断记录</div>
              <div class="diagnosis-list">
                <div v-for="d in record.diagnoses" :key="d.id" class="diagnosis-item">
                  <div class="di-code">{{ d.icdCode || '—' }}</div>
                  <div class="di-main">
                    <strong>{{ d.icdName || '临床诊断' }}</strong>
                    <p>{{ d.text }}</p>
                    <span>{{ d.doctorName }} · {{ formatTime(d.createdAt) }}</span>
                  </div>
                </div>
                <el-empty v-if="!record.diagnoses.length" description="尚未记录诊断" :image-size="60" />
              </div>
              <el-button v-if="canDiagnose" class="add-btn" plain :icon="Plus" @click="openDiagnosis">添加诊断</el-button>
            </section>
          </div>

          <section class="panel">
            <div class="panel-title">处方</div>
            <div v-for="p in record.prescriptions" :key="p.id" class="rx-card">
              <div class="rx-head">
                <div>
                  <strong>{{ p.prescriptionNo }}</strong>
                  <el-tag size="small" :type="rxType(p.status)" effect="light">{{ rxStatusText(p.status) }}</el-tag>
                  <el-tag size="small" effect="plain">{{ p.type === 'CHINESE' ? '中药' : '西药' }}</el-tag>
                </div>
                <div class="rx-actions">
                  <span class="amount">¥{{ money(p.totalAmount) }}</span>
                  <el-button v-if="p.status === 'UNPAID' && canPrescribe" link type="danger" @click="cancelRx(p)">作废</el-button>
                </div>
              </div>
              <el-table :data="p.items" size="small" border>
                <el-table-column prop="drugName" label="药品" min-width="140" />
                <el-table-column prop="spec" label="规格" width="110" />
                <el-table-column prop="quantity" label="数量" width="70" align="center" />
                <el-table-column prop="usageText" label="用法" min-width="130" />
                <el-table-column prop="dosage" label="单次用量" width="95" />
                <el-table-column prop="days" label="天数" width="65" align="center" />
                <el-table-column label="金额" width="90">
                  <template #default="{ row }">¥{{ money(row.amount) }}</template>
                </el-table-column>
              </el-table>
            </div>
            <el-empty v-if="!record.prescriptions.length" description="尚未开具处方" :image-size="60" />
            <el-button v-if="canPrescribe" class="add-btn" plain :icon="Plus" :disabled="record.registration.status !== 'IN_TREATMENT'" @click="openPrescription">开具处方</el-button>
          </section>

          <section class="panel">
            <div class="panel-title">检验申请与结果</div>
            <div v-for="o in record.labOrders" :key="o.id" class="lab-card">
              <div class="rx-head">
                <div>
                  <strong>{{ o.orderNo }}</strong>
                  <el-tag size="small" :type="labType(o.status)" effect="light">{{ labStatusText(o.status) }}</el-tag>
                  <el-tag size="small" :type="o.paid ? 'success' : 'warning'" effect="plain">{{ o.paid ? '已缴费' : '未缴费' }}</el-tag>
                </div>
                <span class="amount">¥{{ money(o.totalAmount) }}</span>
              </div>
              <div class="lab-items">
                <div v-for="it in o.items" :key="it.id" class="lab-item">
                  <div class="li-name">{{ it.itemName }}<span v-if="it.resultValue" class="li-result">{{ it.resultValue }} {{ it.unit }}</span></div>
                  <div class="li-ref">参考值：{{ it.refRange || '-' }}</div>
                  <el-tag v-if="it.abnormalFlag && it.abnormalFlag !== 'NORMAL'" size="small" type="danger" effect="plain">
                    {{ it.abnormalFlag === 'HIGH' ? '↑ 偏高' : '↓ 偏低' }}
                  </el-tag>
                </div>
              </div>
            </div>
            <el-empty v-if="!record.labOrders.length" description="尚未申请检验" :image-size="60" />
            <el-button v-if="canPrescribe" class="add-btn" plain :icon="Plus" :disabled="record.registration.status !== 'IN_TREATMENT'" @click="openLabOrder">申请检验</el-button>
          </section>
        </div>
      </template>
    </section>

    <!-- 诊断 -->
    <el-dialog v-model="diagnosisDialog" title="添加诊断" width="520px">
      <el-form :model="diagnosisForm" label-width="88px">
        <el-form-item label="ICD 编码"><el-input v-model="diagnosisForm.icdCode" placeholder="如 J06.900" /></el-form-item>
        <el-form-item label="诊断名称"><el-input v-model="diagnosisForm.icdName" placeholder="如 急性上呼吸道感染" /></el-form-item>
        <el-form-item label="诊断描述" required>
          <el-input v-model="diagnosisForm.text" type="textarea" :rows="4" maxlength="500" show-word-limit placeholder="补充症状、体征、诊断依据等" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="diagnosisDialog = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="saveDiagnosis">保存诊断</el-button>
      </template>
    </el-dialog>

    <!-- 处方 -->
    <el-dialog v-model="prescriptionDialog" title="开具处方" width="860px" destroy-on-close>
      <el-form label-width="76px">
        <el-form-item label="处方类型">
          <el-radio-group v-model="prescriptionForm.type">
            <el-radio value="WESTERN">西药处方</el-radio>
            <el-radio value="CHINESE">中药处方</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>

      <el-table :data="prescriptionForm.items" size="small" border class="rx-edit-table">
        <el-table-column label="药品" min-width="230">
          <template #default="{ row }">
            <el-select v-model="row.drugId" filterable placeholder="选择药品" style="width: 100%" @change="(id) => onDrugChange(row, id)">
              <el-option v-for="d in drugs" :key="d.id" :label="`${d.name} ${d.spec || ''}`" :value="d.id">
                <span>{{ d.name }}</span>
                <span class="opt-right">¥{{ money(d.price) }} / {{ d.unit }}</span>
              </el-option>
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="单价" width="80">
          <template #default="{ row }">¥{{ money(row.price) }}</template>
        </el-table-column>
        <el-table-column label="数量" width="100">
          <template #default="{ row }"><el-input-number v-model="row.quantity" :min="1" :max="99" size="small" controls-position="right" style="width: 100%" /></template>
        </el-table-column>
        <el-table-column label="用法" width="140">
          <template #default="{ row }"><el-input v-model="row.usageText" size="small" placeholder="口服 / 外用" /></template>
        </el-table-column>
        <el-table-column label="单次用量" width="110">
          <template #default="{ row }"><el-input v-model="row.dosage" size="small" placeholder="1 片" /></template>
        </el-table-column>
        <el-table-column label="天数" width="85">
          <template #default="{ row }"><el-input-number v-model="row.days" :min="1" :max="90" size="small" controls-position="right" style="width: 100%" /></template>
        </el-table-column>
        <el-table-column label="" width="55" align="center">
          <template #default="{ $index }"><el-button link type="danger" :icon="Delete" @click="removeRxItem($index)" /></template>
        </el-table-column>
      </el-table>

      <div class="rx-edit-foot">
        <el-button plain :icon="Plus" @click="addRxItem">添加药品</el-button>
        <div class="spacer"></div>
        <span class="muted">合计</span>
        <span class="amount rx-total">¥{{ money(prescriptionTotal) }}</span>
      </div>

      <el-form label-width="76px" style="margin-top: 14px">
        <el-form-item label="备注"><el-input v-model="prescriptionForm.remark" type="textarea" :rows="2" maxlength="255" /></el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="prescriptionDialog = false">取消</el-button>
        <el-button type="primary" :loading="saving" :disabled="!prescriptionForm.items.length" @click="savePrescription">提交处方</el-button>
      </template>
    </el-dialog>

    <!-- 检验 -->
    <el-dialog v-model="labDialog" title="申请检验" width="620px">
      <el-checkbox-group v-model="selectedLabItems" class="lab-picker">
        <label v-for="l in labItems" :key="l.id" :class="['lab-option', { checked: selectedLabItems.includes(l.id) }]">
          <el-checkbox :value="l.id" />
          <div class="lo-main">
            <strong>{{ l.name }}</strong>
            <span>{{ l.unit ? `单位：${l.unit}` : '' }} {{ l.refRange ? `· 参考值 ${l.refRange}` : '' }}</span>
          </div>
          <span class="lo-price">¥{{ money(l.price) }}</span>
        </label>
      </el-checkbox-group>
      <div class="rx-edit-foot">
        <span class="muted">已选 {{ selectedLabItems.length }} 项</span>
        <div class="spacer"></div>
        <span class="muted">合计</span>
        <span class="amount rx-total">¥{{ money(labTotal) }}</span>
      </div>
      <template #footer>
        <el-button @click="labDialog = false">取消</el-button>
        <el-button type="primary" :loading="saving" :disabled="!selectedLabItems.length" @click="saveLabOrder">提交申请</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete, Notebook, Plus, Refresh } from '@element-plus/icons-vue'
import { auth, can } from '@/auth'
import { http } from '@/api/http'

const canDiagnose = can('doctor:diagnose')
const canPrescribe = can('doctor:prescribe')

const listMode = ref('wait')
const modeOptions = [{ label: '候诊队列', value: 'wait' }, { label: '历史接诊', value: 'history' }]
const worklist = ref([])
const historyList = ref([])
const historyDate = ref(today())
const loadingList = ref(false)
const selectedId = ref(null)
const record = ref(null)
const acting = ref(false)
const saving = ref(false)

const drugs = ref([])
const labItems = ref([])

const diagnosisDialog = ref(false)
const diagnosisForm = reactive({ icdCode: '', icdName: '', text: '' })

const prescriptionDialog = ref(false)
const prescriptionForm = reactive({ type: 'WESTERN', remark: '', items: [] })

const labDialog = ref(false)
const selectedLabItems = ref([])

function today() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function money(v) { return Number(v || 0).toFixed(2) }
function formatTime(v) { return v ? String(v).replace('T', ' ').slice(0, 16) : '-' }
function regStatusText(s) { return { WAITING: '候诊', IN_TREATMENT: '就诊中', FINISHED: '已完成', CANCELLED: '已取消' }[s] || s }
function triageLabel(l) { return { '1': '危急', '2': '紧急', '3': '亚急', '4': '非急' }[String(l)] || '-' }
function rxStatusText(s) { return { UNPAID: '待缴费', PAID: '已缴费', DISPENSED: '已发药', CANCELLED: '已作废' }[s] || s }
function rxType(s) { return { UNPAID: 'warning', PAID: 'primary', DISPENSED: 'success', CANCELLED: 'info' }[s] || 'info' }
function labStatusText(s) { return { APPLIED: '已申请', ACCEPTED: '已接收', SAMPLED: '已采样', REPORTED: '已出报告', CANCELLED: '已取消' }[s] || s }
function labType(s) { return { APPLIED: 'warning', ACCEPTED: 'primary', SAMPLED: 'primary', REPORTED: 'success', CANCELLED: 'info' }[s] || 'info' }

const prescriptionTotal = computed(() => prescriptionForm.items.reduce((sum, it) => sum + Number(it.price || 0) * Number(it.quantity || 0), 0))
const labTotal = computed(() => selectedLabItems.value.reduce((sum, id) => sum + Number(labItems.value.find((l) => l.id === id)?.price || 0), 0))

async function loadWorklist() {
  loadingList.value = true
  try {
    worklist.value = await http.get('/doctor/worklist')
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    loadingList.value = false
  }
}

async function loadHistory() {
  loadingList.value = true
  try {
    const data = await http.get('/doctor/registrations', { date: historyDate.value, page: 1, size: 50 })
    historyList.value = data.records || []
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    loadingList.value = false
  }
}

async function openRecord(id) {
  selectedId.value = id
  try {
    record.value = await http.get(`/doctor/registrations/${id}/record`)
  } catch (e) {
    ElMessage.error(e.message)
  }
}

async function startVisit() {
  acting.value = true
  try {
    await http.post(`/doctor/registrations/${selectedId.value}/start`)
    ElMessage.success('已开始接诊')
    await Promise.all([loadWorklist(), openRecord(selectedId.value)])
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    acting.value = false
  }
}

async function finishVisit() {
  try {
    await ElMessageBox.confirm('完成接诊前请确认所有处方与检验单均已结算或处理。', '完成接诊', { type: 'warning' })
  } catch { return }
  acting.value = true
  try {
    await http.post(`/doctor/registrations/${selectedId.value}/finish`)
    ElMessage.success('接诊已完成')
    await Promise.all([loadWorklist(), openRecord(selectedId.value)])
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    acting.value = false
  }
}

function openDiagnosis() {
  diagnosisForm.icdCode = ''
  diagnosisForm.icdName = ''
  diagnosisForm.text = ''
  diagnosisDialog.value = true
}

async function saveDiagnosis() {
  if (!diagnosisForm.text.trim()) {
    ElMessage.warning('请填写诊断描述')
    return
  }
  saving.value = true
  try {
    await http.post(`/doctor/registrations/${selectedId.value}/diagnoses`, { ...diagnosisForm })
    ElMessage.success('诊断已保存')
    diagnosisDialog.value = false
    openRecord(selectedId.value)
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    saving.value = false
  }
}

async function loadCatalog() {
  try {
    const [d, l] = await Promise.all([http.get('/doctor/drugs'), http.get('/doctor/lab-items')])
    drugs.value = d || []
    labItems.value = l || []
  } catch (e) {
    ElMessage.error(e.message)
  }
}

function openPrescription() {
  if (!drugs.value.length) loadCatalog()
  prescriptionForm.type = 'WESTERN'
  prescriptionForm.remark = ''
  prescriptionForm.items = []
  addRxItem()
  prescriptionDialog.value = true
}

function addRxItem() {
  prescriptionForm.items.push({ drugId: null, price: 0, quantity: 1, usageText: '口服', dosage: '', days: 3 })
}
function removeRxItem(index) {
  prescriptionForm.items.splice(index, 1)
}
function onDrugChange(row, drugId) {
  const drug = drugs.value.find((d) => d.id === drugId)
  row.price = drug?.price || 0
}

async function savePrescription() {
  const items = prescriptionForm.items.filter((it) => it.drugId)
  if (!items.length) {
    ElMessage.warning('请至少选择一种药品')
    return
  }
  if (items.some((it) => !it.usageText || !it.days)) {
    ElMessage.warning('请完整填写用法与天数')
    return
  }
  saving.value = true
  try {
    await http.post(`/doctor/registrations/${selectedId.value}/prescriptions`, {
      type: prescriptionForm.type,
      remark: prescriptionForm.remark,
      items: items.map((it) => ({
        drugId: it.drugId, quantity: it.quantity, usageText: it.usageText, dosage: it.dosage, days: it.days
      }))
    })
    ElMessage.success('处方已开具，请患者前往收费窗口结算')
    prescriptionDialog.value = false
    openRecord(selectedId.value)
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    saving.value = false
  }
}

async function cancelRx(p) {
  try {
    await ElMessageBox.confirm(`确定作废处方 ${p.prescriptionNo} 吗？`, '作废处方', { type: 'warning' })
    await http.post(`/doctor/prescriptions/${p.id}/cancel`)
    ElMessage.success('处方已作废')
    openRecord(selectedId.value)
  } catch (e) {
    if (e !== 'cancel' && e !== 'close') ElMessage.error(e.message || '操作失败')
  }
}

function openLabOrder() {
  if (!labItems.value.length) loadCatalog()
  selectedLabItems.value = []
  labDialog.value = true
}

async function saveLabOrder() {
  saving.value = true
  try {
    await http.post(`/doctor/registrations/${selectedId.value}/lab-orders`, { labItemIds: selectedLabItems.value })
    ElMessage.success('检验申请已提交，请患者先完成缴费')
    labDialog.value = false
    openRecord(selectedId.value)
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  loadWorklist()
  loadHistory()
})
</script>

<style scoped>
.doctor-page { display: grid; grid-template-columns: 310px minmax(0, 1fr); gap: 16px; align-items: start; height: calc(100vh - 128px); }

.queue-panel { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 16px 14px; display: flex; flex-direction: column; height: 100%; overflow: hidden; }
.queue-head { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 14px; }
.queue-head h2 { margin: 0; font-size: 18px; }
.queue-head p { margin: 5px 0 0; font-size: 11px; color: var(--muted); }
.queue-list { flex: 1; overflow-y: auto; margin-top: 12px; padding-right: 2px; }
.queue-card { border: 1px solid #e8eef5; border-radius: 10px; padding: 11px 12px; margin-bottom: 9px; cursor: pointer; transition: all .15s; background: #fff; }
.queue-card:hover { border-color: #bcd7e8; background: #fafdff; }
.queue-card.active { border-color: #2f7de1; box-shadow: 0 4px 14px rgba(47, 125, 225, .13); background: #f7fbff; }
.qc-top { display: flex; align-items: center; gap: 8px; }
.qc-no { width: 22px; height: 22px; border-radius: 6px; background: #eef4fa; color: #527a9a; font-size: 11px; display: flex; align-items: center; justify-content: center; font-weight: 700; }
.qc-top strong { font-size: 13.5px; flex: 1; }
.qc-meta { font-size: 10.5px; color: var(--muted); margin: 6px 0 5px; }
.qc-complaint { font-size: 11.5px; color: #526a7d; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.qc-foot { display: flex; align-items: center; justify-content: space-between; margin-top: 7px; }
.tri { font-size: 10px; padding: 1px 6px; border-radius: 8px; font-weight: 600; }
.tri-1 { background: #fdecea; color: #c0392b; }
.tri-2 { background: #fdf1e3; color: #b45309; }
.tri-3 { background: #eaf4ff; color: #2f6fb5; }
.tri-4 { background: #eef8f1; color: #2d7a46; }

.record-panel { background: #fff; border: 1px solid var(--line); border-radius: 14px; height: 100%; overflow-y: auto; }
.record-empty { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; color: var(--muted); padding: 40px; text-align: center; }
.re-icon { width: 68px; height: 68px; border-radius: 20px; background: #f0f5fa; color: #9db4c6; font-size: 30px; display: flex; align-items: center; justify-content: center; margin-bottom: 16px; }
.record-empty h3 { margin: 0 0 8px; color: #405a6d; font-size: 17px; }
.record-empty p { margin: 0; font-size: 12px; max-width: 320px; line-height: 1.8; }

.record-head { display: flex; align-items: center; justify-content: space-between; padding: 18px 22px; border-bottom: 1px solid var(--line); gap: 12px; flex-wrap: wrap; }
.rh-patient { display: flex; align-items: center; gap: 13px; }
.rh-avatar { width: 46px; height: 46px; border-radius: 50%; background: linear-gradient(135deg, #2f7de1, #169c93); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 20px; font-weight: 700; }
.rh-name { font-size: 18px; font-weight: 700; display: flex; align-items: center; gap: 9px; }
.rh-meta { font-size: 11px; color: var(--muted); margin-top: 5px; }
.rh-actions { display: flex; gap: 8px; }

.record-body { padding: 18px 22px 28px; display: flex; flex-direction: column; gap: 14px; }
.record-grid { display: grid; grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr); gap: 14px; }
.info-rows { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 14px; }
.info-rows > div { display: flex; flex-direction: column; gap: 3px; }
.info-rows span { font-size: 10px; color: var(--muted); }
.info-rows strong { font-size: 12px; font-weight: 600; }
.chief { margin-top: 14px; background: #f8fbfd; border-radius: 8px; padding: 10px 12px; }
.chief label { font-size: 10px; color: var(--muted); }
.chief p { margin: 6px 0 0; font-size: 12px; line-height: 1.7; }
.triage-box { margin-top: 12px; border: 1px solid #e9f0f6; border-radius: 9px; padding: 11px 12px; }
.tb-head { display: flex; align-items: center; gap: 8px; }
.tb-head strong { font-size: 12px; flex: 1; }
.tb-vitals { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 9px; font-size: 11px; color: #64798b; }
.tb-vitals b { color: #29465b; }

.diagnosis-list { display: flex; flex-direction: column; gap: 10px; max-height: 220px; overflow-y: auto; }
.diagnosis-item { display: flex; gap: 11px; border-bottom: 1px dashed #edf2f7; padding-bottom: 10px; }
.di-code { font-size: 10px; color: #2f6fb5; background: #eef5fc; border-radius: 5px; padding: 3px 6px; height: fit-content; font-family: Consolas, monospace; }
.di-main strong { font-size: 12.5px; display: block; }
.di-main p { margin: 4px 0; font-size: 11.5px; color: #4f6375; line-height: 1.6; }
.di-main span { font-size: 10px; color: #9aa9b7; }

.add-btn { width: 100%; margin-top: 12px; border-style: dashed; }
.rx-card, .lab-card { border: 1px solid #e8eef5; border-radius: 10px; padding: 12px 14px; margin-bottom: 12px; }
.rx-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; gap: 10px; }
.rx-head > div { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.rx-actions { display: flex; align-items: center; gap: 10px; }
.lab-items { display: flex; flex-direction: column; gap: 8px; }
.lab-item { display: flex; align-items: center; gap: 12px; font-size: 11.5px; background: #fafcfe; border-radius: 7px; padding: 8px 10px; }
.li-name { flex: 1; font-weight: 600; }
.li-result { color: #c0392b; margin-left: 8px; }
.li-ref { color: var(--muted); font-size: 10.5px; }

.rx-edit-table { margin-top: 4px; }
.opt-right { float: right; color: var(--muted); font-size: 11px; margin-left: 18px; }
.rx-edit-foot { display: flex; align-items: center; gap: 10px; margin-top: 12px; }
.rx-total { font-size: 20px; }
.lab-picker { display: flex; flex-direction: column; gap: 8px; max-height: 340px; overflow-y: auto; }
.lab-option { display: flex; align-items: center; gap: 10px; border: 1px solid #e8eef5; border-radius: 9px; padding: 10px 12px; cursor: pointer; }
.lab-option.checked { border-color: #2f7de1; background: #f7fbff; }
.lo-main { flex: 1; display: flex; flex-direction: column; gap: 3px; }
.lo-main strong { font-size: 12.5px; }
.lo-main span { font-size: 10.5px; color: var(--muted); }
.lo-price { font-size: 12px; color: #b45309; font-weight: 600; }

@media (max-width: 1100px) {
  .doctor-page { grid-template-columns: 1fr; height: auto; }
  .queue-panel { height: 360px; }
  .record-panel { min-height: 500px; }
  .record-grid { grid-template-columns: 1fr; }
}
</style>
