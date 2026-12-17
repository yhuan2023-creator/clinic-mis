import { l as onMounted, L as openBlock, M as createElementBlock, P as createBaseVNode, a0 as createVNode, W as withCtx, k as ref, ak as resolveComponent, p as reactive, al as resolveDirective, O as createBlock, ar as withKeys, _ as createTextVNode, u as unref, X as withDirectives, $ as toDisplayString, F as Fragment, ad as renderList, Z as createCommentVNode } from './vendor-Cx_Di7v0.js';
import { p as plus_default, a as ElMessage, b as ElMessageBox } from './element-BlNxAkiw.js';
import { h as http } from './http-CvOapnSF.js';
import { _ as _export_sfc, a as auth } from './index-BdzFTMWP.js';

const _hoisted_1 = { class: "page" };
const _hoisted_2 = { class: "panel" };
const _hoisted_3 = { class: "toolbar" };
const _hoisted_4 = { class: "user-cell" };
const _hoisted_5 = { class: "avatar" };
const _hoisted_6 = { class: "pager" };
const _hoisted_7 = { class: "panel" };
const _hoisted_8 = { class: "toolbar" };
const _hoisted_9 = { class: "pager" };
const _hoisted_10 = { class: "panel" };
const _hoisted_11 = { class: "toolbar" };
const _hoisted_12 = { class: "pager" };
const _hoisted_13 = { class: "panel" };
const _hoisted_14 = { class: "panel" };
const _hoisted_15 = { class: "toolbar" };
const _hoisted_16 = { class: "audit-detail" };
const _hoisted_17 = { class: "pager" };
const _hoisted_18 = {
  class: "muted",
  style: {"margin-top":"0"}
};


