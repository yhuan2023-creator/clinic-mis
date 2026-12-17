<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">系统管理</h1>
        <p class="page-sub">用户与角色、药品与检验目录、运行参数、审计日志</p>
      </div>
    </div>

    <el-tabs v-model="tab" class="admin-tabs" @tab-change="onTab">
      <el-tab-pane v-if="can('admin:user')" label="用户管理" name="users">
        <section class="panel">
          <div class="toolbar">
            <el-input v-model="userQuery.keyword" placeholder="用户名 / 姓名" clearable style="width: 240px" @keyup.enter="loadUsers" @clear="loadUsers" />
            <el-button @click="loadUsers">查询</el-button>
            <div class="spacer"></div>
            <el-button type="primary" :icon="Plus" @click="openUser()">新增用户</el-button>
          </div>

          <el-table :data="users" v-loading="loadingUsers" stripe empty-text="暂无用户">
            <el-table-column label="用户" min-width="150">
              <template #default="{ row }">
                <div class="user-cell">
                  <div class="avatar">{{ (row.realName || row.username)?.slice(0, 1) }}</div>
                  <div><strong>{{ row.realName }}</strong><span>{{ row.username }}</span></div>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="phone" label="手机" width="130" />
            <el-table-column prop="deptName" label="科室" width="120">
              <template #default="{ row }">{{ row.deptName || '-' }}</template>
            </el-table-column>
            <el-table-column label="角色" min-width="140">
              <template #default="{ row }">
                <el-tag v-for="r in (row.roleNames || '').split(',')" :key="r" size="small" effect="plain" style="margin-right: 4px">{{ r }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="90">
              <template #default="{ row }">
                <el-tag size="small" :type="row.status === 1 ? 'success' : 'info'" effect="light">{{ row.status === 1 ? '启用' : '停用' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="最近登录" width="150">
              <template #default="{ row }">{{ formatTime(row.lastLoginAt) }}</template>
            </el-table-column>
            <el-table-column label="操作" width="230" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="openUser(row)">编辑</el-button>
                <el-button link type="warning" @click="openPassword(row)">重置密码</el-button>
                <el-button link :type="row.status === 1 ? 'danger' : 'success'" @click="toggleUser(row)">{{ row.status === 1 ? '停用' : '启用' }}</el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pager">
            <el-pagination v-model:current-page="userQuery.page" v-model:page-size="userQuery.size" :total="userTotal" layout="total, prev, pager, next" @current-change="loadUsers" />
          </div>
        </section>
      </el-tab-pane>

      <el-tab-pane v-if="can('admin:drug')" label="药品目录" name="drugs">
        <section class="panel">
          <div class="toolbar">
            <el-input v-model="drugQuery.keyword" placeholder="药品编码 / 名称" clearable style="width: 240px" @keyup.enter="loadDrugs" @clear="loadDrugs" />
            <el-button @click="loadDrugs">查询</el-button>
            <div class="spacer"></div>
            <el-button type="primary" :icon="Plus" @click="openDrug()">新增药品</el-button>
          </div>

          <el-table :data="drugs" v-loading="loadingDrugs" stripe empty-text="暂无药品">
            <el-table-column prop="code" label="编码" width="110" />
            <el-table-column prop="name" label="药品名称" min-width="150" />
            <el-table-column prop="spec" label="规格" width="130" />
            <el-table-column prop="unit" label="单位" width="70" />
            <el-table-column label="单价" width="100" align="right">
              <template #default="{ row }">¥{{ money(row.price) }}</template>
            </el-table-column>
            <el-table-column label="医保分类" width="95" align="center">
              <template #default="{ row }"><el-tag size="small" effect="plain">{{ row.category }}</el-tag></template>
            </el-table-column>
            <el-table-column prop="stockQty" label="库存" width="80" align="right" />
            <el-table-column label="状态" width="85">
              <template #default="{ row }"><el-tag size="small" :type="row.status === 1 ? 'success' : 'info'" effect="plain">{{ row.status === 1 ? '启用' : '停用' }}</el-tag></template>
            </el-table-column>
            <el-table-column label="操作" width="90" fixed="right">
              <template #default="{ row }"><el-button link type="primary" @click="openDrug(row)">编辑</el-button></template>
            </el-table-column>
          </el-table>

          <div class="pager">
            <el-pagination v-model:current-page="drugQuery.page" v-model:page-size="drugQuery.size" :total="drugTotal" layout="total, prev, pager, next" @current-change="loadDrugs" />
          </div>
        </section>
      </el-tab-pane>

      <el-tab-pane v-if="can('admin:labitem')" label="检验项目" name="labItems">
        <section class="panel">
          <div class="toolbar">
            <el-input v-model="labQuery.keyword" placeholder="项目编码 / 名称" clearable style="width: 240px" @keyup.enter="loadLabItems" @clear="loadLabItems" />
            <el-button @click="loadLabItems">查询</el-button>
            <div class="spacer"></div>
            <el-button type="primary" :icon="Plus" @click="openLabItem()">新增项目</el-button>
          </div>

          <el-table :data="labItems" v-loading="loadingLabs" stripe empty-text="暂无检验项目">
            <el-table-column prop="code" label="编码" width="110" />
            <el-table-column prop="name" label="项目名称" min-width="170" />
            <el-table-column prop="unit" label="单位" width="90" />
            <el-table-column prop="refRange" label="参考范围" width="150" />
            <el-table-column label="价格" width="100" align="right">
              <template #default="{ row }">¥{{ money(row.price) }}</template>
            </el-table-column>
            <el-table-column label="状态" width="85">
              <template #default="{ row }"><el-tag size="small" :type="row.status === 1 ? 'success' : 'info'" effect="plain">{{ row.status === 1 ? '启用' : '停用' }}</el-tag></template>
            </el-table-column>
            <el-table-column label="操作" width="90" fixed="right">
              <template #default="{ row }"><el-button link type="primary" @click="openLabItem(row)">编辑</el-button></template>
            </el-table-column>
          </el-table>

          <div class="pager">
            <el-pagination v-model:current-page="labQuery.page" v-model:page-size="labQuery.size" :total="labTotal" layout="total, prev, pager, next" @current-change="loadLabItems" />
          </div>
        </section>
      </el-tab-pane>

      <el-tab-pane v-if="can('admin:config')" label="运行参数" name="configs">
        <section class="panel">
          <div class="panel-title">系统参数 <span class="muted small">修改后立即生效，请谨慎操作</span></div>
          <el-table :data="configs" v-loading="loadingConfigs" stripe empty-text="暂无参数">
            <el-table-column prop="configKey" label="参数键" width="240" />
            <el-table-column prop="configValue" label="参数值" min-width="180" />
            <el-table-column prop="remark" label="说明" min-width="220" show-overflow-tooltip />
            <el-table-column label="操作" width="90" fixed="right">
              <template #default="{ row }"><el-button link type="primary" @click="openConfig(row)">修改</el-button></template>
            </el-table-column>
          </el-table>
        </section>
      </el-tab-pane>

      <el-tab-pane v-if="can('admin:audit')" label="审计日志" name="audit">
        <section class="panel">
          <div class="toolbar">
            <el-input v-model="auditQuery.action" placeholder="操作类型，如 REFUND" clearable style="width: 210px" @keyup.enter="loadAudit" @clear="loadAudit" />
            <el-input v-model="auditQuery.username" placeholder="操作人" clearable style="width: 150px" @keyup.enter="loadAudit" @clear="loadAudit" />
            <el-button @click="loadAudit">查询</el-button>
            <div class="spacer"></div>
            <span class="muted small">日志只追加、不可修改，保留不少于 6 个月</span>
          </div>

          <el-table :data="audits" v-loading="loadingAudit" stripe empty-text="暂无审计日志">
            <el-table-column type="expand">
              <template #default="{ row }">
                <pre class="audit-detail">{{ pretty(row.detail) }}</pre>
              </template>
            </el-table-column>
            <el-table-column label="时间" width="150">
              <template #default="{ row }">{{ formatTime(row.createdAt) }}</template>
            </el-table-column>
            <el-table-column prop="username" label="操作人" width="100" />
            <el-table-column prop="action" label="操作" width="180">
              <template #default="{ row }"><el-tag size="small" effect="plain">{{ row.action }}</el-tag></template>
            </el-table-column>
            <el-table-column prop="module" label="模块" width="100" />
            <el-table-column prop="bizType" label="业务类型" width="110" />
            <el-table-column prop="bizId" label="业务ID" width="90" />
            <el-table-column prop="ip" label="IP" width="130" />
          </el-table>

          <div class="pager">
            <el-pagination v-model:current-page="auditQuery.page" v-model:page-size="auditQuery.size" :total="auditTotal" layout="total, prev, pager, next" @current-change="loadAudit" />
          </div>
        </section>
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="userDialog" :title="userForm.id ? '编辑用户' : '新增用户'" width="520px" :close-on-click-modal="false">
      <el-form ref="userFormRef" :model="userForm" label-width="90px">
        <el-form-item label="用户名" required>
          <el-input v-model="userForm.username" :disabled="!!userForm.id" maxlength="32" placeholder="登录账号" />
        </el-form-item>
        <el-form-item v-if="!userForm.id" label="初始密码" required>
          <el-input v-model="userForm.password" type="password" show-password maxlength="64" placeholder="至少 6 位" />
        </el-form-item>
        <el-form-item label="姓名" required>
          <el-input v-model="userForm.realName" maxlength="32" />
        </el-form-item>
        <el-form-item label="手机">
          <el-input v-model="userForm.phone" maxlength="20" />
        </el-form-item>
        <el-form-item label="科室">
          <el-select v-model="userForm.deptId" clearable placeholder="选择科室" style="width: 100%">
            <el-option v-for="d in departments" :key="d.id" :label="d.name" :value="d.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="角色" required>
          <el-select v-model="userForm.roleCode" placeholder="选择角色" style="width: 100%">
            <el-option v-for="r in roles" :key="r.code" :label="r.name" :value="r.code" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="userForm.status" :active-value="1" :inactive-value="0" active-text="启用" inactive-text="停用" />
        </el-form-item>
        <el-form-item v-if="userForm.id" label="新密码">
          <el-input v-model="userForm.password" type="password" show-password maxlength="64" placeholder="不修改请留空" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="userDialog = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="saveUser">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="passwordDialog" title="重置密码" width="420px">
      <p class="muted" style="margin-top: 0">为用户 <strong>{{ pwdUser?.realName }}</strong> 设置新密码：</p>
      <el-input v-model="newPassword" type="password" show-password maxlength="64" placeholder="至少 6 位" />
      <template #footer>
        <el-button @click="passwordDialog = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="savePassword">确认重置</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="drugDialog" :title="drugForm.id ? '编辑药品' : '新增药品'" width="520px">
      <el-form :model="drugForm" label-width="90px">
        <el-form-item label="药品编码" required><el-input v-model="drugForm.code" :disabled="!!drugForm.id" /></el-form-item>
        <el-form-item label="药品名称" required><el-input v-model="drugForm.name" /></el-form-item>
        <el-form-item label="规格"><el-input v-model="drugForm.spec" placeholder="如 0.25g×24片" /></el-form-item>
        <el-form-item label="单位"><el-input v-model="drugForm.unit" placeholder="盒 / 瓶 / 支" /></el-form-item>
        <el-form-item label="单价" required><el-input-number v-model="drugForm.price" :min="0" :precision="2" :step="0.1" style="width: 100%" /></el-form-item>
        <el-form-item label="医保分类">
          <el-radio-group v-model="drugForm.category">
            <el-radio value="甲">甲类</el-radio>
            <el-radio value="乙">乙类</el-radio>
            <el-radio value="丙">丙类</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="状态"><el-switch v-model="drugForm.status" :active-value="1" :inactive-value="0" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="drugDialog = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="saveDrug">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="labDialog" :title="labForm.id ? '编辑检验项目' : '新增检验项目'" width="520px">
      <el-form :model="labForm" label-width="90px">
        <el-form-item label="项目编码" required><el-input v-model="labForm.code" :disabled="!!labForm.id" /></el-form-item>
        <el-form-item label="项目名称" required><el-input v-model="labForm.name" /></el-form-item>
        <el-form-item label="价格" required><el-input-number v-model="labForm.price" :min="0" :precision="2" :step="1" style="width: 100%" /></el-form-item>
        <el-form-item label="单位"><el-input v-model="labForm.unit" placeholder="如 mmol/L" /></el-form-item>
        <el-form-item label="参考范围"><el-input v-model="labForm.refRange" placeholder="如 3.9-6.1" /></el-form-item>
        <el-form-item label="状态"><el-switch v-model="labForm.status" :active-value="1" :inactive-value="0" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="labDialog = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="saveLabItem">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="configDialog" title="修改系统参数" width="500px">
      <el-form label-width="90px">
        <el-form-item label="参数键"><el-input :model-value="configForm.configKey" disabled /></el-form-item>
        <el-form-item label="参数值"><el-input v-model="configForm.configValue" type="textarea" :rows="2" /></el-form-item>
        <el-form-item label="说明"><el-input v-model="configForm.remark" type="textarea" :rows="2" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="configDialog = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="saveConfig">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { http } from '@/api/http'
import { auth } from '@/auth'

const tab = ref('users')
const saving = ref(false)
const departments = ref([])
const roles = ref([])

const users = ref([])
const userTotal = ref(0)
const loadingUsers = ref(false)
const userQuery = reactive({ page: 1, size: 10, keyword: '' })
const userDialog = ref(false)
const userForm = reactive({ id: null, username: '', password: '', realName: '', phone: '', deptId: null, roleCode: '', status: 1 })

const passwordDialog = ref(false)
const pwdUser = ref(null)
const newPassword = ref('')

const drugs = ref([])
const drugTotal = ref(0)
const loadingDrugs = ref(false)
const drugQuery = reactive({ page: 1, size: 10, keyword: '' })
const drugDialog = ref(false)
const drugForm = reactive({ id: null, code: '', name: '', spec: '', unit: '', price: 0, category: '甲', status: 1 })

const labItems = ref([])
const labTotal = ref(0)
const loadingLabs = ref(false)
const labQuery = reactive({ page: 1, size: 10, keyword: '' })
const labDialog = ref(false)
const labForm = reactive({ id: null, code: '', name: '', price: 0, unit: '', refRange: '', status: 1 })

const configs = ref([])
const loadingConfigs = ref(false)
const configDialog = ref(false)
const configForm = reactive({ configKey: '', configValue: '', remark: '' })

const audits = ref([])
const auditTotal = ref(0)
const loadingAudit = ref(false)
const auditQuery = reactive({ page: 1, size: 15, action: '', username: '' })

function can(p) { return auth.user?.permissions?.includes(p) }
function money(v) { return Number(v || 0).toFixed(2) }
function formatTime(v) { return v ? String(v).replace('T', ' ').slice(0, 16) : '-' }
function pretty(v) {
  if (!v) return '（无详情）'
  try { return JSON.stringify(JSON.parse(v), null, 2) } catch { return v }
}

async function loadUsers() {
  loadingUsers.value = true
  try {
    const data = await http.get('/admin/users', { ...userQuery })
    users.value = data.records || []
    userTotal.value = data.total || 0
  } catch (e) { ElMessage.error(e.message) } finally { loadingUsers.value = false }
}

function openUser(row) {
  Object.assign(userForm, row
    ? { id: row.id, username: row.username, password: '', realName: row.realName, phone: row.phone, deptId: row.deptId, roleCode: (row.roleCodes || '').split(',')[0], status: row.status }
    : { id: null, username: '', password: '', realName: '', phone: '', deptId: null, roleCode: '', status: 1 })
  userDialog.value = true
}

async function saveUser() {
  if (!userForm.realName.trim() || !userForm.roleCode) { ElMessage.warning('请填写姓名并选择角色'); return }
  if (!userForm.id && (!userForm.username.trim() || userForm.password.length < 6)) { ElMessage.warning('用户名必填，密码至少 6 位'); return }
  saving.value = true
  try {
    if (userForm.id) {
      await http.put(`/admin/users/${userForm.id}`, {
        realName: userForm.realName, phone: userForm.phone || undefined, deptId: userForm.deptId,
        roleCode: userForm.roleCode, status: userForm.status, password: userForm.password || undefined
      })
      ElMessage.success('用户已更新')
    } else {
      await http.post('/admin/users', {
        username: userForm.username, password: userForm.password, realName: userForm.realName,
        phone: userForm.phone || undefined, deptId: userForm.deptId, roleCode: userForm.roleCode, status: userForm.status
      })
      ElMessage.success('用户已创建')
    }
    userDialog.value = false
    loadUsers()
  } catch (e) { ElMessage.error(e.message) } finally { saving.value = false }
}

function openPassword(row) { pwdUser.value = row; newPassword.value = ''; passwordDialog.value = true }

async function savePassword() {
  if (newPassword.value.length < 6) { ElMessage.warning('密码至少 6 位'); return }
  saving.value = true
  try {
    await http.post(`/admin/users/${pwdUser.value.id}/reset-password`, { password: newPassword.value })
    ElMessage.success('密码已重置')
    passwordDialog.value = false
  } catch (e) { ElMessage.error(e.message) } finally { saving.value = false }
}

async function toggleUser(row) {
  try {
    await ElMessageBox.confirm(`确认${row.status === 1 ? '停用' : '启用'}用户 ${row.realName}？`, '提示', { type: 'warning' })
    await http.post(`/admin/users/${row.id}/toggle`)
    ElMessage.success('状态已更新')
    loadUsers()
  } catch (e) { if (e !== 'cancel' && e !== 'close') ElMessage.error(e.message) }
}

async function loadDrugs() {
  loadingDrugs.value = true
  try {
    const data = await http.get('/admin/drugs', { ...drugQuery })
    drugs.value = data.records || []
    drugTotal.value = data.total || 0
  } catch (e) { ElMessage.error(e.message) } finally { loadingDrugs.value = false }
}

function openDrug(row) {
  Object.assign(drugForm, row
    ? { id: row.id, code: row.code, name: row.name, spec: row.spec, unit: row.unit, price: Number(row.price), category: row.category, status: row.status }
    : { id: null, code: '', name: '', spec: '', unit: '', price: 0, category: '甲', status: 1 })
  drugDialog.value = true
}

async function saveDrug() {
  if (!drugForm.code.trim() || !drugForm.name.trim()) { ElMessage.warning('编码和名称必填'); return }
  saving.value = true
  try {
    const payload = { ...drugForm }
    if (drugForm.id) await http.put(`/admin/drugs/${drugForm.id}`, payload)
    else await http.post('/admin/drugs', payload)
    ElMessage.success('药品已保存')
    drugDialog.value = false
    loadDrugs()
  } catch (e) { ElMessage.error(e.message) } finally { saving.value = false }
}

async function loadLabItems() {
  loadingLabs.value = true
  try {
    const data = await http.get('/admin/lab-items', { ...labQuery })
    labItems.value = data.records || []
    labTotal.value = data.total || 0
  } catch (e) { ElMessage.error(e.message) } finally { loadingLabs.value = false }
}

function openLabItem(row) {
  Object.assign(labForm, row
    ? { id: row.id, code: row.code, name: row.name, price: Number(row.price), unit: row.unit, refRange: row.refRange, status: row.status }
    : { id: null, code: '', name: '', price: 0, unit: '', refRange: '', status: 1 })
  labDialog.value = true
}

async function saveLabItem() {
  if (!labForm.code.trim() || !labForm.name.trim()) { ElMessage.warning('编码和名称必填'); return }
  saving.value = true
  try {
    if (labForm.id) await http.put(`/admin/lab-items/${labForm.id}`, { ...labForm })
    else await http.post('/admin/lab-items', { ...labForm })
    ElMessage.success('检验项目已保存')
    labDialog.value = false
    loadLabItems()
  } catch (e) { ElMessage.error(e.message) } finally { saving.value = false }
}

async function loadConfigs() {
  loadingConfigs.value = true
  try { configs.value = await http.get('/admin/configs') } catch (e) { ElMessage.error(e.message) } finally { loadingConfigs.value = false }
}

function openConfig(row) { Object.assign(configForm, row); configDialog.value = true }

async function saveConfig() {
  saving.value = true
  try {
    await http.put(`/admin/configs/${encodeURIComponent(configForm.configKey)}`, { value: configForm.configValue, remark: configForm.remark })
    ElMessage.success('参数已更新')
    configDialog.value = false
    loadConfigs()
  } catch (e) { ElMessage.error(e.message) } finally { saving.value = false }
}

async function loadAudit() {
  loadingAudit.value = true
  try {
    const data = await http.get('/admin/audit', { ...auditQuery })
    audits.value = data.records || []
    auditTotal.value = data.total || 0
  } catch (e) { ElMessage.error(e.message) } finally { loadingAudit.value = false }
}

function onTab(name) {
  if (name === 'users' && !users.value.length) loadUsers()
  if (name === 'drugs' && !drugs.value.length) loadDrugs()
  if (name === 'labItems' && !labItems.value.length) loadLabItems()
  if (name === 'configs' && !configs.value.length) loadConfigs()
  if (name === 'audit' && !audits.value.length) loadAudit()
}

onMounted(async () => {
  if (can('admin:user')) {
    try {
      departments.value = await http.get('/options/departments')
      roles.value = await http.get('/admin/roles')
      loadUsers()
    } catch (e) { ElMessage.error(e.message) }
  } else if (can('admin:drug')) {
    loadDrugs()
  } else {
    const first = ['audit', 'configs', 'labItems', 'drugs'].find(p => can(`admin:${p === 'labItems' ? 'labitem' : p}`))
    if (first) { tab.value = first; onTab(first) }
  }
})
</script>

<style scoped>
.admin-tabs :deep(.el-tabs__item) { font-weight: 600; }
.pager { display: flex; justify-content: flex-end; margin-top: 16px; }
.user-cell { display: flex; align-items: center; gap: 10px; }
.user-cell .avatar { width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, #2f7de1, #169c93); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; }
.user-cell > div:last-child { display: flex; flex-direction: column; gap: 2px; }
.user-cell strong { font-size: 12px; }
.user-cell span { font-size: 10px; color: var(--muted); }
.audit-detail { margin: 0; padding: 12px 16px; background: #f7fafc; border-radius: 8px; font-size: 11px; color: #4d6478; white-space: pre-wrap; word-break: break-all; max-height: 260px; overflow: auto; }
</style>
