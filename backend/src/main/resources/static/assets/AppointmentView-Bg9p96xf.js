import { k as ref, l as onMounted, L as openBlock, M as createElementBlock, P as createBaseVNode, a0 as createVNode, W as withCtx, u as unref, O as createBlock, Z as createCommentVNode, ak as resolveComponent, p as reactive, al as resolveDirective, _ as createTextVNode, F as Fragment, ad as renderList, ar as withKeys, X as withDirectives, $ as toDisplayString, S as normalizeClass } from './vendor-Cx_Di7v0.js';
import { r as refresh_default, p as plus_default, a as ElMessage, b as ElMessageBox } from './element-BlNxAkiw.js';
import { h as http } from './http-CvOapnSF.js';
import { _ as _export_sfc, b as can } from './index-BdzFTMWP.js';

const _hoisted_1 = { class: "page" };
const _hoisted_2 = { class: "page-head" };
const _hoisted_3 = { class: "head-actions" };
const _hoisted_4 = { class: "panel" };
const _hoisted_5 = { class: "toolbar" };
const _hoisted_6 = { class: "sub-text" };
const _hoisted_7 = { class: "sub-text" };
const _hoisted_8 = { key: 0 };
const _hoisted_9 = {
  key: 1,
  class: "sub-text"
};
const _hoisted_10 = {
  key: 2,
  class: "sub-text"
};
const _hoisted_11 = { class: "pager" };
const _hoisted_12 = { class: "panel" };
const _hoisted_13 = { class: "toolbar" };
const _hoisted_14 = { class: "sub-text" };
const _hoisted_15 = { class: "sub-text" };


