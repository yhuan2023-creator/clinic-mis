import { p as reactive, l as onMounted, L as openBlock, M as createElementBlock, P as createBaseVNode, a0 as createVNode, W as withCtx, u as unref, Z as createCommentVNode, ak as resolveComponent, k as ref, al as resolveDirective, _ as createTextVNode, ar as withKeys, X as withDirectives, O as createBlock, $ as toDisplayString, F as Fragment, ad as renderList, S as normalizeClass } from './vendor-Cx_Di7v0.js';
import { p as plus_default, s as search_default, a as ElMessage, b as ElMessageBox } from './element-BlNxAkiw.js';
import { h as http } from './http-CvOHzN8j.js';
import { _ as _export_sfc } from './index-DXayXX5M.js';

const _hoisted_1 = { class: "page" };
const _hoisted_2 = { class: "page-head" };
const _hoisted_3 = { class: "panel" };
const _hoisted_4 = { class: "toolbar" };
const _hoisted_5 = { class: "pager" };
const _hoisted_6 = { class: "panel" };
const _hoisted_7 = { class: "toolbar" };
const _hoisted_8 = {
  key: 1,
  class: "muted"
};
const _hoisted_9 = {
  key: 1,
  class: "muted small"
};
const _hoisted_10 = { class: "pager" };
const _hoisted_11 = { class: "form-grid" };
const _hoisted_12 = {
  key: 0,
  class: "patient-banner"
};
const _hoisted_13 = { class: "pb-avatar" };


const _sfc_main = {
  __name: 'PatientRegistrationView',
  setup(__props) {

const tab = ref('patients');
const departments = ref([]);
const doctorOptions = ref([]);
const patients = ref([]);
const patientTotal = ref(0);
const loadingPatients = ref(false);
const patientQuery = reactive({ page: 1, size: 10, keyword: '' });

const registrations = ref([]);
const regTotal = ref(0);
const loadingRegs = ref(false);
const regQuery = reactive({ page: 1, size: 10, date: today(), deptId: null, status: null, keyword: '' });

const patientDialog = ref(false);
const editingPatient = ref(null);
const patientFormRef = ref();
const savingPatient = ref(false);
const patientForm = reactive(emptyPatient());
const patientRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  idCard: [{ pattern: /^$|^\d{15}$|^\d{17}[\dXx]$/, message: '身份证号格式不正确', trigger: 'blur' }]
};

const registerDialog = ref(false);
const selectedPatient = ref(null);
const registerFormRef = ref();
const savingReg = ref(false);
const registerForm = reactive({ patientId: null, deptId: null, doctorId: null, visitType: 'GENERAL', chiefComplaint: '' });
const registerRules = {
  deptId: [{ required: true, message: '请选择就诊科室', trigger: 'change' }],
  visitType: [{ required: true, message: '请选择挂号类型', trigger: 'change' }]
};

function today() {
  const d = new Date();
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
    departments.value = await http.get('/options/departments');
  } catch (e) { /* handled by interceptor */ }
}

async function loadPatients() {
  loadingPatients.value = true;
  try {
    const data = await http.get('/patients', { ...patientQuery });
    patients.value = data.records || [];
    patientTotal.value = data.total || 0;
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    loadingPatients.value = false;
  }
}

async function loadRegistrations() {
  loadingRegs.value = true;
  try {
    const data = await http.get('/registrations', { ...regQuery });
    registrations.value = data.records || [];
    regTotal.value = data.total || 0;
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    loadingRegs.value = false;
  }
}

function openCreate() {
  editingPatient.value = null;
  Object.assign(patientForm, emptyPatient());
  patientDialog.value = true;
}

function openEdit(row) {
  editingPatient.value = row;
  Object.assign(patientForm, {
    name: row.name, gender: row.gender, birthDate: row.birthDate || null,
    idCard: '', phone: '', insuranceNo: '', cardNo: '', address: row.address || ''
  });
  patientDialog.value = true;
}

