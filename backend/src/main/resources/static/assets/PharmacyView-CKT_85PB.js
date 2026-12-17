import { k as ref, l as onMounted, L as openBlock, M as createElementBlock, P as createBaseVNode, a0 as createVNode, W as withCtx, u as unref, ak as resolveComponent, al as resolveDirective, _ as createTextVNode, ar as withKeys, X as withDirectives, O as createBlock, $ as toDisplayString, F as Fragment, ad as renderList, Z as createCommentVNode, p as reactive } from './vendor-Cx_Di7v0.js';
import { r as refresh_default, s as search_default, a as ElMessage } from './element-BlNxAkiw.js';
import { h as http } from './http-CvOapnSF.js';
import { _ as _export_sfc } from './index-BdzFTMWP.js';

const _hoisted_1 = { class: "page" };
const _hoisted_2 = { class: "page-head" };
const _hoisted_3 = { class: "panel" };
const _hoisted_4 = { class: "toolbar" };
const _hoisted_5 = { class: "amount" };
const _hoisted_6 = { class: "panel" };
const _hoisted_7 = { class: "toolbar" };
const _hoisted_8 = { class: "pager" };
const _hoisted_9 = { class: "rx-head" };
const _hoisted_10 = { class: "rh-avatar" };
const _hoisted_11 = { class: "rh-info" };