const _sfc_main = {
  __name: 'AppointmentView',
  setup(__props) {

const tab = ref('appointments');
const today = localDate();

function localDate(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`
}

const statusOptions = [
  { value: 'BOOKED', label: '已预约' },
  { value: 'CHECKED_IN', label: '已签到' },
  { value: 'CANCELLED', label: '已取消' },
  { value: 'COMPLETED', label: '已完成' }
];
const statusLabel = (s) => statusOptions.find((x) => x.value === s)?.label || s;
const statusType = (s) => ({ BOOKED: 'primary', CHECKED_IN: 'success', CANCELLED: 'info', COMPLETED: 'success' }[s] || 'info');

const appointments = ref([]);
const apptTotal = ref(0);
const loadingAppts = ref(false);
const apptQuery = reactive({ page: 1, size: 20, date: today, status: '', keyword: '' });

const schedules = ref([]);
const loadingSchedules = ref(false);
const scheduleFrom = ref(today);
const scheduleTo = ref(addDays(today, 7));
const scheduleDeptId = ref(null);
const departments = ref([]);

const scheduleDialog = ref(false);
const savingSchedule = ref(false);
const dialogDoctors = ref([]);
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
});

const slotDrawer = ref(false);
const slotList = ref([]);
const slotTitle = ref('号源');

onMounted(async () => {
  await loadDepartments();
  await Promise.all([loadAppointments(), loadSchedules()]);
});

function addDays(date, days) {
  const d = new Date(`${date}T00:00:00`);
  d.setDate(d.getDate() + days);
  return localDate(d)
}

function onTab(name) {
  if (name === 'appointments') loadAppointments();
  else loadSchedules();
}

async function loadDepartments() {
  try {
    departments.value = await http.get('/options/departments');
  } catch (e) {
    ElMessage.error(e.message);
  }
}

async function loadAppointments() {
  loadingAppts.value = true;
  try {
    const result = await http.get('/appointments', {
      page: apptQuery.page,
      size: apptQuery.size,
      date: apptQuery.date || undefined,
      status: apptQuery.status || undefined,
      keyword: apptQuery.keyword || undefined
    });
    appointments.value = result.records;
    apptTotal.value = result.total;
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    loadingAppts.value = false;
  }
}

async function loadSchedules() {
  loadingSchedules.value = true;
  try {
    schedules.value = await http.get('/schedules', {
      from: scheduleFrom.value || undefined,
      to: scheduleTo.value || undefined,
      deptId: scheduleDeptId.value || undefined
    });
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    loadingSchedules.value = false;
  }
}

async function refreshAll() {
  await Promise.all([loadAppointments(), loadSchedules()]);
}

async function checkIn(row) {
  await ElMessageBox.confirm(
    `确认为 ${row.patientName} 签到并生成挂号单？签到后按窗口已收挂号费处理。`,
    '签到转挂号',
    { type: 'warning' }
  );
  try {
    await http.post(`/appointments/${row.id}/check-in`);
    ElMessage.success('签到成功，已生成挂号单');
    await loadAppointments();
  } catch (e) {
    ElMessage.error(e.message);
  }
}

async function cancelAppointment(row) {
  const { value } = await ElMessageBox.prompt('请填写取消原因', '取消预约', {
    inputValue: '患者临时取消',
    inputValidator: (v) => (v && v.trim() ? true : '请填写原因')
  });
  try {
    await http.post(`/appointments/${row.id}/cancel`, { reason: value });
    ElMessage.success('预约已取消，号源已释放');
    await loadAppointments();
    await loadSchedules();
  } catch (e) {
    ElMessage.error(e.message);
  }
}

async function openSchedule() {
  scheduleForm.deptId = null;
  scheduleForm.doctorId = null;
  scheduleForm.date = today;
  scheduleForm.period = 'AM';
  scheduleForm.startTime = '08:00:00';
  scheduleForm.endTime = '12:00:00';
  scheduleForm.slotMinutes = 15;
  scheduleForm.capacity = 1;
  scheduleForm.visitType = 'GENERAL';
  dialogDoctors.value = [];
  scheduleDialog.value = true;
}

async function onDeptChange(deptId) {
  scheduleForm.doctorId = null;
  dialogDoctors.value = deptId ? await http.get('/options/doctors', { deptId }) : [];
}

async function saveSchedule() {
  if (!scheduleForm.deptId || !scheduleForm.doctorId || !scheduleForm.date) {
    ElMessage.warning('请选择科室、医生和日期');
    return
  }
  savingSchedule.value = true;
  try {
    await http.post('/schedules', scheduleForm);
    ElMessage.success('排班已创建，号源已生成');
    scheduleDialog.value = false;
    await loadSchedules();
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    savingSchedule.value = false;
  }
}

async function openSlots(row) {
  slotTitle.value = `${row.doctorName} · ${row.date} ${row.period === 'AM' ? '上午' : '下午'}`;
  slotList.value = await http.get(`/schedules/${row.id}/slots`);
  slotDrawer.value = true;
}

async function closeSchedule(row) {
  await ElMessageBox.confirm('停诊后该排班不再接受新预约，已预约患者不受影响。', '确认停诊', { type: 'warning' });
  try {
    await http.post(`/schedules/${row.id}/close`);
    ElMessage.success('已停诊');
    await loadSchedules();
  } catch (e) {
    ElMessage.error(e.message);
  }
}

return (_ctx, _cache) => {
  const _component_el_button = resolveComponent("el-button");
  const _component_el_date_picker = resolveComponent("el-date-picker");
  const _component_el_option = resolveComponent("el-option");
  const _component_el_select = resolveComponent("el-select");
  const _component_el_input = resolveComponent("el-input");
  const _component_el_table_column = resolveComponent("el-table-column");
  const _component_el_tag = resolveComponent("el-tag");
  const _component_el_table = resolveComponent("el-table");
  const _component_el_pagination = resolveComponent("el-pagination");
  const _component_el_tab_pane = resolveComponent("el-tab-pane");
  const _component_el_tabs = resolveComponent("el-tabs");
  const _component_el_form_item = resolveComponent("el-form-item");
  const _component_el_radio_button = resolveComponent("el-radio-button");
  const _component_el_radio_group = resolveComponent("el-radio-group");
  const _component_el_time_picker = resolveComponent("el-time-picker");
  const _component_el_input_number = resolveComponent("el-input-number");
  const _component_el_form = resolveComponent("el-form");
  const _component_el_dialog = resolveComponent("el-dialog");
  const _component_el_drawer = resolveComponent("el-drawer");
  const _directive_loading = resolveDirective("loading");

  return (openBlock(), createElementBlock("div", _hoisted_1, [
    createBaseVNode("div", _hoisted_2, [
      _cache[24] || (_cache[24] = createBaseVNode("div", null, [
        createBaseVNode("h1", { class: "page-title" }, "预约管理"),
        createBaseVNode("p", { class: "page-sub" }, "医生排班、号源与线上预约签到；预约只锁号，到院窗口缴费取号")
      ], -1 /* CACHED */)),
      createBaseVNode("div", _hoisted_3, [
        createVNode(_component_el_button, {
          icon: unref(refresh_default),
          onClick: refreshAll
        }, {
          default: withCtx(() => [...(_cache[22] || (_cache[22] = [
            createTextVNode("刷新", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["icon"]),
        (unref(can)('appointment:manage'))
          ? (openBlock(), createBlock(_component_el_button, {
              key: 0,
              type: "primary",
              icon: unref(plus_default),
              onClick: _cache[0] || (_cache[0] = $event => (openSchedule()))
            }, {
              default: withCtx(() => [...(_cache[23] || (_cache[23] = [
                createTextVNode("新增排班", -1 /* CACHED */)
              ]))]),
              _: 1 /* STABLE */
            }, 8 /* PROPS */, ["icon"]))
          : createCommentVNode("v-if", true)
      ])
    ]),
    createVNode(_component_el_tabs, {
      modelValue: tab.value,
      "onUpdate:modelValue": _cache[9] || (_cache[9] = $event => ((tab).value = $event)),
      onTabChange: onTab
    }, {
      default: withCtx(() => [
        createVNode(_component_el_tab_pane, {
          label: "预约签到",
          name: "appointments"
        }, {
          default: withCtx(() => [
            createBaseVNode("section", _hoisted_4, [
              createBaseVNode("div", _hoisted_5, [
                createVNode(_component_el_date_picker, {
                  modelValue: apptQuery.date,
                  "onUpdate:modelValue": _cache[1] || (_cache[1] = $event => ((apptQuery.date) = $event)),
                  type: "date",
                  "value-format": "YYYY-MM-DD",
                  placeholder: "就诊日期",
                  style: {"width":"150px"},
                  onChange: loadAppointments
                }, null, 8 /* PROPS */, ["modelValue"]),
                createVNode(_component_el_select, {
                  modelValue: apptQuery.status,
                  "onUpdate:modelValue": _cache[2] || (_cache[2] = $event => ((apptQuery.status) = $event)),
                  placeholder: "全部状态",
                  clearable: "",
                  style: {"width":"130px"},
                  onChange: loadAppointments
                }, {
                  default: withCtx(() => [
                    (openBlock(), createElementBlock(Fragment, null, renderList(statusOptions, (s) => {
                      return createVNode(_component_el_option, {
                        key: s.value,
                        label: s.label,
                        value: s.value
                      }, null, 8 /* PROPS */, ["label", "value"])
                    }), 64 /* STABLE_FRAGMENT */))
                  ]),
                  _: 1 /* STABLE */
                }, 8 /* PROPS */, ["modelValue"]),
                createVNode(_component_el_input, {
                  modelValue: apptQuery.keyword,
                  "onUpdate:modelValue": _cache[3] || (_cache[3] = $event => ((apptQuery.keyword) = $event)),
                  placeholder: "预约号 / 患者 / 手机",
                  clearable: "",
                  style: {"width":"220px"},
                  onKeyup: withKeys(loadAppointments, ["enter"]),
                  onClear: loadAppointments
                }, null, 8 /* PROPS */, ["modelValue"]),
                createVNode(_component_el_button, { onClick: loadAppointments }, {
                  default: withCtx(() => [...(_cache[25] || (_cache[25] = [
                    createTextVNode("查询", -1 /* CACHED */)
                  ]))]),
                  _: 1 /* STABLE */
                })
              ]),
              withDirectives((openBlock(), createBlock(_component_el_table, {
                data: appointments.value,
                stripe: "",
                "empty-text": "暂无预约"
              }, {
                default: withCtx(() => [
                  createVNode(_component_el_table_column, {
                    prop: "appointmentNo",
                    label: "预约号",
                    width: "165"
                  }),
                  createVNode(_component_el_table_column, {
                    label: "患者",
                    "min-width": "130"
                  }, {
                    default: withCtx(({ row }) => [
                      createBaseVNode("strong", null, toDisplayString(row.patientName), 1 /* TEXT */),
                      createBaseVNode("div", _hoisted_6, toDisplayString(row.patientPhone), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "医生 / 科室",
                    "min-width": "140"
                  }, {
                    default: withCtx(({ row }) => [
                      createBaseVNode("div", null, toDisplayString(row.doctorName), 1 /* TEXT */),
                      createBaseVNode("div", _hoisted_7, toDisplayString(row.deptName), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "就诊时间",
                    width: "150"
                  }, {
                    default: withCtx(({ row }) => [
                      createTextVNode(toDisplayString(row.date) + " " + toDisplayString((row.time || '').slice(0, 5)), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "来源",
                    width: "90"
                  }, {
                    default: withCtx(({ row }) => [
                      createVNode(_component_el_tag, {
                        size: "small",
                        effect: "plain"
                      }, {
                        default: withCtx(() => [
                          createTextVNode(toDisplayString(row.source === 'MINIPROGRAM' ? '小程序' : '窗口'), 1 /* TEXT */)
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1024 /* DYNAMIC_SLOTS */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "状态",
                    width: "100"
                  }, {
                    default: withCtx(({ row }) => [
                      createVNode(_component_el_tag, {
                        size: "small",
                        type: statusType(row.status)
                      }, {
                        default: withCtx(() => [
                          createTextVNode(toDisplayString(statusLabel(row.status)), 1 /* TEXT */)
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["type"])
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "挂号单",
                    width: "150"
                  }, {
                    default: withCtx(({ row }) => [
                      (row.registrationId)
                        ? (openBlock(), createElementBlock("span", _hoisted_8, "#" + toDisplayString(row.registrationId), 1 /* TEXT */))
                        : (openBlock(), createElementBlock("span", _hoisted_9, "未签到"))
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "操作",
                    width: "170",
                    fixed: "right"
                  }, {
                    default: withCtx(({ row }) => [
                      (row.status === 'BOOKED' && row.date === unref(today) && unref(can)('appointment:checkin'))
                        ? (openBlock(), createBlock(_component_el_button, {
                            key: 0,
                            link: "",
                            type: "primary",
                            onClick: $event => (checkIn(row))
                          }, {
                            default: withCtx(() => [...(_cache[26] || (_cache[26] = [
                              createTextVNode("签到转挂号", -1 /* CACHED */)
                            ]))]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"]))
                        : createCommentVNode("v-if", true),
                      (row.status === 'BOOKED' && unref(can)('appointment:manage'))
                        ? (openBlock(), createBlock(_component_el_button, {
                            key: 1,
                            link: "",
                            type: "danger",
                            onClick: $event => (cancelAppointment(row))
                          }, {
                            default: withCtx(() => [...(_cache[27] || (_cache[27] = [
                              createTextVNode("取消", -1 /* CACHED */)
                            ]))]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"]))
                        : createCommentVNode("v-if", true),
                      (row.status !== 'BOOKED')
                        ? (openBlock(), createElementBlock("span", _hoisted_10, "—"))
                        : createCommentVNode("v-if", true)
                    ]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["data"])), [
                [_directive_loading, loadingAppts.value]
              ]),
              createBaseVNode("div", _hoisted_11, [
                createVNode(_component_el_pagination, {
                  "current-page": apptQuery.page,
                  "onUpdate:currentPage": _cache[4] || (_cache[4] = $event => ((apptQuery.page) = $event)),
                  "page-size": apptQuery.size,
                  "onUpdate:pageSize": _cache[5] || (_cache[5] = $event => ((apptQuery.size) = $event)),
                  total: apptTotal.value,
                  layout: "total, prev, pager, next",
                  onCurrentChange: loadAppointments
                }, null, 8 /* PROPS */, ["current-page", "page-size", "total"])
              ])
            ])
          ]),
          _: 1 /* STABLE */
        }),
        createVNode(_component_el_tab_pane, {
          label: "医生排班",
          name: "schedules"
        }, {
          default: withCtx(() => [
            createBaseVNode("section", _hoisted_12, [
              createBaseVNode("div", _hoisted_13, [
                createVNode(_component_el_date_picker, {
                  modelValue: scheduleFrom.value,
                  "onUpdate:modelValue": _cache[6] || (_cache[6] = $event => ((scheduleFrom).value = $event)),
                  type: "date",
                  "value-format": "YYYY-MM-DD",
                  placeholder: "开始日期",
                  style: {"width":"150px"},
                  onChange: loadSchedules
                }, null, 8 /* PROPS */, ["modelValue"]),
                _cache[29] || (_cache[29] = createBaseVNode("span", { class: "range-sep" }, "至", -1 /* CACHED */)),
                createVNode(_component_el_date_picker, {
                  modelValue: scheduleTo.value,
                  "onUpdate:modelValue": _cache[7] || (_cache[7] = $event => ((scheduleTo).value = $event)),
                  type: "date",
                  "value-format": "YYYY-MM-DD",
                  placeholder: "结束日期",
                  style: {"width":"150px"},
                  onChange: loadSchedules
                }, null, 8 /* PROPS */, ["modelValue"]),
                createVNode(_component_el_select, {
                  modelValue: scheduleDeptId.value,
                  "onUpdate:modelValue": _cache[8] || (_cache[8] = $event => ((scheduleDeptId).value = $event)),
                  placeholder: "全部科室",
                  clearable: "",
                  style: {"width":"140px"},
                  onChange: loadSchedules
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
                createVNode(_component_el_button, { onClick: loadSchedules }, {
                  default: withCtx(() => [...(_cache[28] || (_cache[28] = [
                    createTextVNode("查询", -1 /* CACHED */)
                  ]))]),
                  _: 1 /* STABLE */
                })
              ]),
              withDirectives((openBlock(), createBlock(_component_el_table, {
                data: schedules.value,
                stripe: "",
                "empty-text": "该时间段暂无排班"
              }, {
                default: withCtx(() => [
                  createVNode(_component_el_table_column, {
                    label: "日期",
                    width: "120"
                  }, {
                    default: withCtx(({ row }) => [
                      createTextVNode(toDisplayString(row.date), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "时段",
                    width: "90"
                  }, {
                    default: withCtx(({ row }) => [
                      createTextVNode(toDisplayString(row.period === 'AM' ? '上午' : '下午'), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "医生",
                    "min-width": "120"
                  }, {
                    default: withCtx(({ row }) => [
                      createBaseVNode("strong", null, toDisplayString(row.doctorName), 1 /* TEXT */),
                      createBaseVNode("div", _hoisted_14, toDisplayString(row.deptName), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "诊间时间",
                    width: "130"
                  }, {
                    default: withCtx(({ row }) => [
                      createTextVNode(toDisplayString((row.startTime || '').slice(0, 5)) + " - " + toDisplayString((row.endTime || '').slice(0, 5)), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "号源",
                    width: "120"
                  }, {
                    default: withCtx(({ row }) => [
                      createBaseVNode("span", {
                        class: normalizeClass({ 'text-danger': row.availableSlots === 0 })
                      }, toDisplayString(row.availableSlots), 3 /* TEXT, CLASS */),
                      createBaseVNode("span", _hoisted_15, " / " + toDisplayString(row.totalSlots), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "号别",
                    width: "90"
                  }, {
                    default: withCtx(({ row }) => [
                      createTextVNode(toDisplayString(row.visitType === 'EXPERT' ? '专家号' : '普通号'), 1 /* TEXT */)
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
                        type: row.status === 'OPEN' ? 'success' : 'info'
                      }, {
                        default: withCtx(() => [
                          createTextVNode(toDisplayString(row.status === 'OPEN' ? '开放' : '停诊'), 1 /* TEXT */)
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["type"])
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
                        onClick: $event => (openSlots(row))
                      }, {
                        default: withCtx(() => [...(_cache[30] || (_cache[30] = [
                          createTextVNode("查看号源", -1 /* CACHED */)
                        ]))]),
                        _: 1 /* STABLE */
                      }, 8 /* PROPS */, ["onClick"]),
                      (row.status === 'OPEN' && unref(can)('appointment:manage'))
                        ? (openBlock(), createBlock(_component_el_button, {
                            key: 0,
                            link: "",
                            type: "danger",
                            onClick: $event => (closeSchedule(row))
                          }, {
                            default: withCtx(() => [...(_cache[31] || (_cache[31] = [
                              createTextVNode("停诊", -1 /* CACHED */)
                            ]))]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"]))
                        : createCommentVNode("v-if", true)
                    ]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["data"])), [
                [_directive_loading, loadingSchedules.value]
              ])
            ])
          ]),
          _: 1 /* STABLE */
        })
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue"]),
    createVNode(_component_el_dialog, {
      modelValue: scheduleDialog.value,
      "onUpdate:modelValue": _cache[20] || (_cache[20] = $event => ((scheduleDialog).value = $event)),
      title: "新增医生排班",
      width: "560px",
      "destroy-on-close": ""
    }, {
      footer: withCtx(() => [
        createVNode(_component_el_button, {
          onClick: _cache[19] || (_cache[19] = $event => (scheduleDialog.value = false))
        }, {
          default: withCtx(() => [...(_cache[39] || (_cache[39] = [
            createTextVNode("取消", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }),
        createVNode(_component_el_button, {
          type: "primary",
          loading: savingSchedule.value,
          onClick: saveSchedule
        }, {
          default: withCtx(() => [...(_cache[40] || (_cache[40] = [
            createTextVNode("创建排班", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["loading"])
      ]),
      default: withCtx(() => [
        createVNode(_component_el_form, {
          model: scheduleForm,
          "label-width": "96px"
        }, {
          default: withCtx(() => [
            createVNode(_component_el_form_item, { label: "科室" }, {
              default: withCtx(() => [
                createVNode(_component_el_select, {
                  modelValue: scheduleForm.deptId,
                  "onUpdate:modelValue": _cache[10] || (_cache[10] = $event => ((scheduleForm.deptId) = $event)),
                  placeholder: "选择科室",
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
            createVNode(_component_el_form_item, { label: "医生" }, {
              default: withCtx(() => [
                createVNode(_component_el_select, {
                  modelValue: scheduleForm.doctorId,
                  "onUpdate:modelValue": _cache[11] || (_cache[11] = $event => ((scheduleForm.doctorId) = $event)),
                  placeholder: "先选科室",
                  style: {"width":"100%"}
                }, {
                  default: withCtx(() => [
                    (openBlock(true), createElementBlock(Fragment, null, renderList(dialogDoctors.value, (d) => {
                      return (openBlock(), createBlock(_component_el_option, {
                        key: d.id,
                        label: d.realName,
                        value: d.id
                      }, null, 8 /* PROPS */, ["label", "value"]))
                    }), 128 /* KEYED_FRAGMENT */))
                  ]),
                  _: 1 /* STABLE */
                }, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, { label: "排班日期" }, {
              default: withCtx(() => [
                createVNode(_component_el_date_picker, {
                  modelValue: scheduleForm.date,
                  "onUpdate:modelValue": _cache[12] || (_cache[12] = $event => ((scheduleForm.date) = $event)),
                  type: "date",
                  "value-format": "YYYY-MM-DD",
                  style: {"width":"100%"}
                }, null, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, { label: "时段" }, {
              default: withCtx(() => [
                createVNode(_component_el_radio_group, {
                  modelValue: scheduleForm.period,
                  "onUpdate:modelValue": _cache[13] || (_cache[13] = $event => ((scheduleForm.period) = $event))
                }, {
                  default: withCtx(() => [
                    createVNode(_component_el_radio_button, { value: "AM" }, {
                      default: withCtx(() => [...(_cache[32] || (_cache[32] = [
                        createTextVNode("上午", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    }),
                    createVNode(_component_el_radio_button, { value: "PM" }, {
                      default: withCtx(() => [...(_cache[33] || (_cache[33] = [
                        createTextVNode("下午", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    })
                  ]),
                  _: 1 /* STABLE */
                }, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, { label: "起止时间" }, {
              default: withCtx(() => [
                createVNode(_component_el_time_picker, {
                  modelValue: scheduleForm.startTime,
                  "onUpdate:modelValue": _cache[14] || (_cache[14] = $event => ((scheduleForm.startTime) = $event)),
                  "value-format": "HH:mm:ss",
                  format: "HH:mm",
                  placeholder: "开始",
                  style: {"width":"46%"}
                }, null, 8 /* PROPS */, ["modelValue"]),
                _cache[34] || (_cache[34] = createBaseVNode("span", { class: "range-sep" }, "-", -1 /* CACHED */)),
                createVNode(_component_el_time_picker, {
                  modelValue: scheduleForm.endTime,
                  "onUpdate:modelValue": _cache[15] || (_cache[15] = $event => ((scheduleForm.endTime) = $event)),
                  "value-format": "HH:mm:ss",
                  format: "HH:mm",
                  placeholder: "结束",
                  style: {"width":"46%"}
                }, null, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, { label: "号源间隔" }, {
              default: withCtx(() => [
                createVNode(_component_el_input_number, {
                  modelValue: scheduleForm.slotMinutes,
                  "onUpdate:modelValue": _cache[16] || (_cache[16] = $event => ((scheduleForm.slotMinutes) = $event)),
                  min: 5,
                  max: 120,
                  step: 5
                }, null, 8 /* PROPS */, ["modelValue"]),
                _cache[35] || (_cache[35] = createBaseVNode("span", { class: "form-hint" }, "分钟 / 号", -1 /* CACHED */))
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, { label: "每号人数" }, {
              default: withCtx(() => [
                createVNode(_component_el_input_number, {
                  modelValue: scheduleForm.capacity,
                  "onUpdate:modelValue": _cache[17] || (_cache[17] = $event => ((scheduleForm.capacity) = $event)),
                  min: 1,
                  max: 50
                }, null, 8 /* PROPS */, ["modelValue"]),
                _cache[36] || (_cache[36] = createBaseVNode("span", { class: "form-hint" }, "默认 1 人", -1 /* CACHED */))
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, { label: "号别" }, {
              default: withCtx(() => [
                createVNode(_component_el_radio_group, {
                  modelValue: scheduleForm.visitType,
                  "onUpdate:modelValue": _cache[18] || (_cache[18] = $event => ((scheduleForm.visitType) = $event))
                }, {
                  default: withCtx(() => [
                    createVNode(_component_el_radio_button, { value: "GENERAL" }, {
                      default: withCtx(() => [...(_cache[37] || (_cache[37] = [
                        createTextVNode("普通号", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    }),
                    createVNode(_component_el_radio_button, { value: "EXPERT" }, {
                      default: withCtx(() => [...(_cache[38] || (_cache[38] = [
                        createTextVNode("专家号", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    })
                  ]),
                  _: 1 /* STABLE */
                }, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            })
          ]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["model"])
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue"]),
    createVNode(_component_el_drawer, {
      modelValue: slotDrawer.value,
      "onUpdate:modelValue": _cache[21] || (_cache[21] = $event => ((slotDrawer).value = $event)),
      title: slotTitle.value,
      size: "420px"
    }, {
      default: withCtx(() => [
        createVNode(_component_el_table, {
          data: slotList.value,
          stripe: "",
          "empty-text": "暂无号源"
        }, {
          default: withCtx(() => [
            createVNode(_component_el_table_column, {
              label: "时间",
              width: "110"
            }, {
              default: withCtx(({ row }) => [
                createTextVNode(toDisplayString((row.startTime || '').slice(0, 5)), 1 /* TEXT */)
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_table_column, {
              label: "已约 / 容量",
              width: "110"
            }, {
              default: withCtx(({ row }) => [
                createTextVNode(toDisplayString(row.booked) + " / " + toDisplayString(row.capacity), 1 /* TEXT */)
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_table_column, { label: "状态" }, {
              default: withCtx(({ row }) => [
                createVNode(_component_el_tag, {
                  size: "small",
                  type: row.status === 'OPEN' ? 'success' : row.status === 'FULL' ? 'warning' : 'info'
                }, {
                  default: withCtx(() => [
                    createTextVNode(toDisplayString(row.status === 'OPEN' ? '可预约' : row.status === 'FULL' ? '已约满' : '已关闭'), 1 /* TEXT */)
                  ]),
                  _: 2 /* DYNAMIC */
                }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["type"])
              ]),
              _: 1 /* STABLE */
            })
          ]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["data"])
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue", "title"])
  ]))
}
}

};
const AppointmentView = /*#__PURE__*/_export_sfc(_sfc_main, [['__scopeId',"data-v-44b64155"]]);

export { AppointmentView as default };
