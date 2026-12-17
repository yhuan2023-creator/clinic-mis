import { r as refresh_default, f as first_aid_kit_default, a as ElMessage } from './element-BlNxAkiw.js';
import { h as http } from './http-CvOapnSF.js';
import { _ as _export_sfc } from './index-BdzFTMWP.js';
import { l as onMounted, L as openBlock, M as createElementBlock, P as createBaseVNode, a0 as createVNode, W as withCtx, u as unref, $ as toDisplayString, F as Fragment, ad as renderList, X as withDirectives, O as createBlock, ak as resolveComponent, k as ref, al as resolveDirective, _ as createTextVNode, R as normalizeStyle, S as normalizeClass, p as reactive } from './vendor-Cx_Di7v0.js';

const _hoisted_1 = { class: "page" };
const _hoisted_2 = { class: "page-head" };
const _hoisted_3 = { class: "stat-grid" };
const _hoisted_4 = { class: "stat-card" };
const _hoisted_5 = { class: "stat-value" };
const _hoisted_6 = { class: "stat-label" };
const _hoisted_7 = { class: "stat-extra" };
const _hoisted_8 = { class: "two-col" };
const _hoisted_9 = { class: "panel" };
const _hoisted_10 = { class: "panel" };
const _hoisted_11 = {
  key: 0,
  class: "empty"
};
const _hoisted_12 = { class: "patient-strip" };
const _hoisted_13 = { class: "ps-avatar" };
const _hoisted_14 = { class: "level-picker" };
const _hoisted_15 = ["onClick"];
const _hoisted_16 = { class: "vital-grid" };
const _hoisted_17 = { class: "form-actions" };