const _sfc_main = {
  __name: 'PharmacyView',
  setup(__props) {

const tab = ref('pending');
const pendingList = ref([]);
const loading = ref(false);
const keyword = ref('');

const records = ref([]);
const total = ref(0);
const loadingRecords = ref(false);
const recordDate = ref(today());
const recordKeyword = ref('');
const query = reactive({ page: 1, size: 10 });

const dispenseDialog = ref(false);
const current = ref(null);
const remark = ref('');
const working = ref(false);

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function money(v) { return Number(v || 0).toFixed(2) }
function formatTime(v) { return v ? String(v).replace('T', ' ').slice(0, 16) : '-' }

async function loadPending() {
  loading.value = true;
  try {
    pendingList.value = await http.get('/pharmacy/pending', { keyword: keyword.value || undefined });
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    loading.value = false;
  }
}

async function loadRecords() {
  loadingRecords.value = true;
  try {
    const data = await http.get('/pharmacy/records', { ...query, date: recordDate.value, keyword: recordKeyword.value || undefined });
    records.value = data.records || [];
    total.value = data.total || 0;
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    loadingRecords.value = false;
  }
}

function loadAll() {
  loadPending();
  loadRecords();
}

function openDispense(row) {
  current.value = row;
  remark.value = '';
  dispenseDialog.value = true;
}

async function confirmDispense() {
  working.value = true;
  try {
    await http.post(`/pharmacy/${current.value.id}/dispense`, { remark: remark.value });
    ElMessage.success('发药完成，处方状态已回写');
    dispenseDialog.value = false;
    loadAll();
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    working.value = false;
  }
}

onMounted(loadAll);

return (_ctx, _cache) => {
  const _component_el_button = resolveComponent("el-button");
  const _component_el_badge = resolveComponent("el-badge");
  const _component_el_icon = resolveComponent("el-icon");
  const _component_el_input = resolveComponent("el-input");
  const _component_el_table_column = resolveComponent("el-table-column");
  const _component_el_tag = resolveComponent("el-tag");
  const _component_el_table = resolveComponent("el-table");
  const _component_el_tab_pane = resolveComponent("el-tab-pane");
  const _component_el_date_picker = resolveComponent("el-date-picker");
  const _component_el_pagination = resolveComponent("el-pagination");
  const _component_el_tabs = resolveComponent("el-tabs");
  const _component_el_form_item = resolveComponent("el-form-item");
  const _component_el_form = resolveComponent("el-form");
  const _component_el_alert = resolveComponent("el-alert");
  const _component_el_dialog = resolveComponent("el-dialog");
  const _directive_loading = resolveDirective("loading");

  return (openBlock(), createElementBlock("div", _hoisted_1, [
    createBaseVNode("div", _hoisted_2, [
      _cache[10] || (_cache[10] = createBaseVNode("div", null, [
        createBaseVNode("h1", { class: "page-title" }, "药房发药"),
        createBaseVNode("p", { class: "page-sub" }, "仅对已缴费处方发药，发药后处方状态回写为已发药")
      ], -1 /* CACHED */)),
      createVNode(_component_el_button, {
        icon: unref(refresh_default),
        onClick: loadAll
      }, {
        default: withCtx(() => [...(_cache[9] || (_cache[9] = [
          createTextVNode("刷新", -1 /* CACHED */)
        ]))]),
        _: 1 /* STABLE */
      }, 8 /* PROPS */, ["icon"])
    ]),
    createVNode(_component_el_tabs, {
      modelValue: tab.value,
      "onUpdate:modelValue": _cache[5] || (_cache[5] = $event => ((tab).value = $event)),
      class: "main-tabs"
    }, {
      default: withCtx(() => [
        createVNode(_component_el_tab_pane, { name: "pending" }, {
          label: withCtx(() => [
            _cache[11] || (_cache[11] = createTextVNode("待发药 ", -1 /* CACHED */)),
            createVNode(_component_el_badge, {
              value: pendingList.value.length,
              hidden: !pendingList.value.length,
              type: "danger"
            }, null, 8 /* PROPS */, ["value", "hidden"])
          ]),
          default: withCtx(() => [
            createBaseVNode("section", _hoisted_3, [
              createBaseVNode("div", _hoisted_4, [
                createVNode(_component_el_input, {
                  modelValue: keyword.value,
                  "onUpdate:modelValue": _cache[0] || (_cache[0] = $event => ((keyword).value = $event)),
                  placeholder: "处方号 / 患者姓名",
                  clearable: "",
                  style: {"width":"280px"},
                  onKeyup: withKeys(loadPending, ["enter"]),
                  onClear: loadPending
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
                createVNode(_component_el_button, { onClick: loadPending }, {
                  default: withCtx(() => [...(_cache[12] || (_cache[12] = [
                    createTextVNode("查询", -1 /* CACHED */)
                  ]))]),
                  _: 1 /* STABLE */
                }),
                _cache[13] || (_cache[13] = createBaseVNode("div", { class: "spacer" }, null, -1 /* CACHED */)),
                _cache[14] || (_cache[14] = createBaseVNode("span", { class: "muted small" }, "请核对患者姓名与药品明细后再发药", -1 /* CACHED */))
              ]),
              withDirectives((openBlock(), createBlock(_component_el_table, {
                data: pendingList.value,
                stripe: "",
                "empty-text": "暂无待发药处方"
              }, {
                default: withCtx(() => [
                  createVNode(_component_el_table_column, {
                    prop: "prescriptionNo",
                    label: "处方号",
                    width: "170"
                  }),
                  createVNode(_component_el_table_column, {
                    prop: "patientName",
                    label: "患者",
                    width: "110"
                  }),
                  createVNode(_component_el_table_column, {
                    prop: "doctorName",
                    label: "开方医生",
                    width: "110"
                  }),
                  createVNode(_component_el_table_column, {
                    label: "类型",
                    width: "90"
                  }, {
                    default: withCtx(({ row }) => [
                      createVNode(_component_el_tag, {
                        size: "small",
                        effect: "plain"
                      }, {
                        default: withCtx(() => [
                          createTextVNode(toDisplayString(row.type === 'CHINESE' ? '中药' : '西药'), 1 /* TEXT */)
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1024 /* DYNAMIC_SLOTS */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "药品数",
                    width: "90",
                    align: "center"
                  }, {
                    default: withCtx(({ row }) => [
                      createTextVNode(toDisplayString(row.items?.length || 0), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "金额",
                    width: "110"
                  }, {
                    default: withCtx(({ row }) => [
                      createBaseVNode("span", _hoisted_5, "¥" + toDisplayString(money(row.totalAmount)), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "结算方式",
                    width: "100"
                  }, {
                    default: withCtx(({ row }) => [
                      createVNode(_component_el_tag, {
                        size: "small",
                        type: row.settleType === 'INSURANCE' ? 'success' : 'info',
                        effect: "plain"
                      }, {
                        default: withCtx(() => [
                          createTextVNode(toDisplayString(row.settleType === 'INSURANCE' ? '医保' : '自费'), 1 /* TEXT */)
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["type"])
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "开方时间",
                    "min-width": "150"
                  }, {
                    default: withCtx(({ row }) => [
                      createTextVNode(toDisplayString(formatTime(row.createdAt)), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "操作",
                    width: "120",
                    fixed: "right"
                  }, {
                    default: withCtx(({ row }) => [
                      createVNode(_component_el_button, {
                        type: "primary",
                        size: "small",
                        onClick: $event => (openDispense(row))
                      }, {
                        default: withCtx(() => [...(_cache[15] || (_cache[15] = [
                          createTextVNode("核对发药", -1 /* CACHED */)
                        ]))]),
                        _: 1 /* STABLE */
                      }, 8 /* PROPS */, ["onClick"])
                    ]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["data"])), [
                [_directive_loading, loading.value]
              ])
            ])
          ]),
          _: 1 /* STABLE */
        }),
        createVNode(_component_el_tab_pane, {
          label: "发药记录",
          name: "records"
        }, {
          default: withCtx(() => [
            createBaseVNode("section", _hoisted_6, [
              createBaseVNode("div", _hoisted_7, [
                createVNode(_component_el_date_picker, {
                  modelValue: recordDate.value,
                  "onUpdate:modelValue": _cache[1] || (_cache[1] = $event => ((recordDate).value = $event)),
                  type: "date",
                  "value-format": "YYYY-MM-DD",
                  placeholder: "发药日期",
                  style: {"width":"150px"},
                  onChange: loadRecords
                }, null, 8 /* PROPS */, ["modelValue"]),
                createVNode(_component_el_input, {
                  modelValue: recordKeyword.value,
                  "onUpdate:modelValue": _cache[2] || (_cache[2] = $event => ((recordKeyword).value = $event)),
                  placeholder: "处方号 / 患者",
                  clearable: "",
                  style: {"width":"230px"},
                  onKeyup: withKeys(loadRecords, ["enter"]),
                  onClear: loadRecords
                }, null, 8 /* PROPS */, ["modelValue"]),
                createVNode(_component_el_button, { onClick: loadRecords }, {
                  default: withCtx(() => [...(_cache[16] || (_cache[16] = [
                    createTextVNode("查询", -1 /* CACHED */)
                  ]))]),
                  _: 1 /* STABLE */
                })
              ]),
              withDirectives((openBlock(), createBlock(_component_el_table, {
                data: records.value,
                stripe: "",
                "empty-text": "暂无发药记录"
              }, {
                default: withCtx(() => [
                  createVNode(_component_el_table_column, {
                    prop: "prescriptionNo",
                    label: "处方号",
                    width: "170"
                  }),
                  createVNode(_component_el_table_column, {
                    prop: "patientName",
                    label: "患者",
                    width: "110"
                  }),
                  createVNode(_component_el_table_column, {
                    prop: "pharmacistName",
                    label: "发药药师",
                    width: "110"
                  }),
                  createVNode(_component_el_table_column, {
                    label: "药品明细",
                    "min-width": "260"
                  }, {
                    default: withCtx(({ row }) => [
                      (openBlock(true), createElementBlock(Fragment, null, renderList(row.items, (it, i) => {
                        return (openBlock(), createElementBlock("span", {
                          key: i,
                          class: "drug-chip"
                        }, toDisplayString(it.drugName) + " ×" + toDisplayString(it.quantity), 1 /* TEXT */))
                      }), 128 /* KEYED_FRAGMENT */))
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "发药时间",
                    width: "160"
                  }, {
                    default: withCtx(({ row }) => [
                      createTextVNode(toDisplayString(formatTime(row.dispensedAt)), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["data"])), [
                [_directive_loading, loadingRecords.value]
              ]),
              createBaseVNode("div", _hoisted_8, [
                createVNode(_component_el_pagination, {
                  "current-page": query.page,
                  "onUpdate:currentPage": _cache[3] || (_cache[3] = $event => ((query.page) = $event)),
                  "page-size": query.size,
                  "onUpdate:pageSize": _cache[4] || (_cache[4] = $event => ((query.size) = $event)),
                  total: total.value,
                  "page-sizes": [10, 20, 50],
                  layout: "total, sizes, prev, pager, next",
                  onCurrentChange: loadRecords,
                  onSizeChange: loadRecords
                }, null, 8 /* PROPS */, ["current-page", "page-size", "total"])
              ])
            ])
          ]),
          _: 1 /* STABLE */
        })
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue"]),
    createVNode(_component_el_dialog, {
      modelValue: dispenseDialog.value,
      "onUpdate:modelValue": _cache[8] || (_cache[8] = $event => ((dispenseDialog).value = $event)),
      title: "处方核对与发药",
      width: "620px",
      "close-on-click-modal": false
    }, {
      footer: withCtx(() => [
        createVNode(_component_el_button, {
          onClick: _cache[7] || (_cache[7] = $event => (dispenseDialog.value = false))
        }, {
          default: withCtx(() => [...(_cache[17] || (_cache[17] = [
            createTextVNode("取消", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }),
        createVNode(_component_el_button, {
          type: "primary",
          loading: working.value,
          onClick: confirmDispense
        }, {
          default: withCtx(() => [...(_cache[18] || (_cache[18] = [
            createTextVNode("确认发药", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["loading"])
      ]),
      default: withCtx(() => [
        (current.value)
          ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
              createBaseVNode("div", _hoisted_9, [
                createBaseVNode("div", _hoisted_10, toDisplayString(current.value.patientName?.slice(0, 1)), 1 /* TEXT */),
                createBaseVNode("div", _hoisted_11, [
                  createBaseVNode("strong", null, toDisplayString(current.value.patientName), 1 /* TEXT */),
                  createBaseVNode("span", null, toDisplayString(current.value.prescriptionNo) + " · " + toDisplayString(current.value.type === 'CHINESE' ? '中药处方' : '西药处方') + " · " + toDisplayString(current.value.doctorName), 1 /* TEXT */)
                ]),
                createVNode(_component_el_tag, {
                  type: "success",
                  effect: "plain"
                }, {
                  default: withCtx(() => [
                    createTextVNode(toDisplayString(current.value.settleType === 'INSURANCE' ? '医保已结算' : '自费已结算'), 1 /* TEXT */)
                  ]),
                  _: 1 /* STABLE */
                })
              ]),
              createVNode(_component_el_table, {
                data: current.value.items,
                size: "small",
                border: ""
              }, {
                default: withCtx(() => [
                  createVNode(_component_el_table_column, {
                    prop: "drugName",
                    label: "药品名称",
                    "min-width": "160"
                  }),
                  createVNode(_component_el_table_column, {
                    prop: "spec",
                    label: "规格",
                    width: "120"
                  }),
                  createVNode(_component_el_table_column, {
                    prop: "unit",
                    label: "单位",
                    width: "70",
                    align: "center"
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
                    "min-width": "120"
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
                  })
                ]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["data"]),
              createVNode(_component_el_form, {
                "label-width": "76px",
                style: {"margin-top":"16px"}
              }, {
                default: withCtx(() => [
                  createVNode(_component_el_form_item, { label: "发药备注" }, {
                    default: withCtx(() => [
                      createVNode(_component_el_input, {
                        modelValue: remark.value,
                        "onUpdate:modelValue": _cache[6] || (_cache[6] = $event => ((remark).value = $event)),
                        type: "textarea",
                        rows: 2,
                        maxlength: "255",
                        placeholder: "可填写用法交代、缺药替代等"
                      }, null, 8 /* PROPS */, ["modelValue"])
                    ]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              }),
              createVNode(_component_el_alert, {
                type: "info",
                closable: false,
                "show-icon": "",
                title: "确认发药后处方将锁定为“已发药”，不能再退费；如患者退药，请按院内退药流程处理。"
              })
            ], 64 /* STABLE_FRAGMENT */))
          : createCommentVNode("v-if", true)
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue"])
  ]))
}
}

};
const PharmacyView = /*#__PURE__*/_export_sfc(_sfc_main, [['__scopeId',"data-v-087b5218"]]);

export { PharmacyView as default };
