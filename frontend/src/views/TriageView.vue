<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">分诊处置</h1>
        <p class="page-sub">对候诊患者进行预检分诊，记录生命体征并标注分级</p>
      </div>
      <el-button :icon="Refresh" @click="load">刷新队列</el-button>
    </div>

    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-label">当前候诊</div>
        <div class="stat-value">{{ queue.length }}</div>
        <div class="stat-extra">含就诊中患者</div>
      </div>
      <div class="stat-card" v-for="lv in levels" :key="lv.value">
        <div class="stat-label"><span class="tag-dot" :style="{ background: lv.color }"></span>{{ lv.label }}</div>
        <div class="stat-value" :style="{ color: lv.color }">{{ countLevel(lv.value) }}</div>
        <div class="stat-extra">{{ lv.desc }}</div>
      </div>
    </div>

    <div class="two-col">
      <section class="panel">
        <div class="panel-title">候诊队列</div>
        <el-table :data="queue" v-loading="loading" stripe highlight-current-row empty-text="暂无候诊患者" @current-change="selectRow">
          <el-table-column prop="queueNo" label="序号" width="64" align="center" />
          <el-table-column prop="patientName" label="患者" width="100" />
          <el-table-column label="性别 / 年龄" width="105">
            <template #default="{ row }">{{ row.gender === 'M' ? '男' : '女' }} / {{ row.age ?? '-' }}</template>
          </el-table-column>
          <el-table-column prop="deptName" label="科室" width="100" />
          <el-table-column prop="chiefComplaint" label="主诉" min-width="160" show-overflow-tooltip />
          <el-table-column label="分诊" width="80" align="center">
            <template #default="{ row }">
              <span v-if="row.triageLevel" :class="['tri', 'tri-' + row.triageLevel]">{{ row.triageLevel }} 级</span>
              <el-tag v-else size="small" type="info" effect="plain">待分诊</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="90">
            <template #default="{ row }">
              <el-tag size="small" :type="row.status === 'WAITING' ? 'warning' : 'primary'" effect="light">
                {{ row.status === 'WAITING' ? '候诊' : '就诊中' }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </section>

      <section class="panel">
        <div class="panel-title">分诊记录</div>
        <div v-if="!current" class="empty">
          <el-icon style="font-size: 34px; color: #c3d2df"><FirstAidKit /></el-icon>
          <p>从左侧队列选择患者开始分诊</p>
        </div>
        <template v-else>
          <div class="patient-strip">
            <div class="ps-avatar">{{ current.patientName?.slice(0, 1) }}</div>
            <div>
              <strong>{{ current.patientName }}</strong>
              <span>{{ current.gender === 'M' ? '男' : '女' }} · {{ current.age ?? '-' }} 岁 · {{ current.deptName }} · {{ current.queueNo }} 号</span>
            </div>
          </div>

          <el-form :model="form" label-width="76px">
            <el-form-item label="分诊级别">
              <div class="level-picker">
                <button v-for="lv in levels" :key="lv.value" type="button" :class="['level-item', { active: form.level === lv.value }]" :style="{ '--lv': lv.color }" @click="form.level = lv.value">
                  <strong>{{ lv.value }}</strong>
                  <span>{{ lv.label }}</span>
                </button>
              </div>
            </el-form-item>
            <el-form-item label="主诉">
              <el-input v-model="form.chiefComplaint" type="textarea" :rows="2" maxlength="255" show-word-limit :placeholder="current.chiefComplaint || '患者主要症状'" />
            </el-form-item>
            <div class="vital-grid">
              <el-form-item label="体温 ℃">
                <el-input-number v-model="form.temperature" :min="30" :max="45" :precision="1" :step="0.1" controls-position="right" style="width: 100%" />
              </el-form-item>
              <el-form-item label="脉搏">
                <el-input-number v-model="form.pulse" :min="0" :max="300" controls-position="right" style="width: 100%" />
              </el-form-item>
              <el-form-item label="呼吸">
                <el-input-number v-model="form.breathing" :min="0" :max="100" controls-position="right" style="width: 100%" />
              </el-form-item>
              <el-form-item label="血压">
                <el-input v-model="form.bloodPressure" placeholder="如 120/80" />
              </el-form-item>
            </div>
          </el-form>

          <div class="form-actions">
            <el-button @click="current = null">取消</el-button>
            <el-button type="primary" :loading="saving" @click="submit">保存分诊</el-button>
          </div>
        </template>
      </section>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { FirstAidKit, Refresh } from '@element-plus/icons-vue'
import { http } from '@/api/http'

const loading = ref(false)
const saving = ref(false)
const queue = ref([])
const current = ref(null)
const form = reactive({ level: '3', chiefComplaint: '', temperature: null, pulse: null, breathing: null, bloodPressure: '' })

const levels = [
  { value: '1', label: '危急', desc: '立即抢救', color: '#c0392b' },
  { value: '2', label: '紧急', desc: '10 分钟内处置', color: '#d97706' },
  { value: '3', label: '亚急', desc: '按序优先就诊', color: '#2f6fb5' },
  { value: '4', label: '非急', desc: '普通候诊', color: '#2d7a46' }
]

function countLevel(v) {
  return queue.value.filter((r) => String(r.triageLevel) === v).length
}

async function load() {
  loading.value = true
  try {
    queue.value = await http.get('/triage/queue')
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    loading.value = false
  }
}

function selectRow(row) {
  if (!row) return
  current.value = row
  form.level = String(row.triageLevel || '3')
  form.chiefComplaint = row.chiefComplaint || ''
  form.temperature = null
  form.pulse = null
  form.breathing = null
  form.bloodPressure = ''
}

async function submit() {
  if (!current.value) return
  saving.value = true
  try {
    await http.post(`/triage/${current.value.id}`, {
      level: form.level,
      chiefComplaint: form.chiefComplaint || current.value.chiefComplaint,
      temperature: form.temperature,
      pulse: form.pulse,
      breathing: form.breathing,
      bloodPressure: form.bloodPressure
    })
    ElMessage.success('分诊记录已保存')
    current.value = null
    load()
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.tri { font-size: 11px; padding: 2px 7px; border-radius: 9px; font-weight: 600; }
.tri-1 { background: #fdecea; color: #c0392b; }
.tri-2 { background: #fdf1e3; color: #b45309; }
.tri-3 { background: #eaf4ff; color: #2f6fb5; }
.tri-4 { background: #eef8f1; color: #2d7a46; }

.patient-strip { display: flex; align-items: center; gap: 12px; background: #f5f9fc; border: 1px solid #e2edf6; border-radius: 10px; padding: 12px; margin-bottom: 18px; }
.ps-avatar { width: 42px; height: 42px; border-radius: 50%; background: linear-gradient(135deg, #2f7de1, #169c93); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 18px; }
.patient-strip > div:last-child { display: flex; flex-direction: column; gap: 3px; }
.patient-strip strong { font-size: 15px; }
.patient-strip span { font-size: 11.5px; color: var(--muted); }

.level-picker { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; width: 100%; }
.level-item { border: 1px solid #e2eaf2; border-radius: 9px; background: #fff; padding: 8px 4px; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 2px; transition: all .15s; }
.level-item strong { font-size: 18px; color: #9aa9b8; line-height: 1; }
.level-item span { font-size: 10.5px; color: #7f8fa0; }
.level-item.active { border-color: var(--lv); background: color-mix(in srgb, var(--lv) 8%, #fff); box-shadow: 0 3px 10px rgba(0,0,0,.05); }
.level-item.active strong, .level-item.active span { color: var(--lv); }

.vital-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 12px; }
.form-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 8px; }
</style>
