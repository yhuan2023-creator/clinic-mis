import { r as refresh_default, p as plus_default, n as notebook_default, d as delete_default, a as ElMessage, b as ElMessageBox } from './element-BlNxAkiw.js';
import { _ as _export_sfc, b as can, a as auth } from './index-BdzFTMWP.js';
import { h as http } from './http-CvOapnSF.js';
import { k as ref, l as onMounted, L as openBlock, M as createElementBlock, P as createBaseVNode, $ as toDisplayString, u as unref, a0 as createVNode, X as withDirectives, F as Fragment, ad as renderList, O as createBlock, Z as createCommentVNode, W as withCtx, _ as createTextVNode, S as normalizeClass, ak as resolveComponent, al as resolveDirective, p as reactive, c as computed } from './vendor-Cx_Di7v0.js';

const _hoisted_1 = { class: "doctor-page" };
const _hoisted_2 = { class: "queue-panel" };
const _hoisted_3 = { class: "queue-head" };
const _hoisted_4 = { class: "queue-list" };
const _hoisted_5 = ["onClick"];
const _hoisted_6 = { class: "qc-top" };
const _hoisted_7 = { class: "qc-no" };
const _hoisted_8 = { class: "qc-meta" };
const _hoisted_9 = { class: "qc-complaint" };
const _hoisted_10 = { class: "qc-foot" };
const _hoisted_11 = { class: "muted small" };
const _hoisted_12 = ["onClick"];
const _hoisted_13 = { class: "qc-top" };
const _hoisted_14 = { class: "qc-no" };
const _hoisted_15 = { class: "qc-meta" };
const _hoisted_16 = { class: "qc-complaint" };
const _hoisted_17 = { class: "record-panel" };
const _hoisted_18 = {
  key: 0,
  class: "record-empty"
};
const _hoisted_19 = { class: "re-icon" };
const _hoisted_20 = { class: "record-head" };
const _hoisted_21 = { class: "rh-patient" };
const _hoisted_22 = { class: "rh-avatar" };
const _hoisted_23 = { class: "rh-name" };
const _hoisted_24 = { class: "rh-meta" };
const _hoisted_25 = { class: "rh-actions" };
const _hoisted_26 = { class: "record-body" };
const _hoisted_27 = { class: "record-grid" };
const _hoisted_28 = { class: "panel info-panel" };
const _hoisted_29 = { class: "info-rows" };
const _hoisted_30 = { class: "chief" };
const _hoisted_31 = {
  key: 0,
  class: "triage-box"
};
const _hoisted_32 = { class: "tb-head" };
const _hoisted_33 = { class: "muted small" };
const _hoisted_34 = { class: "tb-vitals" };
const _hoisted_35 = {
  key: 1,
  class: "muted small",
  style: {"margin-top":"12px"}
};
const _hoisted_36 = { class: "panel" };
const _hoisted_37 = { class: "diagnosis-list" };
const _hoisted_38 = { class: "di-code" };
const _hoisted_39 = { class: "di-main" };
const _hoisted_40 = { class: "panel" };
const _hoisted_41 = { class: "rx-head" };
const _hoisted_42 = { class: "rx-actions" };
const _hoisted_43 = { class: "amount" };
const _hoisted_44 = { class: "panel" };
const _hoisted_45 = { class: "rx-head" };
const _hoisted_46 = { class: "amount" };
const _hoisted_47 = { class: "lab-items" };
const _hoisted_48 = { class: "li-name" };
const _hoisted_49 = {
  key: 0,
  class: "li-result"
};
const _hoisted_50 = { class: "li-ref" };
const _hoisted_51 = { class: "opt-right" };
const _hoisted_52 = { class: "rx-edit-foot" };
const _hoisted_53 = { class: "amount rx-total" };
const _hoisted_54 = { class: "lo-main" };
const _hoisted_55 = { class: "lo-price" };
const _hoisted_56 = { class: "rx-edit-foot" };
const _hoisted_57 = { class: "muted" };
const _hoisted_58 = { class: "amount rx-total" };