async function savePatient() {
  await patientFormRef.value.validate(async (valid) => {
    if (!valid) return
    savingPatient.value = true;
    try {
      if (editingPatient.value) {
        await http.put(`/patients/${editingPatient.value.id}`, { ...patientForm });
        ElMessage.success('患者档案已更新');
      } else {
        await http.post('/patients', { ...patientForm });
        ElMessage.success('患者建档成功');
      }
      patientDialog.value = false;
      loadPatients();
    } catch (e) {
      ElMessage.error(e.message);
    } finally {
      savingPatient.value = false;
    }
  });
}

function openRegister(patient) {
  selectedPatient.value = patient || null;
  registerForm.patientId = patient?.id || null;
  registerForm.deptId = null;
  registerForm.doctorId = null;
  registerForm.visitType = 'GENERAL';
  registerForm.chiefComplaint = '';
  doctorOptions.value = [];
  registerDialog.value = true;
}

async function onDeptChange(deptId) {
  registerForm.doctorId = null;
  doctorOptions.value = [];
  if (!deptId) return
  try {
    doctorOptions.value = await http.get('/options/doctors', { deptId });
  } catch (e) { /* ignore */ }
}

async function saveRegistration() {
  if (!registerForm.patientId) {
    ElMessage.warning('请先从患者档案选择患者');
    return
  }
  await registerFormRef.value.validate(async (valid) => {
    if (!valid) return
    savingReg.value = true;
    try {
      const data = await http.post('/registrations', { ...registerForm });
      ElMessage.success(`挂号成功，${data.deptName || ''} 第 ${data.queueNo || '-'} 号`);
      registerDialog.value = false;
      tab.value = 'registrations';
      regQuery.date = today();
      loadRegistrations();
    } catch (e) {
      ElMessage.error(e.message);
    } finally {
      savingReg.value = false;
    }
  });
}

async function cancelReg(row) {
  try {
    await ElMessageBox.confirm(`确定取消 ${row.patientName} 的挂号（${row.regNo}）吗？挂号费将标记为已退。`, '取消挂号', { type: 'warning' });
    await http.post(`/registrations/${row.id}/cancel`);
    ElMessage.success('挂号已取消');
    loadRegistrations();
  } catch (e) {
    if (e !== 'cancel' && e !== 'close') ElMessage.error(e.message || '取消失败');
  }
}

onMounted(() => {
  loadOptions();
  loadPatients();
  loadRegistrations();
});