const _sfc_main = {
  __name: 'AdminView',
  setup(__props) {

const tab = ref('users');
const saving = ref(false);
const departments = ref([]);
const roles = ref([]);

const users = ref([]);
const userTotal = ref(0);
const loadingUsers = ref(false);
const userQuery = reactive({ page: 1, size: 10, keyword: '' });
const userDialog = ref(false);
const userForm = reactive({ id: null, username: '', password: '', realName: '', phone: '', deptId: null, roleCode: '', status: 1 });

const passwordDialog = ref(false);
const pwdUser = ref(null);
const newPassword = ref('');

const drugs = ref([]);
const drugTotal = ref(0);
const loadingDrugs = ref(false);
const drugQuery = reactive({ page: 1, size: 10, keyword: '' });
const drugDialog = ref(false);
const drugForm = reactive({ id: null, code: '', name: '', spec: '', unit: '', price: 0, category: '甲', status: 1 });

const labItems = ref([]);
const labTotal = ref(0);
const loadingLabs = ref(false);
const labQuery = reactive({ page: 1, size: 10, keyword: '' });
const labDialog = ref(false);
const labForm = reactive({ id: null, code: '', name: '', price: 0, unit: '', refRange: '', status: 1 });

const configs = ref([]);
const loadingConfigs = ref(false);
const configDialog = ref(false);
const configForm = reactive({ configKey: '', configValue: '', remark: '' });

const audits = ref([]);
const auditTotal = ref(0);
const loadingAudit = ref(false);
const auditQuery = reactive({ page: 1, size: 15, action: '', username: '' });

function can(p) { return auth.user?.permissions?.includes(p) }
function money(v) { return Number(v || 0).toFixed(2) }
function formatTime(v) { return v ? String(v).replace('T', ' ').slice(0, 16) : '-' }
function pretty(v) {
  if (!v) return '（无详情）'
  try { return JSON.stringify(JSON.parse(v), null, 2) } catch { return v }
}

async function loadUsers() {
  loadingUsers.value = true;
  try {
    const data = await http.get('/admin/users', { ...userQuery });
    users.value = data.records || [];
    userTotal.value = data.total || 0;
  } catch (e) { ElMessage.error(e.message); } finally { loadingUsers.value = false; }
}

function openUser(row) {
  Object.assign(userForm, row
    ? { id: row.id, username: row.username, password: '', realName: row.realName, phone: row.phone, deptId: row.deptId, roleCode: (row.roleCodes || '').split(',')[0], status: row.status }
    : { id: null, username: '', password: '', realName: '', phone: '', deptId: null, roleCode: '', status: 1 });
  userDialog.value = true;
}

async function saveUser() {
  if (!userForm.realName.trim() || !userForm.roleCode) { ElMessage.warning('请填写姓名并选择角色'); return }
  if (!userForm.id && (!userForm.username.trim() || userForm.password.length < 6)) { ElMessage.warning('用户名必填，密码至少 6 位'); return }
  saving.value = true;
  try {
    if (userForm.id) {
      await http.put(`/admin/users/${userForm.id}`, {
        realName: userForm.realName, phone: userForm.phone || undefined, deptId: userForm.deptId,
        roleCode: userForm.roleCode, status: userForm.status, password: userForm.password || undefined
      });
      ElMessage.success('用户已更新');
    } else {
      await http.post('/admin/users', {
        username: userForm.username, password: userForm.password, realName: userForm.realName,
        phone: userForm.phone || undefined, deptId: userForm.deptId, roleCode: userForm.roleCode, status: userForm.status
      });
      ElMessage.success('用户已创建');
    }
    userDialog.value = false;
    loadUsers();
  } catch (e) { ElMessage.error(e.message); } finally { saving.value = false; }
}

function openPassword(row) { pwdUser.value = row; newPassword.value = ''; passwordDialog.value = true; }

async function savePassword() {
  if (newPassword.value.length < 6) { ElMessage.warning('密码至少 6 位'); return }
  saving.value = true;
  try {
    await http.post(`/admin/users/${pwdUser.value.id}/reset-password`, { password: newPassword.value });
    ElMessage.success('密码已重置');
    passwordDialog.value = false;
  } catch (e) { ElMessage.error(e.message); } finally { saving.value = false; }
}

async function toggleUser(row) {
  try {
    await ElMessageBox.confirm(`确认${row.status === 1 ? '停用' : '启用'}用户 ${row.realName}？`, '提示', { type: 'warning' });
    await http.post(`/admin/users/${row.id}/toggle`);
    ElMessage.success('状态已更新');
    loadUsers();
  } catch (e) { if (e !== 'cancel' && e !== 'close') ElMessage.error(e.message); }
}

async function loadDrugs() {
  loadingDrugs.value = true;
  try {
    const data = await http.get('/admin/drugs', { ...drugQuery });
    drugs.value = data.records || [];
    drugTotal.value = data.total || 0;
  } catch (e) { ElMessage.error(e.message); } finally { loadingDrugs.value = false; }
}

function openDrug(row) {
  Object.assign(drugForm, row
    ? { id: row.id, code: row.code, name: row.name, spec: row.spec, unit: row.unit, price: Number(row.price), category: row.category, status: row.status }
    : { id: null, code: '', name: '', spec: '', unit: '', price: 0, category: '甲', status: 1 });
  drugDialog.value = true;
}

async function saveDrug() {
  if (!drugForm.code.trim() || !drugForm.name.trim()) { ElMessage.warning('编码和名称必填'); return }
  saving.value = true;
  try {
    const payload = { ...drugForm };
    if (drugForm.id) await http.put(`/admin/drugs/${drugForm.id}`, payload);
    else await http.post('/admin/drugs', payload);
    ElMessage.success('药品已保存');
    drugDialog.value = false;
    loadDrugs();
  } catch (e) { ElMessage.error(e.message); } finally { saving.value = false; }
}

async function loadLabItems() {
  loadingLabs.value = true;
  try {
    const data = await http.get('/admin/lab-items', { ...labQuery });
    labItems.value = data.records || [];
    labTotal.value = data.total || 0;
  } catch (e) { ElMessage.error(e.message); } finally { loadingLabs.value = false; }
}

function openLabItem(row) {
  Object.assign(labForm, row
    ? { id: row.id, code: row.code, name: row.name, price: Number(row.price), unit: row.unit, refRange: row.refRange, status: row.status }
    : { id: null, code: '', name: '', price: 0, unit: '', refRange: '', status: 1 });
  labDialog.value = true;
}

async function saveLabItem() {
  if (!labForm.code.trim() || !labForm.name.trim()) { ElMessage.warning('编码和名称必填'); return }
  saving.value = true;
  try {
    if (labForm.id) await http.put(`/admin/lab-items/${labForm.id}`, { ...labForm });
    else await http.post('/admin/lab-items', { ...labForm });
    ElMessage.success('检验项目已保存');
    labDialog.value = false;
    loadLabItems();
  } catch (e) { ElMessage.error(e.message); } finally { saving.value = false; }
}

async function loadConfigs() {
  loadingConfigs.value = true;
  try { configs.value = await http.get('/admin/configs'); } catch (e) { ElMessage.error(e.message); } finally { loadingConfigs.value = false; }
}

function openConfig(row) { Object.assign(configForm, row); configDialog.value = true; }

async function saveConfig() {
  saving.value = true;
  try {
    await http.put(`/admin/configs/${encodeURIComponent(configForm.configKey)}`, { value: configForm.configValue, remark: configForm.remark });
    ElMessage.success('参数已更新');
    configDialog.value = false;
    loadConfigs();
  } catch (e) { ElMessage.error(e.message); } finally { saving.value = false; }
}

async function loadAudit() {
  loadingAudit.value = true;
  try {
    const data = await http.get('/admin/audit', { ...auditQuery });
    audits.value = data.records || [];
    auditTotal.value = data.total || 0;
  } catch (e) { ElMessage.error(e.message); } finally { loadingAudit.value = false; }
}

function onTab(name) {
  if (name === 'users' && !users.value.length) loadUsers();
  if (name === 'drugs' && !drugs.value.length) loadDrugs();
  if (name === 'labItems' && !labItems.value.length) loadLabItems();
  if (name === 'configs' && !configs.value.length) loadConfigs();
  if (name === 'audit' && !audits.value.length) loadAudit();
}

onMounted(async () => {
  if (can('admin:user')) {
    try {
      departments.value = await http.get('/options/departments');
      roles.value = await http.get('/admin/roles');
      loadUsers();
    } catch (e) { ElMessage.error(e.message); }
  } else if (can('admin:drug')) {
    loadDrugs();
  } else {
    const first = ['audit', 'configs', 'labItems', 'drugs'].find(p => can(`admin:${p === 'labItems' ? 'labitem' : p}`));
    if (first) { tab.value = first; onTab(first); }
  }
});

return (_ctx, _cache) => {
  const _component_el_input = resolveComponent("el-input");
  const _component_el_button = resolveComponent("el-button");
  const _component_el_table_column = resolveComponent("el-table-column");
  const _component_el_tag = resolveComponent("el-tag");
  const _component_el_table = resolveComponent("el-table");
  const _component_el_pagination = resolveComponent("el-pagination");
  const _component_el_tab_pane = resolveComponent("el-tab-pane");
  const _component_el_tabs = resolveComponent("el-tabs");
  const _component_el_form_item = resolveComponent("el-form-item");
  const _component_el_option = resolveComponent("el-option");
  const _component_el_select = resolveComponent("el-select");
  const _component_el_switch = resolveComponent("el-switch");
  const _component_el_form = resolveComponent("el-form");
  const _component_el_dialog = resolveComponent("el-dialog");
  const _component_el_input_number = resolveComponent("el-input-number");
  const _component_el_radio = resolveComponent("el-radio");
  const _component_el_radio_group = resolveComponent("el-radio-group");
  const _directive_loading = resolveDirective("loading");

  return (openBlock(), createElementBlock("div", _hoisted_1, [
    _cache[84] || (_cache[84] = createBaseVNode("div", { class: "page-head" }, [
      createBaseVNode("div", null, [
        createBaseVNode("h1", { class: "page-title" }, "系统管理"),
        createBaseVNode("p", { class: "page-sub" }, "用户与角色、药品与检验目录、运行参数、审计日志")
      ])
    ], -1 /* CACHED */)),
    createVNode(_component_el_tabs, {
      modelValue: tab.value,
      "onUpdate:modelValue": _cache[16] || (_cache[16] = $event => ((tab).value = $event)),
      class: "admin-tabs",
      onTabChange: onTab
    }, {
      default: withCtx(() => [
        (can('admin:user'))
          ? (openBlock(), createBlock(_component_el_tab_pane, {
              key: 0,
              label: "用户管理",
              name: "users"
            }, {
              default: withCtx(() => [
                createBaseVNode("section", _hoisted_2, [
                  createBaseVNode("div", _hoisted_3, [
                    createVNode(_component_el_input, {
                      modelValue: userQuery.keyword,
                      "onUpdate:modelValue": _cache[0] || (_cache[0] = $event => ((userQuery.keyword) = $event)),
                      placeholder: "用户名 / 姓名",
                      clearable: "",
                      style: {"width":"240px"},
                      onKeyup: withKeys(loadUsers, ["enter"]),
                      onClear: loadUsers
                    }, null, 8 /* PROPS */, ["modelValue"]),
                    createVNode(_component_el_button, { onClick: loadUsers }, {
                      default: withCtx(() => [...(_cache[51] || (_cache[51] = [
                        createTextVNode("查询", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    }),
                    _cache[53] || (_cache[53] = createBaseVNode("div", { class: "spacer" }, null, -1 /* CACHED */)),
                    createVNode(_component_el_button, {
                      type: "primary",
                      icon: unref(plus_default),
                      onClick: _cache[1] || (_cache[1] = $event => (openUser()))
                    }, {
                      default: withCtx(() => [...(_cache[52] || (_cache[52] = [
                        createTextVNode("新增用户", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    }, 8 /* PROPS */, ["icon"])
                  ]),
                  withDirectives((openBlock(), createBlock(_component_el_table, {
                    data: users.value,
                    stripe: "",
                    "empty-text": "暂无用户"
                  }, {
                    default: withCtx(() => [
                      createVNode(_component_el_table_column, {
                        label: "用户",
                        "min-width": "150"
                      }, {
                        default: withCtx(({ row }) => [
                          createBaseVNode("div", _hoisted_4, [
                            createBaseVNode("div", _hoisted_5, toDisplayString((row.realName || row.username)?.slice(0, 1)), 1 /* TEXT */),
                            createBaseVNode("div", null, [
                              createBaseVNode("strong", null, toDisplayString(row.realName), 1 /* TEXT */),
                              createBaseVNode("span", null, toDisplayString(row.username), 1 /* TEXT */)
                            ])
                          ])
                        ]),
                        _: 1 /* STABLE */
                      }),
                      createVNode(_component_el_table_column, {
                        prop: "phone",
                        label: "手机",
                        width: "130"
                      }),
                      createVNode(_component_el_table_column, {
                        prop: "deptName",
                        label: "科室",
                        width: "120"
                      }, {
                        default: withCtx(({ row }) => [
                          createTextVNode(toDisplayString(row.deptName || '-'), 1 /* TEXT */)
                        ]),
                        _: 1 /* STABLE */
                      }),
                      createVNode(_component_el_table_column, {
                        label: "角色",
                        "min-width": "140"
                      }, {
                        default: withCtx(({ row }) => [
                          (openBlock(true), createElementBlock(Fragment, null, renderList((row.roleNames || '').split(','), (r) => {
                            return (openBlock(), createBlock(_component_el_tag, {
                              key: r,
                              size: "small",
                              effect: "plain",
                              style: {"margin-right":"4px"}
                            }, {
                              default: withCtx(() => [
                                createTextVNode(toDisplayString(r), 1 /* TEXT */)
                              ]),
                              _: 2 /* DYNAMIC */
                            }, 1024 /* DYNAMIC_SLOTS */))
                          }), 128 /* KEYED_FRAGMENT */))
                        ]),
                        _: 1 /* STABLE */
                      }),
                      createVNode(_component_el_table_column, {
                        label: "状态",
                        width: "90"
                      }, {
                        default: withCtx(({ row }) => [
                          createVNode(_component_el_tag, {
                            size: "small",
                            type: row.status === 1 ? 'success' : 'info',
                            effect: "light"
                          }, {
                            default: withCtx(() => [
                              createTextVNode(toDisplayString(row.status === 1 ? '启用' : '停用'), 1 /* TEXT */)
                            ]),
                            _: 2 /* DYNAMIC */
                          }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["type"])
                        ]),
                        _: 1 /* STABLE */
                      }),
                      createVNode(_component_el_table_column, {
                        label: "最近登录",
                        width: "150"
                      }, {
                        default: withCtx(({ row }) => [
                          createTextVNode(toDisplayString(formatTime(row.lastLoginAt)), 1 /* TEXT */)
                        ]),
                        _: 1 /* STABLE */
                      }),
                      createVNode(_component_el_table_column, {
                        label: "操作",
                        width: "230",
                        fixed: "right"
                      }, {
                        default: withCtx(({ row }) => [
                          createVNode(_component_el_button, {
                            link: "",
                            type: "primary",
                            onClick: $event => (openUser(row))
                          }, {
                            default: withCtx(() => [...(_cache[54] || (_cache[54] = [
                              createTextVNode("编辑", -1 /* CACHED */)
                            ]))]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"]),
                          createVNode(_component_el_button, {
                            link: "",
                            type: "warning",
                            onClick: $event => (openPassword(row))
                          }, {
                            default: withCtx(() => [...(_cache[55] || (_cache[55] = [
                              createTextVNode("重置密码", -1 /* CACHED */)
                            ]))]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"]),
                          createVNode(_component_el_button, {
                            link: "",
                            type: row.status === 1 ? 'danger' : 'success',
                            onClick: $event => (toggleUser(row))
                          }, {
                            default: withCtx(() => [
                              createTextVNode(toDisplayString(row.status === 1 ? '停用' : '启用'), 1 /* TEXT */)
                            ]),
                            _: 2 /* DYNAMIC */
                          }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["type", "onClick"])
                        ]),
                        _: 1 /* STABLE */
                      })
                    ]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["data"])), [
                    [_directive_loading, loadingUsers.value]
                  ]),
                  createBaseVNode("div", _hoisted_6, [
                    createVNode(_component_el_pagination, {
                      "current-page": userQuery.page,
                      "onUpdate:currentPage": _cache[2] || (_cache[2] = $event => ((userQuery.page) = $event)),
                      "page-size": userQuery.size,
                      "onUpdate:pageSize": _cache[3] || (_cache[3] = $event => ((userQuery.size) = $event)),
                      total: userTotal.value,
                      layout: "total, prev, pager, next",
                      onCurrentChange: loadUsers
                    }, null, 8 /* PROPS */, ["current-page", "page-size", "total"])
                  ])
                ])
              ]),
              _: 1 /* STABLE */
            }))
          : createCommentVNode("v-if", true),
        (can('admin:drug'))
          ? (openBlock(), createBlock(_component_el_tab_pane, {
              key: 1,
              label: "药品目录",
              name: "drugs"
            }, {
              default: withCtx(() => [
                createBaseVNode("section", _hoisted_7, [
                  createBaseVNode("div", _hoisted_8, [
                    createVNode(_component_el_input, {
                      modelValue: drugQuery.keyword,
                      "onUpdate:modelValue": _cache[4] || (_cache[4] = $event => ((drugQuery.keyword) = $event)),
                      placeholder: "药品编码 / 名称",
                      clearable: "",
                      style: {"width":"240px"},
                      onKeyup: withKeys(loadDrugs, ["enter"]),
                      onClear: loadDrugs
                    }, null, 8 /* PROPS */, ["modelValue"]),
                    createVNode(_component_el_button, { onClick: loadDrugs }, {
                      default: withCtx(() => [...(_cache[56] || (_cache[56] = [
                        createTextVNode("查询", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    }),
                    _cache[58] || (_cache[58] = createBaseVNode("div", { class: "spacer" }, null, -1 /* CACHED */)),
                    createVNode(_component_el_button, {
                      type: "primary",
                      icon: unref(plus_default),
                      onClick: _cache[5] || (_cache[5] = $event => (openDrug()))
                    }, {
                      default: withCtx(() => [...(_cache[57] || (_cache[57] = [
                        createTextVNode("新增药品", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    }, 8 /* PROPS */, ["icon"])
                  ]),
                  withDirectives((openBlock(), createBlock(_component_el_table, {
                    data: drugs.value,
                    stripe: "",
                    "empty-text": "暂无药品"
                  }, {
                    default: withCtx(() => [
                      createVNode(_component_el_table_column, {
                        prop: "code",
                        label: "编码",
                        width: "110"
                      }),
                      createVNode(_component_el_table_column, {
                        prop: "name",
                        label: "药品名称",
                        "min-width": "150"
                      }),
                      createVNode(_component_el_table_column, {
                        prop: "spec",
                        label: "规格",
                        width: "130"
                      }),
                      createVNode(_component_el_table_column, {
                        prop: "unit",
                        label: "单位",
                        width: "70"
                      }),
                      createVNode(_component_el_table_column, {
                        label: "单价",
                        width: "100",
                        align: "right"
                      }, {
                        default: withCtx(({ row }) => [
                          createTextVNode("¥" + toDisplayString(money(row.price)), 1 /* TEXT */)
                        ]),
                        _: 1 /* STABLE */
                      }),
                      createVNode(_component_el_table_column, {
                        label: "医保分类",
                        width: "95",
                        align: "center"
                      }, {
                        default: withCtx(({ row }) => [
                          createVNode(_component_el_tag, {
                            size: "small",
                            effect: "plain"
                          }, {
                            default: withCtx(() => [
                              createTextVNode(toDisplayString(row.category), 1 /* TEXT */)
                            ]),
                            _: 2 /* DYNAMIC */
                          }, 1024 /* DYNAMIC_SLOTS */)
                        ]),
                        _: 1 /* STABLE */
                      }),
                      createVNode(_component_el_table_column, {
                        prop: "stockQty",
                        label: "库存",
                        width: "80",
                        align: "right"
                      }),
                      createVNode(_component_el_table_column, {
                        label: "状态",
                        width: "85"
                      }, {
                        default: withCtx(({ row }) => [
                          createVNode(_component_el_tag, {
                            size: "small",
                            type: row.status === 1 ? 'success' : 'info',
                            effect: "plain"
                          }, {
                            default: withCtx(() => [
                              createTextVNode(toDisplayString(row.status === 1 ? '启用' : '停用'), 1 /* TEXT */)
                            ]),
                            _: 2 /* DYNAMIC */
                          }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["type"])
                        ]),
                        _: 1 /* STABLE */
                      }),
                      createVNode(_component_el_table_column, {
                        label: "操作",
                        width: "90",
                        fixed: "right"
                      }, {
                        default: withCtx(({ row }) => [
                          createVNode(_component_el_button, {
                            link: "",
                            type: "primary",
                            onClick: $event => (openDrug(row))
                          }, {
                            default: withCtx(() => [...(_cache[59] || (_cache[59] = [
                              createTextVNode("编辑", -1 /* CACHED */)
                            ]))]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"])
                        ]),
                        _: 1 /* STABLE */
                      })
                    ]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["data"])), [
                    [_directive_loading, loadingDrugs.value]
                  ]),
                  createBaseVNode("div", _hoisted_9, [
                    createVNode(_component_el_pagination, {
                      "current-page": drugQuery.page,
                      "onUpdate:currentPage": _cache[6] || (_cache[6] = $event => ((drugQuery.page) = $event)),
                      "page-size": drugQuery.size,
                      "onUpdate:pageSize": _cache[7] || (_cache[7] = $event => ((drugQuery.size) = $event)),
                      total: drugTotal.value,
                      layout: "total, prev, pager, next",
                      onCurrentChange: loadDrugs
                    }, null, 8 /* PROPS */, ["current-page", "page-size", "total"])
                  ])
                ])
              ]),
              _: 1 /* STABLE */
            }))
          : createCommentVNode("v-if", true),
        (can('admin:labitem'))
          ? (openBlock(), createBlock(_component_el_tab_pane, {
              key: 2,
              label: "检验项目",
              name: "labItems"
            }, {
              default: withCtx(() => [
                createBaseVNode("section", _hoisted_10, [
                  createBaseVNode("div", _hoisted_11, [
                    createVNode(_component_el_input, {
                      modelValue: labQuery.keyword,
                      "onUpdate:modelValue": _cache[8] || (_cache[8] = $event => ((labQuery.keyword) = $event)),
                      placeholder: "项目编码 / 名称",
                      clearable: "",
                      style: {"width":"240px"},
                      onKeyup: withKeys(loadLabItems, ["enter"]),
                      onClear: loadLabItems
                    }, null, 8 /* PROPS */, ["modelValue"]),
                    createVNode(_component_el_button, { onClick: loadLabItems }, {
                      default: withCtx(() => [...(_cache[60] || (_cache[60] = [
                        createTextVNode("查询", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    }),
                    _cache[62] || (_cache[62] = createBaseVNode("div", { class: "spacer" }, null, -1 /* CACHED */)),
                    createVNode(_component_el_button, {
                      type: "primary",
                      icon: unref(plus_default),
                      onClick: _cache[9] || (_cache[9] = $event => (openLabItem()))
                    }, {
                      default: withCtx(() => [...(_cache[61] || (_cache[61] = [
                        createTextVNode("新增项目", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    }, 8 /* PROPS */, ["icon"])
                  ]),
                  withDirectives((openBlock(), createBlock(_component_el_table, {
                    data: labItems.value,
                    stripe: "",
                    "empty-text": "暂无检验项目"
                  }, {
                    default: withCtx(() => [
                      createVNode(_component_el_table_column, {
                        prop: "code",
                        label: "编码",
                        width: "110"
                      }),
                      createVNode(_component_el_table_column, {
                        prop: "name",
                        label: "项目名称",
                        "min-width": "170"
                      }),
                      createVNode(_component_el_table_column, {
                        prop: "unit",
                        label: "单位",
                        width: "90"
                      }),
                      createVNode(_component_el_table_column, {
                        prop: "refRange",
                        label: "参考范围",
                        width: "150"
                      }),
                      createVNode(_component_el_table_column, {
                        label: "价格",
                        width: "100",
                        align: "right"
                      }, {
                        default: withCtx(({ row }) => [
                          createTextVNode("¥" + toDisplayString(money(row.price)), 1 /* TEXT */)
                        ]),
                        _: 1 /* STABLE */
                      }),
                      createVNode(_component_el_table_column, {
                        label: "状态",
                        width: "85"
                      }, {
                        default: withCtx(({ row }) => [
                          createVNode(_component_el_tag, {
                            size: "small",
                            type: row.status === 1 ? 'success' : 'info',
                            effect: "plain"
                          }, {
                            default: withCtx(() => [
                              createTextVNode(toDisplayString(row.status === 1 ? '启用' : '停用'), 1 /* TEXT */)
                            ]),
                            _: 2 /* DYNAMIC */
                          }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["type"])
                        ]),
                        _: 1 /* STABLE */
                      }),
                      createVNode(_component_el_table_column, {
                        label: "操作",
                        width: "90",
                        fixed: "right"
                      }, {
                        default: withCtx(({ row }) => [
                          createVNode(_component_el_button, {
                            link: "",
                            type: "primary",
                            onClick: $event => (openLabItem(row))
                          }, {
                            default: withCtx(() => [...(_cache[63] || (_cache[63] = [
                              createTextVNode("编辑", -1 /* CACHED */)
                            ]))]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"])
                        ]),
                        _: 1 /* STABLE */
                      })
                    ]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["data"])), [
                    [_directive_loading, loadingLabs.value]
                  ]),
                  createBaseVNode("div", _hoisted_12, [
                    createVNode(_component_el_pagination, {
                      "current-page": labQuery.page,
                      "onUpdate:currentPage": _cache[10] || (_cache[10] = $event => ((labQuery.page) = $event)),
                      "page-size": labQuery.size,
                      "onUpdate:pageSize": _cache[11] || (_cache[11] = $event => ((labQuery.size) = $event)),
                      total: labTotal.value,
                      layout: "total, prev, pager, next",
                      onCurrentChange: loadLabItems
                    }, null, 8 /* PROPS */, ["current-page", "page-size", "total"])
                  ])
                ])
              ]),
              _: 1 /* STABLE */
            }))
          : createCommentVNode("v-if", true),
        (can('admin:config'))
          ? (openBlock(), createBlock(_component_el_tab_pane, {
              key: 3,
              label: "运行参数",
              name: "configs"
            }, {
              default: withCtx(() => [
                createBaseVNode("section", _hoisted_13, [
                  _cache[65] || (_cache[65] = createBaseVNode("div", { class: "panel-title" }, [
                    createTextVNode("系统参数 "),
                    createBaseVNode("span", { class: "muted small" }, "修改后立即生效，请谨慎操作")
                  ], -1 /* CACHED */)),
                  withDirectives((openBlock(), createBlock(_component_el_table, {
                    data: configs.value,
                    stripe: "",
                    "empty-text": "暂无参数"
                  }, {
                    default: withCtx(() => [
                      createVNode(_component_el_table_column, {
                        prop: "configKey",
                        label: "参数键",
                        width: "240"
                      }),
                      createVNode(_component_el_table_column, {
                        prop: "configValue",
                        label: "参数值",
                        "min-width": "180"
                      }),
                      createVNode(_component_el_table_column, {
                        prop: "remark",
                        label: "说明",
                        "min-width": "220",
                        "show-overflow-tooltip": ""
                      }),
                      createVNode(_component_el_table_column, {
                        label: "操作",
                        width: "90",
                        fixed: "right"
                      }, {
                        default: withCtx(({ row }) => [
                          createVNode(_component_el_button, {
                            link: "",
                            type: "primary",
                            onClick: $event => (openConfig(row))
                          }, {
                            default: withCtx(() => [...(_cache[64] || (_cache[64] = [
                              createTextVNode("修改", -1 /* CACHED */)
                            ]))]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"])
                        ]),
                        _: 1 /* STABLE */
                      })
                    ]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["data"])), [
                    [_directive_loading, loadingConfigs.value]
                  ])
                ])
              ]),
              _: 1 /* STABLE */
            }))
          : createCommentVNode("v-if", true),
        (can('admin:audit'))
          ? (openBlock(), createBlock(_component_el_tab_pane, {
              key: 4,
              label: "审计日志",
              name: "audit"
            }, {
              default: withCtx(() => [
                createBaseVNode("section", _hoisted_14, [
                  createBaseVNode("div", _hoisted_15, [
                    createVNode(_component_el_input, {
                      modelValue: auditQuery.action,
                      "onUpdate:modelValue": _cache[12] || (_cache[12] = $event => ((auditQuery.action) = $event)),
                      placeholder: "操作类型，如 REFUND",
                      clearable: "",
                      style: {"width":"210px"},
                      onKeyup: withKeys(loadAudit, ["enter"]),
                      onClear: loadAudit
                    }, null, 8 /* PROPS */, ["modelValue"]),
                    createVNode(_component_el_input, {
                      modelValue: auditQuery.username,
                      "onUpdate:modelValue": _cache[13] || (_cache[13] = $event => ((auditQuery.username) = $event)),
                      placeholder: "操作人",
                      clearable: "",
                      style: {"width":"150px"},
                      onKeyup: withKeys(loadAudit, ["enter"]),
                      onClear: loadAudit
                    }, null, 8 /* PROPS */, ["modelValue"]),
                    createVNode(_component_el_button, { onClick: loadAudit }, {
                      default: withCtx(() => [...(_cache[66] || (_cache[66] = [
                        createTextVNode("查询", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    }),
                    _cache[67] || (_cache[67] = createBaseVNode("div", { class: "spacer" }, null, -1 /* CACHED */)),
                    _cache[68] || (_cache[68] = createBaseVNode("span", { class: "muted small" }, "日志只追加、不可修改，保留不少于 6 个月", -1 /* CACHED */))
                  ]),
                  withDirectives((openBlock(), createBlock(_component_el_table, {
                    data: audits.value,
                    stripe: "",
                    "empty-text": "暂无审计日志"
                  }, {
                    default: withCtx(() => [
                      createVNode(_component_el_table_column, { type: "expand" }, {
                        default: withCtx(({ row }) => [
                          createBaseVNode("pre", _hoisted_16, toDisplayString(pretty(row.detail)), 1 /* TEXT */)
                        ]),
                        _: 1 /* STABLE */
                      }),
                      createVNode(_component_el_table_column, {
                        label: "时间",
                        width: "150"
                      }, {
                        default: withCtx(({ row }) => [
                          createTextVNode(toDisplayString(formatTime(row.createdAt)), 1 /* TEXT */)
                        ]),
                        _: 1 /* STABLE */
                      }),
                      createVNode(_component_el_table_column, {
                        prop: "username",
                        label: "操作人",
                        width: "100"
                      }),
                      createVNode(_component_el_table_column, {
                        prop: "action",
                        label: "操作",
                        width: "180"
                      }, {
                        default: withCtx(({ row }) => [
                          createVNode(_component_el_tag, {
                            size: "small",
                            effect: "plain"
                          }, {
                            default: withCtx(() => [
                              createTextVNode(toDisplayString(row.action), 1 /* TEXT */)
                            ]),
                            _: 2 /* DYNAMIC */
                          }, 1024 /* DYNAMIC_SLOTS */)
                        ]),
                        _: 1 /* STABLE */
                      }),
                      createVNode(_component_el_table_column, {
                        prop: "module",
                        label: "模块",
                        width: "100"
                      }),
                      createVNode(_component_el_table_column, {
                        prop: "bizType",
                        label: "业务类型",
                        width: "110"
                      }),
                      createVNode(_component_el_table_column, {
                        prop: "bizId",
                        label: "业务ID",
                        width: "90"
                      }),
                      createVNode(_component_el_table_column, {
                        prop: "ip",
                        label: "IP",
                        width: "130"
                      })
                    ]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["data"])), [
                    [_directive_loading, loadingAudit.value]
                  ]),
                  createBaseVNode("div", _hoisted_17, [
                    createVNode(_component_el_pagination, {
                      "current-page": auditQuery.page,
                      "onUpdate:currentPage": _cache[14] || (_cache[14] = $event => ((auditQuery.page) = $event)),
                      "page-size": auditQuery.size,
                      "onUpdate:pageSize": _cache[15] || (_cache[15] = $event => ((auditQuery.size) = $event)),
                      total: auditTotal.value,
                      layout: "total, prev, pager, next",
                      onCurrentChange: loadAudit
                    }, null, 8 /* PROPS */, ["current-page", "page-size", "total"])
                  ])
                ])
              ]),
              _: 1 /* STABLE */
            }))
          : createCommentVNode("v-if", true)
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue"]),
    createVNode(_component_el_dialog, {
      modelValue: userDialog.value,
      "onUpdate:modelValue": _cache[26] || (_cache[26] = $event => ((userDialog).value = $event)),
      title: userForm.id ? '编辑用户' : '新增用户',
      width: "520px",
      "close-on-click-modal": false
    }, {
      footer: withCtx(() => [
        createVNode(_component_el_button, {
          onClick: _cache[25] || (_cache[25] = $event => (userDialog.value = false))
        }, {
          default: withCtx(() => [...(_cache[69] || (_cache[69] = [
            createTextVNode("取消", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }),
        createVNode(_component_el_button, {
          type: "primary",
          loading: saving.value,
          onClick: saveUser
        }, {
          default: withCtx(() => [...(_cache[70] || (_cache[70] = [
            createTextVNode("保存", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["loading"])
      ]),
      default: withCtx(() => [
        createVNode(_component_el_form, {
          ref: "userFormRef",
          model: userForm,
          "label-width": "90px"
        }, {
          default: withCtx(() => [
            createVNode(_component_el_form_item, {
              label: "用户名",
              required: ""
            }, {
              default: withCtx(() => [
                createVNode(_component_el_input, {
                  modelValue: userForm.username,
                  "onUpdate:modelValue": _cache[17] || (_cache[17] = $event => ((userForm.username) = $event)),
                  disabled: !!userForm.id,
                  maxlength: "32",
                  placeholder: "登录账号"
                }, null, 8 /* PROPS */, ["modelValue", "disabled"])
              ]),
              _: 1 /* STABLE */
            }),
            (!userForm.id)
              ? (openBlock(), createBlock(_component_el_form_item, {
                  key: 0,
                  label: "初始密码",
                  required: ""
                }, {
                  default: withCtx(() => [
                    createVNode(_component_el_input, {
                      modelValue: userForm.password,
                      "onUpdate:modelValue": _cache[18] || (_cache[18] = $event => ((userForm.password) = $event)),
                      type: "password",
                      "show-password": "",
                      maxlength: "64",
                      placeholder: "至少 6 位"
                    }, null, 8 /* PROPS */, ["modelValue"])
                  ]),
                  _: 1 /* STABLE */
                }))
              : createCommentVNode("v-if", true),
            createVNode(_component_el_form_item, {
              label: "姓名",
              required: ""
            }, {
              default: withCtx(() => [
                createVNode(_component_el_input, {
                  modelValue: userForm.realName,
                  "onUpdate:modelValue": _cache[19] || (_cache[19] = $event => ((userForm.realName) = $event)),
                  maxlength: "32"
                }, null, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, { label: "手机" }, {
              default: withCtx(() => [
                createVNode(_component_el_input, {
                  modelValue: userForm.phone,
                  "onUpdate:modelValue": _cache[20] || (_cache[20] = $event => ((userForm.phone) = $event)),
                  maxlength: "20"
                }, null, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, { label: "科室" }, {
              default: withCtx(() => [
                createVNode(_component_el_select, {
                  modelValue: userForm.deptId,
                  "onUpdate:modelValue": _cache[21] || (_cache[21] = $event => ((userForm.deptId) = $event)),
                  clearable: "",
                  placeholder: "选择科室",
                  style: {"width":"100%"}
                }, {
                  default: withCtx(() => [
                    (openBlock(true), createElementBlock(Fragment, null, renderList(departments.value, (d) => {
                      return (openBlock(), createBlock(_component_el_option, {
                        key: d.id,
                        label: d.name,
                        value: d.id
                      }, null, 8 /* PROPS */, ["label", "value"]))
                    }), 128 /* KEYED_FRAGMENT */))
                  ]),
                  _: 1 /* STABLE */
                }, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, {
              label: "角色",
              required: ""
            }, {
              default: withCtx(() => [
                createVNode(_component_el_select, {
                  modelValue: userForm.roleCode,
                  "onUpdate:modelValue": _cache[22] || (_cache[22] = $event => ((userForm.roleCode) = $event)),
                  placeholder: "选择角色",
                  style: {"width":"100%"}
                }, {
                  default: withCtx(() => [
                    (openBlock(true), createElementBlock(Fragment, null, renderList(roles.value, (r) => {
                      return (openBlock(), createBlock(_component_el_option, {
                        key: r.code,
                        label: r.name,
                        value: r.code
                      }, null, 8 /* PROPS */, ["label", "value"]))
                    }), 128 /* KEYED_FRAGMENT */))
                  ]),
                  _: 1 /* STABLE */
                }, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, { label: "状态" }, {
              default: withCtx(() => [
                createVNode(_component_el_switch, {
                  modelValue: userForm.status,
                  "onUpdate:modelValue": _cache[23] || (_cache[23] = $event => ((userForm.status) = $event)),
                  "active-value": 1,
                  "inactive-value": 0,
                  "active-text": "启用",
                  "inactive-text": "停用"
                }, null, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            (userForm.id)
              ? (openBlock(), createBlock(_component_el_form_item, {
                  key: 1,
                  label: "新密码"
                }, {
                  default: withCtx(() => [
                    createVNode(_component_el_input, {
                      modelValue: userForm.password,
                      "onUpdate:modelValue": _cache[24] || (_cache[24] = $event => ((userForm.password) = $event)),
                      type: "password",
                      "show-password": "",
                      maxlength: "64",
                      placeholder: "不修改请留空"
                    }, null, 8 /* PROPS */, ["modelValue"])
                  ]),
                  _: 1 /* STABLE */
                }))
              : createCommentVNode("v-if", true)
          ]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["model"])
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue", "title"]),
    createVNode(_component_el_dialog, {
      modelValue: passwordDialog.value,
      "onUpdate:modelValue": _cache[29] || (_cache[29] = $event => ((passwordDialog).value = $event)),
      title: "重置密码",
      width: "420px"
    }, {
      footer: withCtx(() => [
        createVNode(_component_el_button, {
          onClick: _cache[28] || (_cache[28] = $event => (passwordDialog.value = false))
        }, {
          default: withCtx(() => [...(_cache[73] || (_cache[73] = [
            createTextVNode("取消", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }),
        createVNode(_component_el_button, {
          type: "primary",
          loading: saving.value,
          onClick: savePassword
        }, {
          default: withCtx(() => [...(_cache[74] || (_cache[74] = [
            createTextVNode("确认重置", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["loading"])
      ]),
      default: withCtx(() => [
        createBaseVNode("p", _hoisted_18, [
          _cache[71] || (_cache[71] = createTextVNode("为用户 ", -1 /* CACHED */)),
          createBaseVNode("strong", null, toDisplayString(pwdUser.value?.realName), 1 /* TEXT */),
          _cache[72] || (_cache[72] = createTextVNode(" 设置新密码：", -1 /* CACHED */))
        ]),
        createVNode(_component_el_input, {
          modelValue: newPassword.value,
          "onUpdate:modelValue": _cache[27] || (_cache[27] = $event => ((newPassword).value = $event)),
          type: "password",
          "show-password": "",
          maxlength: "64",
          placeholder: "至少 6 位"
        }, null, 8 /* PROPS */, ["modelValue"])
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue"]),
    createVNode(_component_el_dialog, {
      modelValue: drugDialog.value,
      "onUpdate:modelValue": _cache[38] || (_cache[38] = $event => ((drugDialog).value = $event)),
      title: drugForm.id ? '编辑药品' : '新增药品',
      width: "520px"
    }, {
      footer: withCtx(() => [
        createVNode(_component_el_button, {
          onClick: _cache[37] || (_cache[37] = $event => (drugDialog.value = false))
        }, {
          default: withCtx(() => [...(_cache[78] || (_cache[78] = [
            createTextVNode("取消", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }),
        createVNode(_component_el_button, {
          type: "primary",
          loading: saving.value,
          onClick: saveDrug
        }, {
          default: withCtx(() => [...(_cache[79] || (_cache[79] = [
            createTextVNode("保存", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["loading"])
      ]),
      default: withCtx(() => [
        createVNode(_component_el_form, {
          model: drugForm,
          "label-width": "90px"
        }, {
          default: withCtx(() => [
            createVNode(_component_el_form_item, {
              label: "药品编码",
              required: ""
            }, {
              default: withCtx(() => [
                createVNode(_component_el_input, {
                  modelValue: drugForm.code,
                  "onUpdate:modelValue": _cache[30] || (_cache[30] = $event => ((drugForm.code) = $event)),
                  disabled: !!drugForm.id
                }, null, 8 /* PROPS */, ["modelValue", "disabled"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, {
              label: "药品名称",
              required: ""
            }, {
              default: withCtx(() => [
                createVNode(_component_el_input, {
                  modelValue: drugForm.name,
                  "onUpdate:modelValue": _cache[31] || (_cache[31] = $event => ((drugForm.name) = $event))
                }, null, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, { label: "规格" }, {
              default: withCtx(() => [
                createVNode(_component_el_input, {
                  modelValue: drugForm.spec,
                  "onUpdate:modelValue": _cache[32] || (_cache[32] = $event => ((drugForm.spec) = $event)),
                  placeholder: "如 0.25g×24片"
                }, null, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, { label: "单位" }, {
              default: withCtx(() => [
                createVNode(_component_el_input, {
                  modelValue: drugForm.unit,
                  "onUpdate:modelValue": _cache[33] || (_cache[33] = $event => ((drugForm.unit) = $event)),
                  placeholder: "盒 / 瓶 / 支"
                }, null, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, {
              label: "单价",
              required: ""
            }, {
              default: withCtx(() => [
                createVNode(_component_el_input_number, {
                  modelValue: drugForm.price,
                  "onUpdate:modelValue": _cache[34] || (_cache[34] = $event => ((drugForm.price) = $event)),
                  min: 0,
                  precision: 2,
                  step: 0.1,
                  style: {"width":"100%"}
                }, null, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, { label: "医保分类" }, {
              default: withCtx(() => [
                createVNode(_component_el_radio_group, {
                  modelValue: drugForm.category,
                  "onUpdate:modelValue": _cache[35] || (_cache[35] = $event => ((drugForm.category) = $event))
                }, {
                  default: withCtx(() => [
                    createVNode(_component_el_radio, { value: "甲" }, {
                      default: withCtx(() => [...(_cache[75] || (_cache[75] = [
                        createTextVNode("甲类", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    }),
                    createVNode(_component_el_radio, { value: "乙" }, {
                      default: withCtx(() => [...(_cache[76] || (_cache[76] = [
                        createTextVNode("乙类", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    }),
                    createVNode(_component_el_radio, { value: "丙" }, {
                      default: withCtx(() => [...(_cache[77] || (_cache[77] = [
                        createTextVNode("丙类", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    })
                  ]),
                  _: 1 /* STABLE */
                }, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, { label: "状态" }, {
              default: withCtx(() => [
                createVNode(_component_el_switch, {
                  modelValue: drugForm.status,
                  "onUpdate:modelValue": _cache[36] || (_cache[36] = $event => ((drugForm.status) = $event)),
                  "active-value": 1,
                  "inactive-value": 0
                }, null, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            })
          ]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["model"])
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue", "title"]),
    createVNode(_component_el_dialog, {
      modelValue: labDialog.value,
      "onUpdate:modelValue": _cache[46] || (_cache[46] = $event => ((labDialog).value = $event)),
      title: labForm.id ? '编辑检验项目' : '新增检验项目',
      width: "520px"
    }, {
      footer: withCtx(() => [
        createVNode(_component_el_button, {
          onClick: _cache[45] || (_cache[45] = $event => (labDialog.value = false))
        }, {
          default: withCtx(() => [...(_cache[80] || (_cache[80] = [
            createTextVNode("取消", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }),
        createVNode(_component_el_button, {
          type: "primary",
          loading: saving.value,
          onClick: saveLabItem
        }, {
          default: withCtx(() => [...(_cache[81] || (_cache[81] = [
            createTextVNode("保存", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["loading"])
      ]),
      default: withCtx(() => [
        createVNode(_component_el_form, {
          model: labForm,
          "label-width": "90px"
        }, {
          default: withCtx(() => [
            createVNode(_component_el_form_item, {
              label: "项目编码",
              required: ""
            }, {
              default: withCtx(() => [
                createVNode(_component_el_input, {
                  modelValue: labForm.code,
                  "onUpdate:modelValue": _cache[39] || (_cache[39] = $event => ((labForm.code) = $event)),
                  disabled: !!labForm.id
                }, null, 8 /* PROPS */, ["modelValue", "disabled"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, {
              label: "项目名称",
              required: ""
            }, {
              default: withCtx(() => [
                createVNode(_component_el_input, {
                  modelValue: labForm.name,
                  "onUpdate:modelValue": _cache[40] || (_cache[40] = $event => ((labForm.name) = $event))
                }, null, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, {
              label: "价格",
              required: ""
            }, {
              default: withCtx(() => [
                createVNode(_component_el_input_number, {
                  modelValue: labForm.price,
                  "onUpdate:modelValue": _cache[41] || (_cache[41] = $event => ((labForm.price) = $event)),
                  min: 0,
                  precision: 2,
                  step: 1,
                  style: {"width":"100%"}
                }, null, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, { label: "单位" }, {
              default: withCtx(() => [
                createVNode(_component_el_input, {
                  modelValue: labForm.unit,
                  "onUpdate:modelValue": _cache[42] || (_cache[42] = $event => ((labForm.unit) = $event)),
                  placeholder: "如 mmol/L"
                }, null, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, { label: "参考范围" }, {
              default: withCtx(() => [
                createVNode(_component_el_input, {
                  modelValue: labForm.refRange,
                  "onUpdate:modelValue": _cache[43] || (_cache[43] = $event => ((labForm.refRange) = $event)),
                  placeholder: "如 3.9-6.1"
                }, null, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, { label: "状态" }, {
              default: withCtx(() => [
                createVNode(_component_el_switch, {
                  modelValue: labForm.status,
                  "onUpdate:modelValue": _cache[44] || (_cache[44] = $event => ((labForm.status) = $event)),
                  "active-value": 1,
                  "inactive-value": 0
                }, null, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            })
          ]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["model"])
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue", "title"]),
    createVNode(_component_el_dialog, {
      modelValue: configDialog.value,
      "onUpdate:modelValue": _cache[50] || (_cache[50] = $event => ((configDialog).value = $event)),
      title: "修改系统参数",
      width: "500px"
    }, {
      footer: withCtx(() => [
        createVNode(_component_el_button, {
          onClick: _cache[49] || (_cache[49] = $event => (configDialog.value = false))
        }, {
          default: withCtx(() => [...(_cache[82] || (_cache[82] = [
            createTextVNode("取消", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }),
        createVNode(_component_el_button, {
          type: "primary",
          loading: saving.value,
          onClick: saveConfig
        }, {
          default: withCtx(() => [...(_cache[83] || (_cache[83] = [
            createTextVNode("保存", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["loading"])
      ]),
      default: withCtx(() => [
        createVNode(_component_el_form, { "label-width": "90px" }, {
          default: withCtx(() => [
            createVNode(_component_el_form_item, { label: "参数键" }, {
              default: withCtx(() => [
                createVNode(_component_el_input, {
                  "model-value": configForm.configKey,
                  disabled: ""
                }, null, 8 /* PROPS */, ["model-value"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, { label: "参数值" }, {
              default: withCtx(() => [
                createVNode(_component_el_input, {
                  modelValue: configForm.configValue,
                  "onUpdate:modelValue": _cache[47] || (_cache[47] = $event => ((configForm.configValue) = $event)),
                  type: "textarea",
                  rows: 2
                }, null, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, { label: "说明" }, {
              default: withCtx(() => [
                createVNode(_component_el_input, {
                  modelValue: configForm.remark,
                  "onUpdate:modelValue": _cache[48] || (_cache[48] = $event => ((configForm.remark) = $event)),
                  type: "textarea",
                  rows: 2
                }, null, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            })
          ]),
          _: 1 /* STABLE */
        })
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue"])
  ]))
}
}

};
const AdminView = /*#__PURE__*/_export_sfc(_sfc_main, [['__scopeId',"data-v-3eb8dd78"]]);

export { AdminView as default };