const _sfc_main = {
  __name: 'DoctorView',
  setup(__props) {

const canDiagnose = can('doctor:diagnose');
const canPrescribe = can('doctor:prescribe');

const listMode = ref('wait');
const modeOptions = [{ label: '候诊队列', value: 'wait' }, { label: '历史接诊', value: 'history' }];
const worklist = ref([]);
const historyList = ref([]);
const historyDate = ref(today());
const loadingList = ref(false);
const selectedId = ref(null);
const record = ref(null);
const acting = ref(false);
const saving = ref(false);

const drugs = ref([]);
const labItems = ref([]);

const diagnosisDialog = ref(false);
const diagnosisForm = reactive({ icdCode: '', icdName: '', text: '' });

const prescriptionDialog = ref(false);
const prescriptionForm = reactive({ type: 'WESTERN', remark: '', items: [] });

const labDialog = ref(false);
const selectedLabItems = ref([]);

function today() {
  const d = new Date();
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

const prescriptionTotal = computed(() => prescriptionForm.items.reduce((sum, it) => sum + Number(it.price || 0) * Number(it.quantity || 0), 0));
const labTotal = computed(() => selectedLabItems.value.reduce((sum, id) => sum + Number(labItems.value.find((l) => l.id === id)?.price || 0), 0));

async function loadWorklist() {
  loadingList.value = true;
  try {
    worklist.value = await http.get('/doctor/worklist');
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    loadingList.value = false;
  }
}

async function loadHistory() {
  loadingList.value = true;
  try {
    const data = await http.get('/doctor/registrations', { date: historyDate.value, page: 1, size: 50 });
    historyList.value = data.records || [];
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    loadingList.value = false;
  }
}

async function openRecord(id) {
  selectedId.value = id;
  try {
    record.value = await http.get(`/doctor/registrations/${id}/record`);
  } catch (e) {
    ElMessage.error(e.message);
  }
}

async function startVisit() {
  acting.value = true;
  try {
    await http.post(`/doctor/registrations/${selectedId.value}/start`);
    ElMessage.success('已开始接诊');
    await Promise.all([loadWorklist(), openRecord(selectedId.value)]);
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    acting.value = false;
  }
}

async function finishVisit() {
  try {
    await ElMessageBox.confirm('完成接诊前请确认所有处方与检验单均已结算或处理。', '完成接诊', { type: 'warning' });
  } catch { return }
  acting.value = true;
  try {
    await http.post(`/doctor/registrations/${selectedId.value}/finish`);
    ElMessage.success('接诊已完成');
    await Promise.all([loadWorklist(), openRecord(selectedId.value)]);
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    acting.value = false;
  }
}

function openDiagnosis() {
  diagnosisForm.icdCode = '';
  diagnosisForm.icdName = '';
  diagnosisForm.text = '';
  diagnosisDialog.value = true;
}

async function saveDiagnosis() {
  if (!diagnosisForm.text.trim()) {
    ElMessage.warning('请填写诊断描述');
    return
  }
  saving.value = true;
  try {
    await http.post(`/doctor/registrations/${selectedId.value}/diagnoses`, { ...diagnosisForm });
    ElMessage.success('诊断已保存');
    diagnosisDialog.value = false;
    openRecord(selectedId.value);
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    saving.value = false;
  }
}

async function loadCatalog() {
  try {
    const [d, l] = await Promise.all([http.get('/doctor/drugs'), http.get('/doctor/lab-items')]);
    drugs.value = d || [];
    labItems.value = l || [];
  } catch (e) {
    ElMessage.error(e.message);
  }
}

function openPrescription() {
  if (!drugs.value.length) loadCatalog();
  prescriptionForm.type = 'WESTERN';
  prescriptionForm.remark = '';
  prescriptionForm.items = [];
  addRxItem();
  prescriptionDialog.value = true;
}

function addRxItem() {
  prescriptionForm.items.push({ drugId: null, price: 0, quantity: 1, usageText: '口服', dosage: '', days: 3 });
}
function removeRxItem(index) {
  prescriptionForm.items.splice(index, 1);
}
function onDrugChange(row, drugId) {
  const drug = drugs.value.find((d) => d.id === drugId);
  row.price = drug?.price || 0;
}

async function savePrescription() {
  const items = prescriptionForm.items.filter((it) => it.drugId);
  if (!items.length) {
    ElMessage.warning('请至少选择一种药品');
    return
  }
  if (items.some((it) => !it.usageText || !it.days)) {
    ElMessage.warning('请完整填写用法与天数');
    return
  }
  saving.value = true;
  try {
    await http.post(`/doctor/registrations/${selectedId.value}/prescriptions`, {
      type: prescriptionForm.type,
      remark: prescriptionForm.remark,
      items: items.map((it) => ({
        drugId: it.drugId, quantity: it.quantity, usageText: it.usageText, dosage: it.dosage, days: it.days
      }))
    });
    ElMessage.success('处方已开具，请患者前往收费窗口结算');
    prescriptionDialog.value = false;
    openRecord(selectedId.value);
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    saving.value = false;
  }
}

async function cancelRx(p) {
  try {
    await ElMessageBox.confirm(`确定作废处方 ${p.prescriptionNo} 吗？`, '作废处方', { type: 'warning' });
    await http.post(`/doctor/prescriptions/${p.id}/cancel`);
    ElMessage.success('处方已作废');
    openRecord(selectedId.value);
  } catch (e) {
    if (e !== 'cancel' && e !== 'close') ElMessage.error(e.message || '操作失败');
  }
}

function openLabOrder() {
  if (!labItems.value.length) loadCatalog();
  selectedLabItems.value = [];
  labDialog.value = true;
}

async function saveLabOrder() {
  saving.value = true;
  try {
    await http.post(`/doctor/registrations/${selectedId.value}/lab-orders`, { labItemIds: selectedLabItems.value });
    ElMessage.success('检验申请已提交，请患者先完成缴费');
    labDialog.value = false;
    openRecord(selectedId.value);
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    saving.value = false;
  }
}

onMounted(() => {
  loadWorklist();
  loadHistory();
});

return (_ctx, _cache) => {
  const _component_el_button = resolveComponent("el-button");
  const _component_el_segmented = resolveComponent("el-segmented");
  const _component_el_tag = resolveComponent("el-tag");
  const _component_el_empty = resolveComponent("el-empty");
  const _component_el_date_picker = resolveComponent("el-date-picker");
  const _component_el_icon = resolveComponent("el-icon");
  const _component_el_table_column = resolveComponent("el-table-column");
  const _component_el_table = resolveComponent("el-table");
  const _component_el_input = resolveComponent("el-input");
  const _component_el_form_item = resolveComponent("el-form-item");
  const _component_el_form = resolveComponent("el-form");
  const _component_el_dialog = resolveComponent("el-dialog");
  const _component_el_radio = resolveComponent("el-radio");
  const _component_el_radio_group = resolveComponent("el-radio-group");
  const _component_el_option = resolveComponent("el-option");
  const _component_el_select = resolveComponent("el-select");
  const _component_el_input_number = resolveComponent("el-input-number");
  const _component_el_checkbox = resolveComponent("el-checkbox");
  const _component_el_checkbox_group = resolveComponent("el-checkbox-group");
  const _directive_loading = resolveDirective("loading");

  return (openBlock(), createElementBlock("div", _hoisted_1, [
    createBaseVNode("aside", _hoisted_2, [
      createBaseVNode("div", _hoisted_3, [
        createBaseVNode("div", null, [
          _cache[14] || (_cache[14] = createBaseVNode("h2", null, "医生工作站", -1 /* CACHED */)),
          createBaseVNode("p", null, toDisplayString(unref(auth).user?.deptName || '门诊') + " · " + toDisplayString(unref(auth).user?.realName), 1 /* TEXT */)
        ]),
        createVNode(_component_el_button, {
          circle: "",
          icon: unref(refresh_default),
          size: "small",
          onClick: loadWorklist
        }, null, 8 /* PROPS */, ["icon"])
      ]),
      createVNode(_component_el_segmented, {
        modelValue: listMode.value,
        "onUpdate:modelValue": _cache[0] || (_cache[0] = $event => ((listMode).value = $event)),
        options: modeOptions,
        block: "",
        size: "small"
      }, null, 8 /* PROPS */, ["modelValue"]),
      withDirectives((openBlock(), createElementBlock("div", _hoisted_4, [
        (listMode.value === 'wait')
          ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(worklist.value, (r) => {
                return (openBlock(), createElementBlock("div", {
                  key: r.id,
                  class: normalizeClass(['queue-card', { active: selectedId.value === r.id }]),
                  onClick: $event => (openRecord(r.id))
                }, [
                  createBaseVNode("div", _hoisted_6, [
                    createBaseVNode("span", _hoisted_7, toDisplayString(r.queueNo), 1 /* TEXT */),
                    createBaseVNode("strong", null, toDisplayString(r.patientName), 1 /* TEXT */),
                    createVNode(_component_el_tag, {
                      size: "small",
                      type: r.status === 'WAITING' ? 'warning' : 'primary',
                      effect: "plain"
                    }, {
                      default: withCtx(() => [
                        createTextVNode(toDisplayString(r.status === 'WAITING' ? '候诊' : '就诊中'), 1 /* TEXT */)
                      ]),
                      _: 2 /* DYNAMIC */
                    }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["type"])
                  ]),
                  createBaseVNode("div", _hoisted_8, toDisplayString(r.gender === 'M' ? '男' : '女') + " · " + toDisplayString(r.age ?? '-') + " 岁 · " + toDisplayString(r.visitType === 'EXPERT' ? '专家' : '普通'), 1 /* TEXT */),
                  createBaseVNode("div", _hoisted_9, toDisplayString(r.chiefComplaint || '未填写主诉'), 1 /* TEXT */),
                  createBaseVNode("div", _hoisted_10, [
                    (r.triageLevel)
                      ? (openBlock(), createElementBlock("span", {
                          key: 0,
                          class: normalizeClass(['tri', 'tri-' + r.triageLevel])
                        }, toDisplayString(r.triageLevel) + " 级", 3 /* TEXT, CLASS */))
                      : createCommentVNode("v-if", true),
                    createBaseVNode("span", _hoisted_11, toDisplayString(r.regNo), 1 /* TEXT */)
                  ])
                ], 10 /* CLASS, PROPS */, _hoisted_5))
              }), 128 /* KEYED_FRAGMENT */)),
              (!worklist.value.length)
                ? (openBlock(), createBlock(_component_el_empty, {
                    key: 0,
                    description: "暂无候诊患者",
                    "image-size": 70
                  }))
                : createCommentVNode("v-if", true)
            ], 64 /* STABLE_FRAGMENT */))
          : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
              createVNode(_component_el_date_picker, {
                modelValue: historyDate.value,
                "onUpdate:modelValue": _cache[1] || (_cache[1] = $event => ((historyDate).value = $event)),
                type: "date",
                "value-format": "YYYY-MM-DD",
                size: "small",
                style: {"width":"100%","margin-bottom":"10px"},
                onChange: loadHistory
              }, null, 8 /* PROPS */, ["modelValue"]),
              (openBlock(true), createElementBlock(Fragment, null, renderList(historyList.value, (r) => {
                return (openBlock(), createElementBlock("div", {
                  key: r.id,
                  class: normalizeClass(['queue-card', { active: selectedId.value === r.id }]),
                  onClick: $event => (openRecord(r.id))
                }, [
                  createBaseVNode("div", _hoisted_13, [
                    createBaseVNode("span", _hoisted_14, toDisplayString(r.queueNo), 1 /* TEXT */),
                    createBaseVNode("strong", null, toDisplayString(r.patientName), 1 /* TEXT */),
                    createVNode(_component_el_tag, {
                      size: "small",
                      type: "success",
                      effect: "plain"
                    }, {
                      default: withCtx(() => [...(_cache[15] || (_cache[15] = [
                        createTextVNode("已完成", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    })
                  ]),
                  createBaseVNode("div", _hoisted_15, toDisplayString(r.deptName) + " · " + toDisplayString(r.doctorName), 1 /* TEXT */),
                  createBaseVNode("div", _hoisted_16, toDisplayString(r.chiefComplaint || '未填写主诉'), 1 /* TEXT */)
                ], 10 /* CLASS, PROPS */, _hoisted_12))
              }), 128 /* KEYED_FRAGMENT */)),
              (!historyList.value.length)
                ? (openBlock(), createBlock(_component_el_empty, {
                    key: 0,
                    description: "当日无接诊记录",
                    "image-size": 70
                  }))
                : createCommentVNode("v-if", true)
            ], 64 /* STABLE_FRAGMENT */))
      ])), [
        [_directive_loading, loadingList.value]
      ])
    ]),
    createBaseVNode("section", _hoisted_17, [
      (!record.value)
        ? (openBlock(), createElementBlock("div", _hoisted_18, [
            createBaseVNode("div", _hoisted_19, [
              createVNode(_component_el_icon, null, {
                default: withCtx(() => [
                  createVNode(unref(notebook_default))
                ]),
                _: 1 /* STABLE */
              })
            ]),
            _cache[16] || (_cache[16] = createBaseVNode("h3", null, "选择一位患者开始接诊", -1 /* CACHED */)),
            _cache[17] || (_cache[17] = createBaseVNode("p", null, "从左侧候诊队列选择患者，查看分诊信息、记录诊断并开具处方或检验申请。", -1 /* CACHED */))
          ]))
        : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
            createBaseVNode("header", _hoisted_20, [
              createBaseVNode("div", _hoisted_21, [
                createBaseVNode("div", _hoisted_22, toDisplayString(record.value.registration.patientName?.slice(0, 1)), 1 /* TEXT */),
                createBaseVNode("div", null, [
                  createBaseVNode("div", _hoisted_23, [
                    createTextVNode(toDisplayString(record.value.registration.patientName) + " ", 1 /* TEXT */),
                    createVNode(_component_el_tag, {
                      size: "small",
                      type: record.value.registration.status === 'IN_TREATMENT' ? 'primary' : record.value.registration.status === 'FINISHED' ? 'success' : 'warning',
                      effect: "light"
                    }, {
                      default: withCtx(() => [
                        createTextVNode(toDisplayString(regStatusText(record.value.registration.status)), 1 /* TEXT */)
                      ]),
                      _: 1 /* STABLE */
                    }, 8 /* PROPS */, ["type"])
                  ]),
                  createBaseVNode("div", _hoisted_24, toDisplayString(record.value.registration.gender === 'M' ? '男' : '女') + " · " + toDisplayString(record.value.registration.age ?? '-') + " 岁 · " + toDisplayString(record.value.registration.deptName) + " · 第 " + toDisplayString(record.value.registration.queueNo) + " 号 · " + toDisplayString(record.value.registration.regNo), 1 /* TEXT */)
                ])
              ]),
              createBaseVNode("div", _hoisted_25, [
                (record.value.registration.status === 'WAITING')
                  ? (openBlock(), createBlock(_component_el_button, {
                      key: 0,
                      type: "primary",
                      loading: acting.value,
                      onClick: startVisit
                    }, {
                      default: withCtx(() => [...(_cache[18] || (_cache[18] = [
                        createTextVNode("开始接诊", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    }, 8 /* PROPS */, ["loading"]))
                  : createCommentVNode("v-if", true),
                (record.value.registration.status === 'IN_TREATMENT')
                  ? (openBlock(), createBlock(_component_el_button, {
                      key: 1,
                      type: "success",
                      plain: "",
                      loading: acting.value,
                      onClick: finishVisit
                    }, {
                      default: withCtx(() => [...(_cache[19] || (_cache[19] = [
                        createTextVNode("完成接诊", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    }, 8 /* PROPS */, ["loading"]))
                  : createCommentVNode("v-if", true)
              ])
            ]),
            createBaseVNode("div", _hoisted_26, [
              createBaseVNode("div", _hoisted_27, [
                createBaseVNode("section", _hoisted_28, [
                  _cache[32] || (_cache[32] = createBaseVNode("div", { class: "panel-title" }, "患者与分诊", -1 /* CACHED */)),
                  createBaseVNode("div", _hoisted_29, [
                    createBaseVNode("div", null, [
                      _cache[20] || (_cache[20] = createBaseVNode("span", null, "联系电话", -1 /* CACHED */)),
                      createBaseVNode("strong", null, toDisplayString(record.value.registration.phone || '-'), 1 /* TEXT */)
                    ]),
                    createBaseVNode("div", null, [
                      _cache[21] || (_cache[21] = createBaseVNode("span", null, "身份证号", -1 /* CACHED */)),
                      createBaseVNode("strong", null, toDisplayString(record.value.registration.idCard || '-'), 1 /* TEXT */)
                    ]),
                    createBaseVNode("div", null, [
                      _cache[22] || (_cache[22] = createBaseVNode("span", null, "挂号类型", -1 /* CACHED */)),
                      createBaseVNode("strong", null, toDisplayString(record.value.registration.visitType === 'EXPERT' ? '专家门诊' : '普通门诊'), 1 /* TEXT */)
                    ]),
                    createBaseVNode("div", null, [
                      _cache[23] || (_cache[23] = createBaseVNode("span", null, "挂号时间", -1 /* CACHED */)),
                      createBaseVNode("strong", null, toDisplayString(formatTime(record.value.registration.createdAt)), 1 /* TEXT */)
                    ])
                  ]),
                  createBaseVNode("div", _hoisted_30, [
                    _cache[24] || (_cache[24] = createBaseVNode("label", null, "主诉", -1 /* CACHED */)),
                    createBaseVNode("p", null, toDisplayString(record.value.registration.chiefComplaint || '未填写'), 1 /* TEXT */)
                  ]),
                  (record.value.triage)
                    ? (openBlock(), createElementBlock("div", _hoisted_31, [
                        createBaseVNode("div", _hoisted_32, [
                          createBaseVNode("span", {
                            class: normalizeClass(['tri', 'tri-' + record.value.triage.level])
                          }, toDisplayString(record.value.triage.level) + " 级", 3 /* TEXT, CLASS */),
                          createBaseVNode("strong", null, toDisplayString(triageLabel(record.value.triage.level)), 1 /* TEXT */),
                          createBaseVNode("span", _hoisted_33, "护士 " + toDisplayString(record.value.triage.nurseName), 1 /* TEXT */)
                        ]),
                        createBaseVNode("div", _hoisted_34, [
                          createBaseVNode("span", null, [
                            _cache[25] || (_cache[25] = createTextVNode("体温 ", -1 /* CACHED */)),
                            createBaseVNode("b", null, toDisplayString(record.value.triage.temperature ?? '-'), 1 /* TEXT */),
                            _cache[26] || (_cache[26] = createTextVNode(" ℃", -1 /* CACHED */))
                          ]),
                          createBaseVNode("span", null, [
                            _cache[27] || (_cache[27] = createTextVNode("脉搏 ", -1 /* CACHED */)),
                            createBaseVNode("b", null, toDisplayString(record.value.triage.pulse ?? '-'), 1 /* TEXT */),
                            _cache[28] || (_cache[28] = createTextVNode(" 次/分", -1 /* CACHED */))
                          ]),
                          createBaseVNode("span", null, [
                            _cache[29] || (_cache[29] = createTextVNode("呼吸 ", -1 /* CACHED */)),
                            createBaseVNode("b", null, toDisplayString(record.value.triage.breathing ?? '-'), 1 /* TEXT */),
                            _cache[30] || (_cache[30] = createTextVNode(" 次/分", -1 /* CACHED */))
                          ]),
                          createBaseVNode("span", null, [
                            _cache[31] || (_cache[31] = createTextVNode("血压 ", -1 /* CACHED */)),
                            createBaseVNode("b", null, toDisplayString(record.value.triage.bloodPressure || '-'), 1 /* TEXT */)
                          ])
                        ])
                      ]))
                    : (openBlock(), createElementBlock("div", _hoisted_35, "尚未分诊"))
                ]),
                createBaseVNode("section", _hoisted_36, [
                  _cache[34] || (_cache[34] = createBaseVNode("div", { class: "panel-title" }, "诊断记录", -1 /* CACHED */)),
                  createBaseVNode("div", _hoisted_37, [
                    (openBlock(true), createElementBlock(Fragment, null, renderList(record.value.diagnoses, (d) => {
                      return (openBlock(), createElementBlock("div", {
                        key: d.id,
                        class: "diagnosis-item"
                      }, [
                        createBaseVNode("div", _hoisted_38, toDisplayString(d.icdCode || '—'), 1 /* TEXT */),
                        createBaseVNode("div", _hoisted_39, [
                          createBaseVNode("strong", null, toDisplayString(d.icdName || '临床诊断'), 1 /* TEXT */),
                          createBaseVNode("p", null, toDisplayString(d.text), 1 /* TEXT */),
                          createBaseVNode("span", null, toDisplayString(d.doctorName) + " · " + toDisplayString(formatTime(d.createdAt)), 1 /* TEXT */)
                        ])
                      ]))
                    }), 128 /* KEYED_FRAGMENT */)),
                    (!record.value.diagnoses.length)
                      ? (openBlock(), createBlock(_component_el_empty, {
                          key: 0,
                          description: "尚未记录诊断",
                          "image-size": 60
                        }))
                      : createCommentVNode("v-if", true)
                  ]),
                  (unref(canDiagnose))
                    ? (openBlock(), createBlock(_component_el_button, {
                        key: 0,
                        class: "add-btn",
                        plain: "",
                        icon: unref(plus_default),
                        onClick: openDiagnosis
                      }, {
                        default: withCtx(() => [...(_cache[33] || (_cache[33] = [
                          createTextVNode("添加诊断", -1 /* CACHED */)
                        ]))]),
                        _: 1 /* STABLE */
                      }, 8 /* PROPS */, ["icon"]))
                    : createCommentVNode("v-if", true)
                ])
              ]),
              createBaseVNode("section", _hoisted_40, [
                _cache[37] || (_cache[37] = createBaseVNode("div", { class: "panel-title" }, "处方", -1 /* CACHED */)),
                (openBlock(true), createElementBlock(Fragment, null, renderList(record.value.prescriptions, (p) => {
                  return (openBlock(), createElementBlock("div", {
                    key: p.id,
                    class: "rx-card"
                  }, [
                    createBaseVNode("div", _hoisted_41, [
                      createBaseVNode("div", null, [
                        createBaseVNode("strong", null, toDisplayString(p.prescriptionNo), 1 /* TEXT */),
                        createVNode(_component_el_tag, {
                          size: "small",
                          type: rxType(p.status),
                          effect: "light"
                        }, {
                          default: withCtx(() => [
                            createTextVNode(toDisplayString(rxStatusText(p.status)), 1 /* TEXT */)
                          ]),
                          _: 2 /* DYNAMIC */
                        }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["type"]),
                        createVNode(_component_el_tag, {
                          size: "small",
                          effect: "plain"
                        }, {
                          default: withCtx(() => [
                            createTextVNode(toDisplayString(p.type === 'CHINESE' ? '中药' : '西药'), 1 /* TEXT */)
                          ]),
                          _: 2 /* DYNAMIC */
                        }, 1024 /* DYNAMIC_SLOTS */)
                      ]),
                      createBaseVNode("div", _hoisted_42, [
                        createBaseVNode("span", _hoisted_43, "¥" + toDisplayString(money(p.totalAmount)), 1 /* TEXT */),
                        (p.status === 'UNPAID' && unref(canPrescribe))
                          ? (openBlock(), createBlock(_component_el_button, {
                              key: 0,
                              link: "",
                              type: "danger",
                              onClick: $event => (cancelRx(p))
                            }, {
                              default: withCtx(() => [...(_cache[35] || (_cache[35] = [
                                createTextVNode("作废", -1 /* CACHED */)
                              ]))]),
                              _: 1 /* STABLE */
                            }, 8 /* PROPS */, ["onClick"]))
                          : createCommentVNode("v-if", true)
                      ])
                    ]),
                    createVNode(_component_el_table, {
                      data: p.items,
                      size: "small",
                      border: ""
                    }, {
                      default: withCtx(() => [
                        createVNode(_component_el_table_column, {
                          prop: "drugName",
                          label: "药品",
                          "min-width": "140"
                        }),
                        createVNode(_component_el_table_column, {
                          prop: "spec",
                          label: "规格",
                          width: "110"
                        }),
                        createVNode(_component_el_table_column, {
                          prop: "quantity",
                          label: "数量",
                          width: "70",
                          align: "center"
                        }),
                        createVNode(_component_el_table_column, {
                          prop: "usageText",
                          label: "用法",
                          "min-width": "130"
                        }),
                        createVNode(_component_el_table_column, {
                          prop: "dosage",
                          label: "单次用量",
                          width: "95"
                        }),
                        createVNode(_component_el_table_column, {
                          prop: "days",
                          label: "天数",
                          width: "65",
                          align: "center"
                        }),
                        createVNode(_component_el_table_column, {
                          label: "金额",
                          width: "90"
                        }, {
                          default: withCtx(({ row }) => [
                            createTextVNode("¥" + toDisplayString(money(row.amount)), 1 /* TEXT */)
                          ]),
                          _: 1 /* STABLE */
                        })
                      ]),
                      _: 1 /* STABLE */
                    }, 8 /* PROPS */, ["data"])
                  ]))
                }), 128 /* KEYED_FRAGMENT */)),
                (!record.value.prescriptions.length)
                  ? (openBlock(), createBlock(_component_el_empty, {
                      key: 0,
                      description: "尚未开具处方",
                      "image-size": 60
                    }))
                  : createCommentVNode("v-if", true),
                (unref(canPrescribe))
                  ? (openBlock(), createBlock(_component_el_button, {
                      key: 1,
                      class: "add-btn",
                      plain: "",
                      icon: unref(plus_default),
                      disabled: record.value.registration.status !== 'IN_TREATMENT',
                      onClick: openPrescription
                    }, {
                      default: withCtx(() => [...(_cache[36] || (_cache[36] = [
                        createTextVNode("开具处方", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    }, 8 /* PROPS */, ["icon", "disabled"]))
                  : createCommentVNode("v-if", true)
              ]),
              createBaseVNode("section", _hoisted_44, [
                _cache[39] || (_cache[39] = createBaseVNode("div", { class: "panel-title" }, "检验申请与结果", -1 /* CACHED */)),
                (openBlock(true), createElementBlock(Fragment, null, renderList(record.value.labOrders, (o) => {
                  return (openBlock(), createElementBlock("div", {
                    key: o.id,
                    class: "lab-card"
                  }, [
                    createBaseVNode("div", _hoisted_45, [
                      createBaseVNode("div", null, [
                        createBaseVNode("strong", null, toDisplayString(o.orderNo), 1 /* TEXT */),
                        createVNode(_component_el_tag, {
                          size: "small",
                          type: labType(o.status),
                          effect: "light"
                        }, {
                          default: withCtx(() => [
                            createTextVNode(toDisplayString(labStatusText(o.status)), 1 /* TEXT */)
                          ]),
                          _: 2 /* DYNAMIC */
                        }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["type"]),
                        createVNode(_component_el_tag, {
                          size: "small",
                          type: o.paid ? 'success' : 'warning',
                          effect: "plain"
                        }, {
                          default: withCtx(() => [
                            createTextVNode(toDisplayString(o.paid ? '已缴费' : '未缴费'), 1 /* TEXT */)
                          ]),
                          _: 2 /* DYNAMIC */
                        }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["type"])
                      ]),
                      createBaseVNode("span", _hoisted_46, "¥" + toDisplayString(money(o.totalAmount)), 1 /* TEXT */)
                    ]),
                    createBaseVNode("div", _hoisted_47, [
                      (openBlock(true), createElementBlock(Fragment, null, renderList(o.items, (it) => {
                        return (openBlock(), createElementBlock("div", {
                          key: it.id,
                          class: "lab-item"
                        }, [
                          createBaseVNode("div", _hoisted_48, [
                            createTextVNode(toDisplayString(it.itemName), 1 /* TEXT */),
                            (it.resultValue)
                              ? (openBlock(), createElementBlock("span", _hoisted_49, toDisplayString(it.resultValue) + " " + toDisplayString(it.unit), 1 /* TEXT */))
                              : createCommentVNode("v-if", true)
                          ]),
                          createBaseVNode("div", _hoisted_50, "参考值：" + toDisplayString(it.refRange || '-'), 1 /* TEXT */),
                          (it.abnormalFlag && it.abnormalFlag !== 'NORMAL')
                            ? (openBlock(), createBlock(_component_el_tag, {
                                key: 0,
                                size: "small",
                                type: "danger",
                                effect: "plain"
                              }, {
                                default: withCtx(() => [
                                  createTextVNode(toDisplayString(it.abnormalFlag === 'HIGH' ? '↑ 偏高' : '↓ 偏低'), 1 /* TEXT */)
                                ]),
                                _: 2 /* DYNAMIC */
                              }, 1024 /* DYNAMIC_SLOTS */))
                            : createCommentVNode("v-if", true)
                        ]))
                      }), 128 /* KEYED_FRAGMENT */))
                    ])
                  ]))
                }), 128 /* KEYED_FRAGMENT */)),
                (!record.value.labOrders.length)
                  ? (openBlock(), createBlock(_component_el_empty, {
                      key: 0,
                      description: "尚未申请检验",
                      "image-size": 60
                    }))
                  : createCommentVNode("v-if", true),
                (unref(canPrescribe))
                  ? (openBlock(), createBlock(_component_el_button, {
                      key: 1,
                      class: "add-btn",
                      plain: "",
                      icon: unref(plus_default),
                      disabled: record.value.registration.status !== 'IN_TREATMENT',
                      onClick: openLabOrder
                    }, {
                      default: withCtx(() => [...(_cache[38] || (_cache[38] = [
                        createTextVNode("申请检验", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    }, 8 /* PROPS */, ["icon", "disabled"]))
                  : createCommentVNode("v-if", true)
              ])
            ])
          ], 64 /* STABLE_FRAGMENT */))
    ]),
    createCommentVNode(" 诊断 "),
    createVNode(_component_el_dialog, {
      modelValue: diagnosisDialog.value,
      "onUpdate:modelValue": _cache[6] || (_cache[6] = $event => ((diagnosisDialog).value = $event)),
      title: "添加诊断",
      width: "520px"
    }, {
      footer: withCtx(() => [
        createVNode(_component_el_button, {
          onClick: _cache[5] || (_cache[5] = $event => (diagnosisDialog.value = false))
        }, {
          default: withCtx(() => [...(_cache[40] || (_cache[40] = [
            createTextVNode("取消", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }),
        createVNode(_component_el_button, {
          type: "primary",
          loading: saving.value,
          onClick: saveDiagnosis
        }, {
          default: withCtx(() => [...(_cache[41] || (_cache[41] = [
            createTextVNode("保存诊断", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["loading"])
      ]),
      default: withCtx(() => [
        createVNode(_component_el_form, {
          model: diagnosisForm,
          "label-width": "88px"
        }, {
          default: withCtx(() => [
            createVNode(_component_el_form_item, { label: "ICD 编码" }, {
              default: withCtx(() => [
                createVNode(_component_el_input, {
                  modelValue: diagnosisForm.icdCode,
                  "onUpdate:modelValue": _cache[2] || (_cache[2] = $event => ((diagnosisForm.icdCode) = $event)),
                  placeholder: "如 J06.900"
                }, null, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, { label: "诊断名称" }, {
              default: withCtx(() => [
                createVNode(_component_el_input, {
                  modelValue: diagnosisForm.icdName,
                  "onUpdate:modelValue": _cache[3] || (_cache[3] = $event => ((diagnosisForm.icdName) = $event)),
                  placeholder: "如 急性上呼吸道感染"
                }, null, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, {
              label: "诊断描述",
              required: ""
            }, {
              default: withCtx(() => [
                createVNode(_component_el_input, {
                  modelValue: diagnosisForm.text,
                  "onUpdate:modelValue": _cache[4] || (_cache[4] = $event => ((diagnosisForm.text) = $event)),
                  type: "textarea",
                  rows: 4,
                  maxlength: "500",
                  "show-word-limit": "",
                  placeholder: "补充症状、体征、诊断依据等"
                }, null, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            })
          ]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["model"])
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue"]),
    createCommentVNode(" 处方 "),
    createVNode(_component_el_dialog, {
      modelValue: prescriptionDialog.value,
      "onUpdate:modelValue": _cache[10] || (_cache[10] = $event => ((prescriptionDialog).value = $event)),
      title: "开具处方",
      width: "860px",
      "destroy-on-close": ""
    }, {
      footer: withCtx(() => [
        createVNode(_component_el_button, {
          onClick: _cache[9] || (_cache[9] = $event => (prescriptionDialog.value = false))
        }, {
          default: withCtx(() => [...(_cache[47] || (_cache[47] = [
            createTextVNode("取消", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }),
        createVNode(_component_el_button, {
          type: "primary",
          loading: saving.value,
          disabled: !prescriptionForm.items.length,
          onClick: savePrescription
        }, {
          default: withCtx(() => [...(_cache[48] || (_cache[48] = [
            createTextVNode("提交处方", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["loading", "disabled"])
      ]),
      default: withCtx(() => [
        createVNode(_component_el_form, { "label-width": "76px" }, {
          default: withCtx(() => [
            createVNode(_component_el_form_item, { label: "处方类型" }, {
              default: withCtx(() => [
                createVNode(_component_el_radio_group, {
                  modelValue: prescriptionForm.type,
                  "onUpdate:modelValue": _cache[7] || (_cache[7] = $event => ((prescriptionForm.type) = $event))
                }, {
                  default: withCtx(() => [
                    createVNode(_component_el_radio, { value: "WESTERN" }, {
                      default: withCtx(() => [...(_cache[42] || (_cache[42] = [
                        createTextVNode("西药处方", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    }),
                    createVNode(_component_el_radio, { value: "CHINESE" }, {
                      default: withCtx(() => [...(_cache[43] || (_cache[43] = [
                        createTextVNode("中药处方", -1 /* CACHED */)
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
        }),
        createVNode(_component_el_table, {
          data: prescriptionForm.items,
          size: "small",
          border: "",
          class: "rx-edit-table"
        }, {
          default: withCtx(() => [
            createVNode(_component_el_table_column, {
              label: "药品",
              "min-width": "230"
            }, {
              default: withCtx(({ row }) => [
                createVNode(_component_el_select, {
                  modelValue: row.drugId,
                  "onUpdate:modelValue": $event => ((row.drugId) = $event),
                  filterable: "",
                  placeholder: "选择药品",
                  style: {"width":"100%"},
                  onChange: (id) => onDrugChange(row, id)
                }, {
                  default: withCtx(() => [
                    (openBlock(true), createElementBlock(Fragment, null, renderList(drugs.value, (d) => {
                      return (openBlock(), createBlock(_component_el_option, {
                        key: d.id,
                        label: `${d.name} ${d.spec || ''}`,
                        value: d.id
                      }, {
                        default: withCtx(() => [
                          createBaseVNode("span", null, toDisplayString(d.name), 1 /* TEXT */),
                          createBaseVNode("span", _hoisted_51, "¥" + toDisplayString(money(d.price)) + " / " + toDisplayString(d.unit), 1 /* TEXT */)
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["label", "value"]))
                    }), 128 /* KEYED_FRAGMENT */))
                  ]),
                  _: 1 /* STABLE */
                }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "onChange"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_table_column, {
              label: "单价",
              width: "80"
            }, {
              default: withCtx(({ row }) => [
                createTextVNode("¥" + toDisplayString(money(row.price)), 1 /* TEXT */)
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_table_column, {
              label: "数量",
              width: "100"
            }, {
              default: withCtx(({ row }) => [
                createVNode(_component_el_input_number, {
                  modelValue: row.quantity,
                  "onUpdate:modelValue": $event => ((row.quantity) = $event),
                  min: 1,
                  max: 99,
                  size: "small",
                  "controls-position": "right",
                  style: {"width":"100%"}
                }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_table_column, {
              label: "用法",
              width: "140"
            }, {
              default: withCtx(({ row }) => [
                createVNode(_component_el_input, {
                  modelValue: row.usageText,
                  "onUpdate:modelValue": $event => ((row.usageText) = $event),
                  size: "small",
                  placeholder: "口服 / 外用"
                }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_table_column, {
              label: "单次用量",
              width: "110"
            }, {
              default: withCtx(({ row }) => [
                createVNode(_component_el_input, {
                  modelValue: row.dosage,
                  "onUpdate:modelValue": $event => ((row.dosage) = $event),
                  size: "small",
                  placeholder: "1 片"
                }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_table_column, {
              label: "天数",
              width: "85"
            }, {
              default: withCtx(({ row }) => [
                createVNode(_component_el_input_number, {
                  modelValue: row.days,
                  "onUpdate:modelValue": $event => ((row.days) = $event),
                  min: 1,
                  max: 90,
                  size: "small",
                  "controls-position": "right",
                  style: {"width":"100%"}
                }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_table_column, {
              label: "",
              width: "55",
              align: "center"
            }, {
              default: withCtx(({ $index }) => [
                createVNode(_component_el_button, {
                  link: "",
                  type: "danger",
                  icon: unref(delete_default),
                  onClick: $event => (removeRxItem($index))
                }, null, 8 /* PROPS */, ["icon", "onClick"])
              ]),
              _: 1 /* STABLE */
            })
          ]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["data"]),
        createBaseVNode("div", _hoisted_52, [
          createVNode(_component_el_button, {
            plain: "",
            icon: unref(plus_default),
            onClick: addRxItem
          }, {
            default: withCtx(() => [...(_cache[44] || (_cache[44] = [
              createTextVNode("添加药品", -1 /* CACHED */)
            ]))]),
            _: 1 /* STABLE */
          }, 8 /* PROPS */, ["icon"]),
          _cache[45] || (_cache[45] = createBaseVNode("div", { class: "spacer" }, null, -1 /* CACHED */)),
          _cache[46] || (_cache[46] = createBaseVNode("span", { class: "muted" }, "合计", -1 /* CACHED */)),
          createBaseVNode("span", _hoisted_53, "¥" + toDisplayString(money(prescriptionTotal.value)), 1 /* TEXT */)
        ]),
        createVNode(_component_el_form, {
          "label-width": "76px",
          style: {"margin-top":"14px"}
        }, {
          default: withCtx(() => [
            createVNode(_component_el_form_item, { label: "备注" }, {
              default: withCtx(() => [
                createVNode(_component_el_input, {
                  modelValue: prescriptionForm.remark,
                  "onUpdate:modelValue": _cache[8] || (_cache[8] = $event => ((prescriptionForm.remark) = $event)),
                  type: "textarea",
                  rows: 2,
                  maxlength: "255"
                }, null, 8 /* PROPS */, ["modelValue"])
              ]),
              _: 1 /* STABLE */
            })
          ]),
          _: 1 /* STABLE */
        })
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue"]),
    createCommentVNode(" 检验 "),
    createVNode(_component_el_dialog, {
      modelValue: labDialog.value,
      "onUpdate:modelValue": _cache[13] || (_cache[13] = $event => ((labDialog).value = $event)),
      title: "申请检验",
      width: "620px"
    }, {
      footer: withCtx(() => [
        createVNode(_component_el_button, {
          onClick: _cache[12] || (_cache[12] = $event => (labDialog.value = false))
        }, {
          default: withCtx(() => [...(_cache[51] || (_cache[51] = [
            createTextVNode("取消", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }),
        createVNode(_component_el_button, {
          type: "primary",
          loading: saving.value,
          disabled: !selectedLabItems.value.length,
          onClick: saveLabOrder
        }, {
          default: withCtx(() => [...(_cache[52] || (_cache[52] = [
            createTextVNode("提交申请", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["loading", "disabled"])
      ]),
      default: withCtx(() => [
        createVNode(_component_el_checkbox_group, {
          modelValue: selectedLabItems.value,
          "onUpdate:modelValue": _cache[11] || (_cache[11] = $event => ((selectedLabItems).value = $event)),
          class: "lab-picker"
        }, {
          default: withCtx(() => [
            (openBlock(true), createElementBlock(Fragment, null, renderList(labItems.value, (l) => {
              return (openBlock(), createElementBlock("label", {
                key: l.id,
                class: normalizeClass(['lab-option', { checked: selectedLabItems.value.includes(l.id) }])
              }, [
                createVNode(_component_el_checkbox, {
                  value: l.id
                }, null, 8 /* PROPS */, ["value"]),
                createBaseVNode("div", _hoisted_54, [
                  createBaseVNode("strong", null, toDisplayString(l.name), 1 /* TEXT */),
                  createBaseVNode("span", null, toDisplayString(l.unit ? `单位：${l.unit}` : '') + " " + toDisplayString(l.refRange ? `· 参考值 ${l.refRange}` : ''), 1 /* TEXT */)
                ]),
                createBaseVNode("span", _hoisted_55, "¥" + toDisplayString(money(l.price)), 1 /* TEXT */)
              ], 2 /* CLASS */))
            }), 128 /* KEYED_FRAGMENT */))
          ]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["modelValue"]),
        createBaseVNode("div", _hoisted_56, [
          createBaseVNode("span", _hoisted_57, "已选 " + toDisplayString(selectedLabItems.value.length) + " 项", 1 /* TEXT */),
          _cache[49] || (_cache[49] = createBaseVNode("div", { class: "spacer" }, null, -1 /* CACHED */)),
          _cache[50] || (_cache[50] = createBaseVNode("span", { class: "muted" }, "合计", -1 /* CACHED */)),
          createBaseVNode("span", _hoisted_58, "¥" + toDisplayString(money(labTotal.value)), 1 /* TEXT */)
        ])
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue"])
  ]))
}
}

};
const DoctorView = /*#__PURE__*/_export_sfc(_sfc_main, [['__scopeId',"data-v-4acb2941"]]);

export { DoctorView as default };