return (_ctx, _cache) => {
  const _component_el_button = resolveComponent("el-button");
  const _component_el_icon = resolveComponent("el-icon");
  const _component_el_input = resolveComponent("el-input");
  const _component_el_table_column = resolveComponent("el-table-column");
  const _component_el_table = resolveComponent("el-table");
  const _component_el_pagination = resolveComponent("el-pagination");
  const _component_el_tab_pane = resolveComponent("el-tab-pane");
  const _component_el_date_picker = resolveComponent("el-date-picker");
  const _component_el_option = resolveComponent("el-option");
  const _component_el_select = resolveComponent("el-select");
  const _component_el_tag = resolveComponent("el-tag");
  const _component_el_tabs = resolveComponent("el-tabs");
  const _component_el_form_item = resolveComponent("el-form-item");
  const _component_el_radio = resolveComponent("el-radio");
  const _component_el_radio_group = resolveComponent("el-radio-group");
  const _component_el_alert = resolveComponent("el-alert");
  const _component_el_form = resolveComponent("el-form");
  const _component_el_dialog = resolveComponent("el-dialog");
  const _directive_loading = resolveDirective("loading");

  return (openBlock(), createElementBlock("div", _hoisted_1, [
    createBaseVNode("div", _hoisted_2, [
      _cache[28] || (_cache[28] = createBaseVNode("div", null, [
        createBaseVNode("h1", { class: "page-title" }, "建档挂号"),
        createBaseVNode("p", { class: "page-sub" }, "核验患者身份、建立门诊档案并分配当日就诊队列")
      ], -1 /* CACHED */)),
      createVNode(_component_el_button, {
        type: "primary",
        icon: unref(plus_default),
        onClick: openCreate
      }, {
        default: withCtx(() => [...(_cache[27] || (_cache[27] = [
          createTextVNode("新建患者档案", -1 /* CACHED */)
        ]))]),
        _: 1 /* STABLE */
      }, 8 /* PROPS */, ["icon"])
    ]),
    createVNode(_component_el_tabs, {
      modelValue: tab.value,
      "onUpdate:modelValue": _cache[10] || (_cache[10] = $event => ((tab).value = $event)),
      class: "main-tabs"
    }, {
      default: withCtx(() => [
        createVNode(_component_el_tab_pane, {
          label: "患者档案",
          name: "patients"
        }, {
          default: withCtx(() => [
            createBaseVNode("section", _hoisted_3, [
              createBaseVNode("div", _hoisted_4, [
                createVNode(_component_el_input, {
                  modelValue: patientQuery.keyword,
                  "onUpdate:modelValue": _cache[0] || (_cache[0] = $event => ((patientQuery.keyword) = $event)),
                  placeholder: "姓名 / 患者号 / 身份证 / 手机 / 医保号",
                  clearable: "",
                  style: {"width":"340px"},
                  onKeyup: withKeys(loadPatients, ["enter"]),
                  onClear: loadPatients
                }, {
                  prefix: withCtx(() => [
                    createVNode(_component_el_icon, null, {
                      default: withCtx(() => [
                        createVNode(unref(search_default))
                      ]),
                      _: 1 /* STABLE */
                    })
                  ]),
                  _: 1 /* STABLE */
                }, 8 /* PROPS */, ["modelValue"]),
                createVNode(_component_el_button, { onClick: loadPatients }, {
                  default: withCtx(() => [...(_cache[29] || (_cache[29] = [
                    createTextVNode("查询", -1 /* CACHED */)
                  ]))]),
                  _: 1 /* STABLE */
                }),
                _cache[30] || (_cache[30] = createBaseVNode("div", { class: "spacer" }, null, -1 /* CACHED */)),
                _cache[31] || (_cache[31] = createBaseVNode("span", { class: "muted small" }, "敏感字段已加密存储，列表仅展示掩码", -1 /* CACHED */))
              ]),
              withDirectives((openBlock(), createBlock(_component_el_table, {
                data: patients.value,
                stripe: "",
                "empty-text": "暂无患者档案"
              }, {
                default: withCtx(() => [
                  createVNode(_component_el_table_column, {
                    prop: "patientNo",
                    label: "患者号",
                    width: "130"
                  }),
                  createVNode(_component_el_table_column, {
                    prop: "name",
                    label: "姓名",
                    width: "100"
                  }),
                  createVNode(_component_el_table_column, {
                    label: "性别 / 年龄",
                    width: "110"
                  }, {
                    default: withCtx(({ row }) => [
                      createTextVNode(toDisplayString(row.gender === 'M' ? '男' : '女') + " / " + toDisplayString(row.age ?? '-'), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    prop: "idCard",
                    label: "身份证号",
                    "min-width": "170"
                  }),
                  createVNode(_component_el_table_column, {
                    prop: "phone",
                    label: "手机号",
                    "min-width": "125"
                  }),
                  createVNode(_component_el_table_column, {
                    prop: "insuranceNo",
                    label: "医保人员编号",
                    "min-width": "140"
                  }),
                  createVNode(_component_el_table_column, {
                    label: "建档时间",
                    "min-width": "160"
                  }, {
                    default: withCtx(({ row }) => [
                      createTextVNode(toDisplayString(formatTime(row.createdAt)), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "操作",
                    width: "170",
                    fixed: "right"
                  }, {
                    default: withCtx(({ row }) => [
                      createVNode(_component_el_button, {
                        link: "",
                        type: "primary",
                        onClick: $event => (openRegister(row))
                      }, {
                        default: withCtx(() => [...(_cache[32] || (_cache[32] = [
                          createTextVNode("挂号", -1 /* CACHED */)
                        ]))]),
                        _: 1 /* STABLE */
                      }, 8 /* PROPS */, ["onClick"]),
                      createVNode(_component_el_button, {
                        link: "",
                        onClick: $event => (openEdit(row))
                      }, {
                        default: withCtx(() => [...(_cache[33] || (_cache[33] = [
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
                [_directive_loading, loadingPatients.value]
              ]),
              createBaseVNode("div", _hoisted_5, [
                createVNode(_component_el_pagination, {
                  "current-page": patientQuery.page,
                  "onUpdate:currentPage": _cache[1] || (_cache[1] = $event => ((patientQuery.page) = $event)),
                  "page-size": patientQuery.size,
                  "onUpdate:pageSize": _cache[2] || (_cache[2] = $event => ((patientQuery.size) = $event)),
                  total: patientTotal.value,
                  "page-sizes": [10, 20, 50],
                  layout: "total, sizes, prev, pager, next",
                  onCurrentChange: loadPatients,
                  onSizeChange: loadPatients
                }, null, 8 /* PROPS */, ["current-page", "page-size", "total"])
              ])
            ])
          ]),
          _: 1 /* STABLE */
        }),
        createVNode(_component_el_tab_pane, {
          label: "挂号队列",
          name: "registrations"
        }, {
          default: withCtx(() => [
            createBaseVNode("section", _hoisted_6, [
              createBaseVNode("div", _hoisted_7, [
                createVNode(_component_el_date_picker, {
                  modelValue: regQuery.date,
                  "onUpdate:modelValue": _cache[3] || (_cache[3] = $event => ((regQuery.date) = $event)),
                  type: "date",
                  "value-format": "YYYY-MM-DD",
                  placeholder: "就诊日期",
                  style: {"width":"150px"},
                  onChange: loadRegistrations
                }, null, 8 /* PROPS */, ["modelValue"]),
                createVNode(_component_el_select, {
                  modelValue: regQuery.deptId,
                  "onUpdate:modelValue": _cache[4] || (_cache[4] = $event => ((regQuery.deptId) = $event)),
                  placeholder: "全部科室",
                  clearable: "",
                  style: {"width":"140px"},
                  onChange: loadRegistrations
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
                }, 8 /* PROPS */, ["modelValue"]),
                createVNode(_component_el_select, {
                  modelValue: regQuery.status,
                  "onUpdate:modelValue": _cache[5] || (_cache[5] = $event => ((regQuery.status) = $event)),
                  placeholder: "全部状态",
                  clearable: "",
                  style: {"width":"130px"},
                  onChange: loadRegistrations
                }, {
                  default: withCtx(() => [
                    createVNode(_component_el_option, {
                      label: "候诊",
                      value: "WAITING"
                    }),
                    createVNode(_component_el_option, {
                      label: "就诊中",
                      value: "IN_TREATMENT"
                    }),
                    createVNode(_component_el_option, {
                      label: "已完成",
                      value: "FINISHED"
                    }),
                    createVNode(_component_el_option, {
                      label: "已取消",
                      value: "CANCELLED"
                    })
                  ]),
                  _: 1 /* STABLE */
                }, 8 /* PROPS */, ["modelValue"]),
                createVNode(_component_el_input, {
                  modelValue: regQuery.keyword,
                  "onUpdate:modelValue": _cache[6] || (_cache[6] = $event => ((regQuery.keyword) = $event)),
                  placeholder: "挂号号 / 患者姓名",
                  clearable: "",
                  style: {"width":"210px"},
                  onKeyup: withKeys(loadRegistrations, ["enter"]),
                  onClear: loadRegistrations
                }, null, 8 /* PROPS */, ["modelValue"]),
                createVNode(_component_el_button, { onClick: loadRegistrations }, {
                  default: withCtx(() => [...(_cache[34] || (_cache[34] = [
                    createTextVNode("查询", -1 /* CACHED */)
                  ]))]),
                  _: 1 /* STABLE */
                }),
                _cache[36] || (_cache[36] = createBaseVNode("div", { class: "spacer" }, null, -1 /* CACHED */)),
                createVNode(_component_el_button, {
                  type: "primary",
                  plain: "",
                  icon: unref(plus_default),
                  onClick: _cache[7] || (_cache[7] = $event => (openRegister()))
                }, {
                  default: withCtx(() => [...(_cache[35] || (_cache[35] = [
                    createTextVNode("现场挂号", -1 /* CACHED */)
                  ]))]),
                  _: 1 /* STABLE */
                }, 8 /* PROPS */, ["icon"])
              ]),
              withDirectives((openBlock(), createBlock(_component_el_table, {
                data: registrations.value,
                stripe: "",
                "empty-text": "当日暂无挂号"
              }, {
                default: withCtx(() => [
                  createVNode(_component_el_table_column, {
                    prop: "queueNo",
                    label: "序号",
                    width: "70",
                    align: "center"
                  }),
                  createVNode(_component_el_table_column, {
                    prop: "regNo",
                    label: "挂号号",
                    width: "150"
                  }),
                  createVNode(_component_el_table_column, {
                    prop: "patientName",
                    label: "患者",
                    width: "100"
                  }),
                  createVNode(_component_el_table_column, {
                    label: "性别 / 年龄",
                    width: "105"
                  }, {
                    default: withCtx(({ row }) => [
                      createTextVNode(toDisplayString(row.gender === 'M' ? '男' : '女') + " / " + toDisplayString(row.age ?? '-'), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    prop: "deptName",
                    label: "科室",
                    width: "110"
                  }),
                  createVNode(_component_el_table_column, {
                    prop: "doctorName",
                    label: "接诊医生",
                    width: "110"
                  }),
                  createVNode(_component_el_table_column, {
                    label: "类型",
                    width: "90"
                  }, {
                    default: withCtx(({ row }) => [
                      createVNode(_component_el_tag, {
                        size: "small",
                        type: row.visitType === 'EXPERT' ? 'warning' : 'info',
                        effect: "plain"
                      }, {
                        default: withCtx(() => [
                          createTextVNode(toDisplayString(row.visitType === 'EXPERT' ? '专家' : '普通'), 1 /* TEXT */)
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["type"])
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "分诊",
                    width: "80",
                    align: "center"
                  }, {
                    default: withCtx(({ row }) => [
                      (row.triageLevel)
                        ? (openBlock(), createElementBlock("span", {
                            key: 0,
                            class: normalizeClass(['tri', 'tri-' + row.triageLevel])
                          }, toDisplayString(row.triageLevel) + " 级", 3 /* TEXT, CLASS */))
                        : (openBlock(), createElementBlock("span", _hoisted_8, "-"))
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "挂号费",
                    width: "100"
                  }, {
                    default: withCtx(({ row }) => [
                      createTextVNode("¥" + toDisplayString(money(row.regFee)), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "状态",
                    width: "100"
                  }, {
                    default: withCtx(({ row }) => [
                      createVNode(_component_el_tag, {
                        type: statusType(row.status),
                        size: "small",
                        effect: "light"
                      }, {
                        default: withCtx(() => [
                          createTextVNode(toDisplayString(statusText(row.status)), 1 /* TEXT */)
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["type"])
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "操作",
                    width: "120",
                    fixed: "right"
                  }, {
                    default: withCtx(({ row }) => [
                      (row.status === 'WAITING')
                        ? (openBlock(), createBlock(_component_el_button, {
                            key: 0,
                            link: "",
                            type: "danger",
                            onClick: $event => (cancelReg(row))
                          }, {
                            default: withCtx(() => [...(_cache[37] || (_cache[37] = [
                              createTextVNode("取消挂号", -1 /* CACHED */)
                            ]))]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"]))
                        : (openBlock(), createElementBlock("span", _hoisted_9, "—"))
                    ]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["data"])), [
                [_directive_loading, loadingRegs.value]
              ]),
              createBaseVNode("div", _hoisted_10, [
                createVNode(_component_el_pagination, {
                  "current-page": regQuery.page,
                  "onUpdate:currentPage": _cache[8] || (_cache[8] = $event => ((regQuery.page) = $event)),
                  "page-size": regQuery.size,
                  "onUpdate:pageSize": _cache[9] || (_cache[9] = $event => ((regQuery.size) = $event)),
                  total: regTotal.value,
                  "page-sizes": [10, 20, 50],
                  layout: "total, sizes, prev, pager, next",
                  onCurrentChange: loadRegistrations,
                  onSizeChange: loadRegistrations
                }, null, 8 /* PROPS */, ["current-page", "page-size", "total"])
              ])
            ])
          ]),
          _: 1 /* STABLE */
        })
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue"]),
    createCommentVNode(" 建档 "),
    createVNode(_component_el_dialog, {
      modelValue: patientDialog.value,
      "onUpdate:modelValue": _cache[20] || (_cache[20] = $event => ((patientDialog).value = $event)),
      title: editingPatient.value ? '编辑患者档案' : '新建患者档案',
      width: "640px",
      "destroy-on-close": ""
    }, {
      footer: withCtx(() => [
        createVNode(_component_el_button, {
          onClick: _cache[19] || (_cache[19] = $event => (patientDialog.value = false))
        }, {
          default: withCtx(() => [...(_cache[40] || (_cache[40] = [
            createTextVNode("取消", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }),
        createVNode(_component_el_button, {
          type: "primary",
          loading: savingPatient.value,
          onClick: savePatient
        }, {
          default: withCtx(() => [...(_cache[41] || (_cache[41] = [
            createTextVNode("保存", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["loading"])
      ]),
      default: withCtx(() => [
        createVNode(_component_el_form, {
          ref_key: "patientFormRef",
          ref: patientFormRef,
          model: patientForm,
          rules: patientRules,
          "label-width": "92px"
        }, {
          default: withCtx(() => [
            createBaseVNode("div", _hoisted_11, [
              createVNode(_component_el_form_item, {
                label: "姓名",
                prop: "name"
              }, {
                default: withCtx(() => [
                  createVNode(_component_el_input, {
                    modelValue: patientForm.name,
                    "onUpdate:modelValue": _cache[11] || (_cache[11] = $event => ((patientForm.name) = $event)),
                    maxlength: "64"
                  }, null, 8 /* PROPS */, ["modelValue"])
                ]),
                _: 1 /* STABLE */
              }),
              createVNode(_component_el_form_item, {
                label: "性别",
                prop: "gender"
              }, {
                default: withCtx(() => [
                  createVNode(_component_el_radio_group, {
                    modelValue: patientForm.gender,
                    "onUpdate:modelValue": _cache[12] || (_cache[12] = $event => ((patientForm.gender) = $event))
                  }, {
                    default: withCtx(() => [
                      createVNode(_component_el_radio, { value: "M" }, {
                        default: withCtx(() => [...(_cache[38] || (_cache[38] = [
                          createTextVNode("男", -1 /* CACHED */)
                        ]))]),
                        _: 1 /* STABLE */
                      }),
                      createVNode(_component_el_radio, { value: "F" }, {
                        default: withCtx(() => [...(_cache[39] || (_cache[39] = [
                          createTextVNode("女", -1 /* CACHED */)
                        ]))]),
                        _: 1 /* STABLE */
                      })
                    ]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["modelValue"])
                ]),
                _: 1 /* STABLE */
              }),
              createVNode(_component_el_form_item, { label: "出生日期" }, {
                default: withCtx(() => [
                  createVNode(_component_el_date_picker, {
                    modelValue: patientForm.birthDate,
                    "onUpdate:modelValue": _cache[13] || (_cache[13] = $event => ((patientForm.birthDate) = $event)),
                    type: "date",
                    "value-format": "YYYY-MM-DD",
                    style: {"width":"100%"}
                  }, null, 8 /* PROPS */, ["modelValue"])
                ]),
                _: 1 /* STABLE */
              }),
              createVNode(_component_el_form_item, {
                label: "身份证号",
                prop: "idCard"
              }, {
                default: withCtx(() => [
                  createVNode(_component_el_input, {
                    modelValue: patientForm.idCard,
                    "onUpdate:modelValue": _cache[14] || (_cache[14] = $event => ((patientForm.idCard) = $event)),
                    maxlength: "18",
                    placeholder: editingPatient.value ? '留空则不修改' : '15 或 18 位'
                  }, null, 8 /* PROPS */, ["modelValue", "placeholder"])
                ]),
                _: 1 /* STABLE */
              }),
              createVNode(_component_el_form_item, { label: "手机号" }, {
                default: withCtx(() => [
                  createVNode(_component_el_input, {
                    modelValue: patientForm.phone,
                    "onUpdate:modelValue": _cache[15] || (_cache[15] = $event => ((patientForm.phone) = $event)),
                    maxlength: "32",
                    placeholder: editingPatient.value ? '留空则不修改' : ''
                  }, null, 8 /* PROPS */, ["modelValue", "placeholder"])
                ]),
                _: 1 /* STABLE */
              }),
              createVNode(_component_el_form_item, { label: "医保人员编号" }, {
                default: withCtx(() => [
                  createVNode(_component_el_input, {
                    modelValue: patientForm.insuranceNo,
                    "onUpdate:modelValue": _cache[16] || (_cache[16] = $event => ((patientForm.insuranceNo) = $event)),
                    maxlength: "64",
                    placeholder: editingPatient.value ? '留空则不修改' : '医保结算必填'
                  }, null, 8 /* PROPS */, ["modelValue", "placeholder"])
                ]),
                _: 1 /* STABLE */
              }),
              createVNode(_component_el_form_item, { label: "社保卡号" }, {
                default: withCtx(() => [
                  createVNode(_component_el_input, {
                    modelValue: patientForm.cardNo,
                    "onUpdate:modelValue": _cache[17] || (_cache[17] = $event => ((patientForm.cardNo) = $event)),
                    maxlength: "64",
                    placeholder: editingPatient.value ? '留空则不修改' : ''
                  }, null, 8 /* PROPS */, ["modelValue", "placeholder"])
                ]),
                _: 1 /* STABLE */
              }),
              createVNode(_component_el_form_item, {
                label: "地址",
                class: "full"
              }, {
                default: withCtx(() => [
                  createVNode(_component_el_input, {
                    modelValue: patientForm.address,
                    "onUpdate:modelValue": _cache[18] || (_cache[18] = $event => ((patientForm.address) = $event)),
                    maxlength: "255"
                  }, null, 8 /* PROPS */, ["modelValue"])
                ]),
                _: 1 /* STABLE */
              })
            ]),
            (!editingPatient.value)
              ? (openBlock(), createBlock(_component_el_alert, {
                  key: 0,
                  type: "info",
                  closable: false,
                  "show-icon": "",
                  title: "身份证号、手机号、医保编号将使用 AES-256-GCM 加密存储，并建立 HMAC 盲索引用于精确查询。"
                }))
              : createCommentVNode("v-if", true)
          ]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["model"])
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue", "title"]),
    createCommentVNode(" 挂号 "),
    createVNode(_component_el_dialog, {
      modelValue: registerDialog.value,
      "onUpdate:modelValue": _cache[26] || (_cache[26] = $event => ((registerDialog).value = $event)),
      title: "门诊挂号",
      width: "560px",
      "destroy-on-close": ""
    }, {
      footer: withCtx(() => [
        createVNode(_component_el_button, {
          onClick: _cache[25] || (_cache[25] = $event => (registerDialog.value = false))
        }, {
          default: withCtx(() => [...(_cache[46] || (_cache[46] = [
            createTextVNode("取消", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }),
        createVNode(_component_el_button, {
          type: "primary",
          loading: savingReg.value,
          onClick: saveRegistration
        }, {
          default: withCtx(() => [...(_cache[47] || (_cache[47] = [
            createTextVNode("确认挂号", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["loading"])
      ]),
      default: withCtx(() => [
        (selectedPatient.value)
          ? (openBlock(), createElementBlock("div", _hoisted_12, [
              createBaseVNode("div", _hoisted_13, toDisplayString(selectedPatient.value.name?.slice(0, 1)), 1 /* TEXT */),
              createBaseVNode("div", null, [
                createBaseVNode("strong", null, toDisplayString(selectedPatient.value.name), 1 /* TEXT */),
                createBaseVNode("span", null, toDisplayString(selectedPatient.value.gender === 'M' ? '男' : '女') + " · " + toDisplayString(selectedPatient.value.age ?? '-') + " 岁 · " + toDisplayString(selectedPatient.value.patientNo), 1 /* TEXT */)
              ]),
              (selectedPatient.value.insuranceNo && selectedPatient.value.insuranceNo !== '-')
                ? (openBlock(), createBlock(_component_el_tag, {
                    key: 0,
                    type: "success",
                    effect: "plain",
                    size: "small"
                  }, {
                    default: withCtx(() => [...(_cache[42] || (_cache[42] = [
                      createTextVNode("医保", -1 /* CACHED */)
                    ]))]),
                    _: 1 /* STABLE */
                  }))
                : (openBlock(), createBlock(_component_el_tag, {
                    key: 1,
                    type: "info",
                    effect: "plain",
                    size: "small"
                  }, {
                    default: withCtx(() => [...(_cache[43] || (_cache[43] = [
                      createTextVNode("自费", -1 /* CACHED */)
                    ]))]),
                    _: 1 /* STABLE */
                  }))
            ]))
          : createCommentVNode("v-if", true),
        createVNode(_component_el_form, {
          ref_key: "registerFormRef",
          ref: registerFormRef,
          model: registerForm,
          rules: registerRules,
          "label-width": "86px"
        }, {
          default: withCtx(() => [
            createVNode(_component_el_form_item, {
              label: "就诊科室",
              prop: "deptId"
            }, {
              default: withCtx(() => [
                createVNode(_component_el_select, {
                  modelValue: registerForm.deptId,
                  "onUpdate:modelValue": _cache[21] || (_cache[21] = $event => ((registerForm.deptId) = $event)),
                  placeholder: "请选择科室",
                  style: {"width":"100%"},
                  onChange: onDeptChange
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
            createVNode(_component_el_form_item, { label: "接诊医生" }, {
              default: withCtx(() => [
                createVNode(_component_el_select, {
                  modelValue: registerForm.doctorId,
                  "onUpdate:modelValue": _cache[22] || (_cache[22] = $event => ((registerForm.doctorId) = $event)),
                  placeholder: "可不指定，由科室分配",
                  clearable: "",
                  style: {"width":"100%"}
                }, {
                  default: withCtx(() => [
                    (openBlock(true), createElementBlock(Fragment, null, renderList(doctorOptions.value, (d) => {
                      return (openBlock(), createBlock(_component_el_option, {
                        key: d.id,
                        label: `${d.realName}（${d.deptName || '本科室'}）`,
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
              label: "挂号类型",
              prop: "visitType"
            }, {
              default: withCtx(() => [
                createVNode(_component_el_radio_group, {
                  modelValue: registerForm.visitType,
                  "onUpdate:modelValue": _cache[23] || (_cache[23] = $event => ((registerForm.visitType) = $event))
                }, {
                  default: withCtx(() => [
                    createVNode(_component_el_radio, { value: "GENERAL" }, {
                      default: withCtx(() => [...(_cache[44] || (_cache[44] = [
                        createTextVNode("普通门诊", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    }),
                    createVNode(_component_el_radio, { value: "EXPERT" }, {
                      default: withCtx(() => [...(_cache[45] || (_cache[45] = [
                        createTextVNode("专家门诊", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    })
                  ]),
                  _: 1 /* STABLE */
                }, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, { label: "主诉" }, {
              default: withCtx(() => [
                createVNode(_component_el_input, {
                  modelValue: registerForm.chiefComplaint,
                  "onUpdate:modelValue": _cache[24] || (_cache[24] = $event => ((registerForm.chiefComplaint) = $event)),
                  type: "textarea",
                  rows: 3,
                  maxlength: "255",
                  "show-word-limit": "",
                  placeholder: "患者主要症状、持续时间等"
                }, null, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            })
          ]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["model"]),
        createVNode(_component_el_alert, {
          type: "warning",
          closable: false,
          "show-icon": "",
          title: "挂号费在挂号时收取，退号仅限候诊状态；挂号完成后进入分诊与医生站队列。"
        })
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue"])
  ]))
}
}

};
const PatientRegistrationView = /*#__PURE__*/_export_sfc(_sfc_main, [['__scopeId',"data-v-a56308f3"]]);

export { PatientRegistrationView as default };