const _sfc_main = {
  __name: 'TriageView',
  setup(__props) {

const loading = ref(false);
const saving = ref(false);
const queue = ref([]);
const current = ref(null);
const form = reactive({ level: '3', chiefComplaint: '', temperature: null, pulse: null, breathing: null, bloodPressure: '' });

const levels = [
  { value: '1', label: '危急', desc: '立即抢救', color: '#c0392b' },
  { value: '2', label: '紧急', desc: '10 分钟内处置', color: '#d97706' },
  { value: '3', label: '亚急', desc: '按序优先就诊', color: '#2f6fb5' },
  { value: '4', label: '非急', desc: '普通候诊', color: '#2d7a46' }
];

function countLevel(v) {
  return queue.value.filter((r) => String(r.triageLevel) === v).length
}

async function load() {
  loading.value = true;
  try {
    queue.value = await http.get('/triage/queue');
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    loading.value = false;
  }
}

function selectRow(row) {
  if (!row) return
  current.value = row;
  form.level = String(row.triageLevel || '3');
  form.chiefComplaint = row.chiefComplaint || '';
  form.temperature = null;
  form.pulse = null;
  form.breathing = null;
  form.bloodPressure = '';
}

async function submit() {
  if (!current.value) return
  saving.value = true;
  try {
    await http.post(`/triage/${current.value.id}`, {
      level: form.level,
      chiefComplaint: form.chiefComplaint || current.value.chiefComplaint,
      temperature: form.temperature,
      pulse: form.pulse,
      breathing: form.breathing,
      bloodPressure: form.bloodPressure
    });
    ElMessage.success('分诊记录已保存');
    current.value = null;
    load();
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    saving.value = false;
  }
}

onMounted(load);

return (_ctx, _cache) => {
  const _component_el_button = resolveComponent("el-button");
  const _component_el_table_column = resolveComponent("el-table-column");
  const _component_el_tag = resolveComponent("el-tag");
  const _component_el_table = resolveComponent("el-table");
  const _component_el_icon = resolveComponent("el-icon");
  const _component_el_form_item = resolveComponent("el-form-item");
  const _component_el_input = resolveComponent("el-input");
  const _component_el_input_number = resolveComponent("el-input-number");
  const _component_el_form = resolveComponent("el-form");
  const _directive_loading = resolveDirective("loading");

  return (openBlock(), createElementBlock("div", _hoisted_1, [
    createBaseVNode("div", _hoisted_2, [
      _cache[7] || (_cache[7] = createBaseVNode("div", null, [
        createBaseVNode("h1", { class: "page-title" }, "分诊处置"),
        createBaseVNode("p", { class: "page-sub" }, "对候诊患者进行预检分诊，记录生命体征并标注分级")
      ], -1 /* CACHED */)),
      createVNode(_component_el_button, {
        icon: unref(refresh_default),
        onClick: load
      }, {
        default: withCtx(() => [...(_cache[6] || (_cache[6] = [
          createTextVNode("刷新队列", -1 /* CACHED */)
        ]))]),
        _: 1 /* STABLE */
      }, 8 /* PROPS */, ["icon"])
    ]),
    createBaseVNode("div", _hoisted_3, [
      createBaseVNode("div", _hoisted_4, [
        _cache[8] || (_cache[8] = createBaseVNode("div", { class: "stat-label" }, "当前候诊", -1 /* CACHED */)),
        createBaseVNode("div", _hoisted_5, toDisplayString(queue.value.length), 1 /* TEXT */),
        _cache[9] || (_cache[9] = createBaseVNode("div", { class: "stat-extra" }, "含就诊中患者", -1 /* CACHED */))
      ]),
      (openBlock(), createElementBlock(Fragment, null, renderList(levels, (lv) => {
        return createBaseVNode("div", {
          class: "stat-card",
          key: lv.value
        }, [
          createBaseVNode("div", _hoisted_6, [
            createBaseVNode("span", {
              class: "tag-dot",
              style: normalizeStyle({ background: lv.color })
            }, null, 4 /* STYLE */),
            createTextVNode(toDisplayString(lv.label), 1 /* TEXT */)
          ]),
          createBaseVNode("div", {
            class: "stat-value",
            style: normalizeStyle({ color: lv.color })
          }, toDisplayString(countLevel(lv.value)), 5 /* TEXT, STYLE */),
          createBaseVNode("div", _hoisted_7, toDisplayString(lv.desc), 1 /* TEXT */)
        ])
      }), 64 /* STABLE_FRAGMENT */))
    ]),
    createBaseVNode("div", _hoisted_8, [
      createBaseVNode("section", _hoisted_9, [
        _cache[11] || (_cache[11] = createBaseVNode("div", { class: "panel-title" }, "候诊队列", -1 /* CACHED */)),
        withDirectives((openBlock(), createBlock(_component_el_table, {
          data: queue.value,
          stripe: "",
          "highlight-current-row": "",
          "empty-text": "暂无候诊患者",
          onCurrentChange: selectRow
        }, {
          default: withCtx(() => [
            createVNode(_component_el_table_column, {
              prop: "queueNo",
              label: "序号",
              width: "64",
              align: "center"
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
              width: "100"
            }),
            createVNode(_component_el_table_column, {
              prop: "chiefComplaint",
              label: "主诉",
              "min-width": "160",
              "show-overflow-tooltip": ""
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
                  : (openBlock(), createBlock(_component_el_tag, {
                      key: 1,
                      size: "small",
                      type: "info",
                      effect: "plain"
                    }, {
                      default: withCtx(() => [...(_cache[10] || (_cache[10] = [
                        createTextVNode("待分诊", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    }))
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
                  type: row.status === 'WAITING' ? 'warning' : 'primary',
                  effect: "light"
                }, {
                  default: withCtx(() => [
                    createTextVNode(toDisplayString(row.status === 'WAITING' ? '候诊' : '就诊中'), 1 /* TEXT */)
                  ]),
                  _: 2 /* DYNAMIC */
                }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["type"])
              ]),
              _: 1 /* STABLE */
            })
          ]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["data"])), [
          [_directive_loading, loading.value]
        ])
      ]),
      createBaseVNode("section", _hoisted_10, [
        _cache[15] || (_cache[15] = createBaseVNode("div", { class: "panel-title" }, "分诊记录", -1 /* CACHED */)),
        (!current.value)
          ? (openBlock(), createElementBlock("div", _hoisted_11, [
              createVNode(_component_el_icon, { style: {"font-size":"34px","color":"#c3d2df"} }, {
                default: withCtx(() => [
                  createVNode(unref(first_aid_kit_default))
                ]),
                _: 1 /* STABLE */
              }),
              _cache[12] || (_cache[12] = createBaseVNode("p", null, "从左侧队列选择患者开始分诊", -1 /* CACHED */))
            ]))
          : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
              createBaseVNode("div", _hoisted_12, [
                createBaseVNode("div", _hoisted_13, toDisplayString(current.value.patientName?.slice(0, 1)), 1 /* TEXT */),
                createBaseVNode("div", null, [
                  createBaseVNode("strong", null, toDisplayString(current.value.patientName), 1 /* TEXT */),
                  createBaseVNode("span", null, toDisplayString(current.value.gender === 'M' ? '男' : '女') + " · " + toDisplayString(current.value.age ?? '-') + " 岁 · " + toDisplayString(current.value.deptName) + " · " + toDisplayString(current.value.queueNo) + " 号", 1 /* TEXT */)
                ])
              ]),
              createVNode(_component_el_form, {
                model: form,
                "label-width": "76px"
              }, {
                default: withCtx(() => [
                  createVNode(_component_el_form_item, { label: "分诊级别" }, {
                    default: withCtx(() => [
                      createBaseVNode("div", _hoisted_14, [
                        (openBlock(), createElementBlock(Fragment, null, renderList(levels, (lv) => {
                          return createBaseVNode("button", {
                            key: lv.value,
                            type: "button",
                            class: normalizeClass(['level-item', { active: form.level === lv.value }]),
                            style: normalizeStyle({ '--lv': lv.color }),
                            onClick: $event => (form.level = lv.value)
                          }, [
                            createBaseVNode("strong", null, toDisplayString(lv.value), 1 /* TEXT */),
                            createBaseVNode("span", null, toDisplayString(lv.label), 1 /* TEXT */)
                          ], 14 /* CLASS, STYLE, PROPS */, _hoisted_15)
                        }), 64 /* STABLE_FRAGMENT */))
                      ])
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_form_item, { label: "主诉" }, {
                    default: withCtx(() => [
                      createVNode(_component_el_input, {
                        modelValue: form.chiefComplaint,
                        "onUpdate:modelValue": _cache[0] || (_cache[0] = $event => ((form.chiefComplaint) = $event)),
                        type: "textarea",
                        rows: 2,
                        maxlength: "255",
                        "show-word-limit": "",
                        placeholder: current.value.chiefComplaint || '患者主要症状'
                      }, null, 8 /* PROPS */, ["modelValue", "placeholder"])
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createBaseVNode("div", _hoisted_16, [
                    createVNode(_component_el_form_item, { label: "体温 ℃" }, {
                      default: withCtx(() => [
                        createVNode(_component_el_input_number, {
                          modelValue: form.temperature,
                          "onUpdate:modelValue": _cache[1] || (_cache[1] = $event => ((form.temperature) = $event)),
                          min: 30,
                          max: 45,
                          precision: 1,
                          step: 0.1,
                          "controls-position": "right",
                          style: {"width":"100%"}
                        }, null, 8 /* PROPS */, ["modelValue"])
                      ]),
                      _: 1 /* STABLE */
                    }),
                    createVNode(_component_el_form_item, { label: "脉搏" }, {
                      default: withCtx(() => [
                        createVNode(_component_el_input_number, {
                          modelValue: form.pulse,
                          "onUpdate:modelValue": _cache[2] || (_cache[2] = $event => ((form.pulse) = $event)),
                          min: 0,
                          max: 300,
                          "controls-position": "right",
                          style: {"width":"100%"}
                        }, null, 8 /* PROPS */, ["modelValue"])
                      ]),
                      _: 1 /* STABLE */
                    }),
                    createVNode(_component_el_form_item, { label: "呼吸" }, {
                      default: withCtx(() => [
                        createVNode(_component_el_input_number, {
                          modelValue: form.breathing,
                          "onUpdate:modelValue": _cache[3] || (_cache[3] = $event => ((form.breathing) = $event)),
                          min: 0,
                          max: 100,
                          "controls-position": "right",
                          style: {"width":"100%"}
                        }, null, 8 /* PROPS */, ["modelValue"])
                      ]),
                      _: 1 /* STABLE */
                    }),
                    createVNode(_component_el_form_item, { label: "血压" }, {
                      default: withCtx(() => [
                        createVNode(_component_el_input, {
                          modelValue: form.bloodPressure,
                          "onUpdate:modelValue": _cache[4] || (_cache[4] = $event => ((form.bloodPressure) = $event)),
                          placeholder: "如 120/80"
                        }, null, 8 /* PROPS */, ["modelValue"])
                      ]),
                      _: 1 /* STABLE */
                    })
                  ])
                ]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["model"]),
              createBaseVNode("div", _hoisted_17, [
                createVNode(_component_el_button, {
                  onClick: _cache[5] || (_cache[5] = $event => (current.value = null))
                }, {
                  default: withCtx(() => [...(_cache[13] || (_cache[13] = [
                    createTextVNode("取消", -1 /* CACHED */)
                  ]))]),
                  _: 1 /* STABLE */
                }),
                createVNode(_component_el_button, {
                  type: "primary",
                  loading: saving.value,
                  onClick: submit
                }, {
                  default: withCtx(() => [...(_cache[14] || (_cache[14] = [
                    createTextVNode("保存分诊", -1 /* CACHED */)
                  ]))]),
                  _: 1 /* STABLE */
                }, 8 /* PROPS */, ["loading"])
              ])
            ], 64 /* STABLE_FRAGMENT */))
      ])
    ])
  ]))
}
}

};
const TriageView = /*#__PURE__*/_export_sfc(_sfc_main, [['__scopeId',"data-v-746cb261"]]);

export { TriageView as default };
