import { k as ref, l as onMounted, L as openBlock, M as createElementBlock, P as createBaseVNode, a0 as createVNode, W as withCtx, u as unref, ak as resolveComponent, al as resolveDirective, _ as createTextVNode, ar as withKeys, X as withDirectives, O as createBlock, $ as toDisplayString, F as Fragment, ad as renderList, R as normalizeStyle, Z as createCommentVNode, p as reactive } from './vendor-Cx_Di7v0.js';
import { r as refresh_default, a as ElMessage, b as ElMessageBox } from './element-BlNxAkiw.js';
import { h as http } from './http-CvOHzN8j.js';
import { _ as _export_sfc } from './index-DXayXX5M.js';

const _hoisted_1 = { class: "page" };
const _hoisted_2 = { class: "page-head" };
const _hoisted_3 = { class: "panel" };
const _hoisted_4 = { class: "toolbar" };
const _hoisted_5 = { class: "amount-ins" };
const _hoisted_6 = { class: "amount-self" };
const _hoisted_7 = { class: "panel" };
const _hoisted_8 = { class: "toolbar" };
const _hoisted_9 = { class: "amount-self" };
const _hoisted_10 = {
  key: 1,
  class: "muted small"
};
const _hoisted_11 = { class: "pager" };
const _hoisted_12 = { class: "refund-summary" };
const _hoisted_13 = { class: "rs-head" };
const _hoisted_14 = { class: "mono" };
const _hoisted_15 = { class: "rs-grid" };
const _hoisted_16 = { class: "mono" };
const _hoisted_17 = { class: "amount-ins" };
const _hoisted_18 = { class: "amount-self" };
const _hoisted_19 = { class: "mono" };
const _hoisted_20 = {
  key: 0,
  class: "flow-tip"
};


const _sfc_main = {
  __name: 'RefundView',
  setup(__props) {

const tab = ref('refundable');
const refDate = ref(today());
const keyword = ref('');
const refundable = ref([]);
const loading = ref(false);

const records = ref([]);
const total = ref(0);
const loadingRecords = ref(false);
const query = reactive({ page: 1, size: 10, status: null, keyword: '' });

const refundDialog = ref(false);
const current = ref(null);
const reason = ref('');
const working = ref(false);

const statusMap = {
  PENDING: { text: '待处理', type: 'info' },
  REVERSED: { text: '已冲正', type: 'warning' },
  SUCCESS: { text: '退费成功', type: 'success' },
  FAILED: { text: '退费失败', type: 'danger' },
  MANUAL: { text: '挂起转人工', type: 'danger' }
};

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function money(v) { return Number(v || 0).toFixed(2) }
function formatTime(v) { return v ? String(v).replace('T', ' ').slice(0, 16) : '-' }

async function loadRefundable() {
  loading.value = true;
  try {
    const data = await http.get('/settlements', { page: 1, size: 100, status: 'SUCCESS', date: refDate.value, keyword: keyword.value || undefined });
    refundable.value = data.records || [];
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    loading.value = false;
  }
}

async function loadRecords() {
  loadingRecords.value = true;
  try {
    const data = await http.get('/refunds', { ...query });
    records.value = data.records || [];
    total.value = data.total || 0;
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    loadingRecords.value = false;
  }
}

function loadAll() {
  loadRefundable();
  loadRecords();
}

function openRefund(row) {
  current.value = row;
  reason.value = '';
  refundDialog.value = true;
}

async function submitRefund() {
  if (!reason.value.trim()) {
    ElMessage.warning('请填写退费原因');
    return
  }
  working.value = true;
  try {
    const data = await http.post('/refunds', { settleId: current.value.id, reason: reason.value });
    refundDialog.value = false;
    if (data.status === 'SUCCESS') {
      ElMessage.success('退费成功，票据已作废');
    } else if (data.status === 'MANUAL') {
      ElMessageBox.alert(`医保冲正未成功，退费单已挂起转人工：${data.failReason || '请稍后重试'}`, '退费挂起', { type: 'warning' });
    } else {
      ElMessage.warning(`退费状态：${statusMap[data.status]?.text || data.status}`);
    }
    loadAll();
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    working.value = false;
  }
}

async function retry(row) {
  try {
    await ElMessageBox.confirm('将重新发起医保冲正，成功后才执行本地退款。是否继续？', '重试冲正', { type: 'warning' });
    const data = await http.post(`/refunds/${row.id}/retry`);
    if (data.status === 'SUCCESS') ElMessage.success('冲正成功，退费已完成');
    else ElMessage.warning(data.failReason || '仍未冲正成功，已保持挂起');
    loadAll();
  } catch (e) {
    if (e !== 'cancel' && e !== 'close') ElMessage.error(e.message || '重试失败');
  }
}

onMounted(loadAll);

return (_ctx, _cache) => {
  const _component_el_button = resolveComponent("el-button");
  const _component_el_alert = resolveComponent("el-alert");
  const _component_el_date_picker = resolveComponent("el-date-picker");
  const _component_el_input = resolveComponent("el-input");
  const _component_el_table_column = resolveComponent("el-table-column");
  const _component_el_tag = resolveComponent("el-tag");
  const _component_el_table = resolveComponent("el-table");
  const _component_el_tab_pane = resolveComponent("el-tab-pane");
  const _component_el_option = resolveComponent("el-option");
  const _component_el_select = resolveComponent("el-select");
  const _component_el_pagination = resolveComponent("el-pagination");
  const _component_el_tabs = resolveComponent("el-tabs");
  const _component_el_form_item = resolveComponent("el-form-item");
  const _component_el_form = resolveComponent("el-form");
  const _component_el_dialog = resolveComponent("el-dialog");
  const _directive_loading = resolveDirective("loading");

  return (openBlock(), createElementBlock("div", _hoisted_1, [
    createBaseVNode("div", _hoisted_2, [
      _cache[11] || (_cache[11] = createBaseVNode("div", null, [
        createBaseVNode("h1", { class: "page-title" }, "退费与冲正"),
        createBaseVNode("p", { class: "page-sub" }, "严格执行“医保冲正 → 本地退款 → 票据作废”，未冲正不得退款")
      ], -1 /* CACHED */)),
      createVNode(_component_el_button, {
        icon: unref(refresh_default),
        onClick: loadAll
      }, {
        default: withCtx(() => [...(_cache[10] || (_cache[10] = [
          createTextVNode("刷新", -1 /* CACHED */)
        ]))]),
        _: 1 /* STABLE */
      }, 8 /* PROPS */, ["icon"])
    ]),
    createVNode(_component_el_alert, {
      type: "warning",
      closable: false,
      "show-icon": ""
    }, {
      title: withCtx(() => [...(_cache[12] || (_cache[12] = [
        createTextVNode(" 退费顺序：先向医保平台发起冲正，冲正成功后才执行本地退款并作废票据；冲正失败将挂起转人工，未冲正前不会退款。 ", -1 /* CACHED */)
      ]))]),
      _: 1 /* STABLE */
    }),
    createVNode(_component_el_tabs, {
      modelValue: tab.value,
      "onUpdate:modelValue": _cache[6] || (_cache[6] = $event => ((tab).value = $event)),
      class: "main-tabs"
    }, {
      default: withCtx(() => [
        createVNode(_component_el_tab_pane, {
          label: "可退费结算单",
          name: "refundable"
        }, {
          default: withCtx(() => [
            createBaseVNode("section", _hoisted_3, [
              createBaseVNode("div", _hoisted_4, [
                createVNode(_component_el_date_picker, {
                  modelValue: refDate.value,
                  "onUpdate:modelValue": _cache[0] || (_cache[0] = $event => ((refDate).value = $event)),
                  type: "date",
                  "value-format": "YYYY-MM-DD",
                  placeholder: "结算日期",
                  style: {"width":"150px"},
                  onChange: loadRefundable
                }, null, 8 /* PROPS */, ["modelValue"]),
                createVNode(_component_el_input, {
                  modelValue: keyword.value,
                  "onUpdate:modelValue": _cache[1] || (_cache[1] = $event => ((keyword).value = $event)),
                  placeholder: "结算号 / 业务单号 / 患者",
                  clearable: "",
                  style: {"width":"260px"},
                  onKeyup: withKeys(loadRefundable, ["enter"]),
                  onClear: loadRefundable
                }, null, 8 /* PROPS */, ["modelValue"]),
                createVNode(_component_el_button, { onClick: loadRefundable }, {
                  default: withCtx(() => [...(_cache[13] || (_cache[13] = [
                    createTextVNode("查询", -1 /* CACHED */)
                  ]))]),
                  _: 1 /* STABLE */
                }),
                _cache[14] || (_cache[14] = createBaseVNode("div", { class: "spacer" }, null, -1 /* CACHED */)),
                _cache[15] || (_cache[15] = createBaseVNode("span", { class: "muted small" }, "仅显示结算成功且未退费的单据", -1 /* CACHED */))
              ]),
              withDirectives((openBlock(), createBlock(_component_el_table, {
                data: refundable.value,
                stripe: "",
                "empty-text": "暂无可退费结算单"
              }, {
                default: withCtx(() => [
                  createVNode(_component_el_table_column, {
                    prop: "settleNo",
                    label: "结算单号",
                    width: "170"
                  }),
                  createVNode(_component_el_table_column, {
                    prop: "bizNo",
                    label: "业务单号",
                    width: "160"
                  }),
                  createVNode(_component_el_table_column, {
                    prop: "patientName",
                    label: "患者",
                    width: "100"
                  }),
                  createVNode(_component_el_table_column, {
                    label: "方式",
                    width: "90"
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
                    label: "总额",
                    width: "110"
                  }, {
                    default: withCtx(({ row }) => [
                      createTextVNode("¥" + toDisplayString(money(row.totalAmount)), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "医保支付",
                    width: "110"
                  }, {
                    default: withCtx(({ row }) => [
                      createBaseVNode("span", _hoisted_5, "¥" + toDisplayString(money(row.insuranceAmount)), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "个人自付",
                    width: "110"
                  }, {
                    default: withCtx(({ row }) => [
                      createBaseVNode("span", _hoisted_6, "¥" + toDisplayString(money(row.selfAmount)), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    prop: "invoiceNo",
                    label: "票据号",
                    width: "150"
                  }),
                  createVNode(_component_el_table_column, {
                    label: "结算时间",
                    "min-width": "145"
                  }, {
                    default: withCtx(({ row }) => [
                      createTextVNode(toDisplayString(formatTime(row.paidAt)), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "操作",
                    width: "110",
                    fixed: "right"
                  }, {
                    default: withCtx(({ row }) => [
                      createVNode(_component_el_button, {
                        type: "danger",
                        plain: "",
                        size: "small",
                        onClick: $event => (openRefund(row))
                      }, {
                        default: withCtx(() => [...(_cache[16] || (_cache[16] = [
                          createTextVNode("退费", -1 /* CACHED */)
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
          label: "退费记录",
          name: "records"
        }, {
          default: withCtx(() => [
            createBaseVNode("section", _hoisted_7, [
              createBaseVNode("div", _hoisted_8, [
                createVNode(_component_el_select, {
                  modelValue: query.status,
                  "onUpdate:modelValue": _cache[2] || (_cache[2] = $event => ((query.status) = $event)),
                  placeholder: "全部状态",
                  clearable: "",
                  style: {"width":"140px"},
                  onChange: loadRecords
                }, {
                  default: withCtx(() => [
                    (openBlock(), createElementBlock(Fragment, null, renderList(statusMap, (v, k) => {
                      return createVNode(_component_el_option, {
                        key: k,
                        label: v.text,
                        value: k
                      }, null, 8 /* PROPS */, ["label", "value"])
                    }), 64 /* STABLE_FRAGMENT */))
                  ]),
                  _: 1 /* STABLE */
                }, 8 /* PROPS */, ["modelValue"]),
                createVNode(_component_el_input, {
                  modelValue: query.keyword,
                  "onUpdate:modelValue": _cache[3] || (_cache[3] = $event => ((query.keyword) = $event)),
                  placeholder: "退费号 / 结算号 / 患者",
                  clearable: "",
                  style: {"width":"260px"},
                  onKeyup: withKeys(loadRecords, ["enter"]),
                  onClear: loadRecords
                }, null, 8 /* PROPS */, ["modelValue"]),
                createVNode(_component_el_button, { onClick: loadRecords }, {
                  default: withCtx(() => [...(_cache[17] || (_cache[17] = [
                    createTextVNode("查询", -1 /* CACHED */)
                  ]))]),
                  _: 1 /* STABLE */
                })
              ]),
              withDirectives((openBlock(), createBlock(_component_el_table, {
                data: records.value,
                stripe: "",
                "empty-text": "暂无退费记录"
              }, {
                default: withCtx(() => [
                  createVNode(_component_el_table_column, {
                    prop: "refundNo",
                    label: "退费单号",
                    width: "170"
                  }),
                  createVNode(_component_el_table_column, {
                    prop: "settleNo",
                    label: "原结算单号",
                    width: "170"
                  }),
                  createVNode(_component_el_table_column, {
                    label: "方式",
                    width: "90"
                  }, {
                    default: withCtx(({ row }) => [
                      createVNode(_component_el_tag, {
                        size: "small",
                        type: row.refundType === 'INSURANCE' ? 'success' : 'info',
                        effect: "plain"
                      }, {
                        default: withCtx(() => [
                          createTextVNode(toDisplayString(row.refundType === 'INSURANCE' ? '医保' : '自费'), 1 /* TEXT */)
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["type"])
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "退费金额",
                    width: "110"
                  }, {
                    default: withCtx(({ row }) => [
                      createBaseVNode("span", _hoisted_9, "¥" + toDisplayString(money(row.amount)), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "状态",
                    width: "110"
                  }, {
                    default: withCtx(({ row }) => [
                      createVNode(_component_el_tag, {
                        size: "small",
                        type: statusMap[row.status]?.type || 'info',
                        effect: "light"
                      }, {
                        default: withCtx(() => [
                          createTextVNode(toDisplayString(statusMap[row.status]?.text || row.status), 1 /* TEXT */)
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["type"])
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    prop: "reason",
                    label: "退费原因",
                    "min-width": "160",
                    "show-overflow-tooltip": ""
                  }),
                  createVNode(_component_el_table_column, {
                    prop: "operatorName",
                    label: "操作员",
                    width: "90"
                  }),
                  createVNode(_component_el_table_column, {
                    label: "失败原因",
                    "min-width": "160",
                    "show-overflow-tooltip": ""
                  }, {
                    default: withCtx(({ row }) => [
                      createBaseVNode("span", {
                        style: normalizeStyle({ color: row.failReason ? '#c0392b' : '#9aa9b7' })
                      }, toDisplayString(row.failReason || '-'), 5 /* TEXT, STYLE */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "申请时间",
                    width: "150"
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
                      (row.status === 'MANUAL' || row.status === 'PENDING')
                        ? (openBlock(), createBlock(_component_el_button, {
                            key: 0,
                            link: "",
                            type: "warning",
                            onClick: $event => (retry(row))
                          }, {
                            default: withCtx(() => [...(_cache[18] || (_cache[18] = [
                              createTextVNode("重试冲正", -1 /* CACHED */)
                            ]))]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"]))
                        : (openBlock(), createElementBlock("span", _hoisted_10, "—"))
                    ]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["data"])), [
                [_directive_loading, loadingRecords.value]
              ]),
              createBaseVNode("div", _hoisted_11, [
                createVNode(_component_el_pagination, {
                  "current-page": query.page,
                  "onUpdate:currentPage": _cache[4] || (_cache[4] = $event => ((query.page) = $event)),
                  "page-size": query.size,
                  "onUpdate:pageSize": _cache[5] || (_cache[5] = $event => ((query.size) = $event)),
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
      modelValue: refundDialog.value,
      "onUpdate:modelValue": _cache[9] || (_cache[9] = $event => ((refundDialog).value = $event)),
      title: "退费办理",
      width: "560px",
      "close-on-click-modal": false
    }, {
      footer: withCtx(() => [
        createVNode(_component_el_button, {
          onClick: _cache[8] || (_cache[8] = $event => (refundDialog.value = false))
        }, {
          default: withCtx(() => [...(_cache[26] || (_cache[26] = [
            createTextVNode("取消", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }),
        createVNode(_component_el_button, {
          type: "danger",
          loading: working.value,
          onClick: submitRefund
        }, {
          default: withCtx(() => [...(_cache[27] || (_cache[27] = [
            createTextVNode("确认退费", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["loading"])
      ]),
      default: withCtx(() => [
        (current.value)
          ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
              createBaseVNode("div", _hoisted_12, [
                createBaseVNode("div", _hoisted_13, [
                  createBaseVNode("span", _hoisted_14, toDisplayString(current.value.settleNo), 1 /* TEXT */),
                  createVNode(_component_el_tag, {
                    size: "small",
                    type: current.value.settleType === 'INSURANCE' ? 'success' : 'info',
                    effect: "plain"
                  }, {
                    default: withCtx(() => [
                      createTextVNode(toDisplayString(current.value.settleType === 'INSURANCE' ? '医保结算' : '纯自费'), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["type"])
                ]),
                createBaseVNode("div", _hoisted_15, [
                  createBaseVNode("div", null, [
                    _cache[19] || (_cache[19] = createBaseVNode("span", null, "患者", -1 /* CACHED */)),
                    createBaseVNode("strong", null, toDisplayString(current.value.patientName), 1 /* TEXT */)
                  ]),
                  createBaseVNode("div", null, [
                    _cache[20] || (_cache[20] = createBaseVNode("span", null, "业务单号", -1 /* CACHED */)),
                    createBaseVNode("strong", _hoisted_16, toDisplayString(current.value.bizNo), 1 /* TEXT */)
                  ]),
                  createBaseVNode("div", null, [
                    _cache[21] || (_cache[21] = createBaseVNode("span", null, "医疗总费用", -1 /* CACHED */)),
                    createBaseVNode("strong", null, "¥" + toDisplayString(money(current.value.totalAmount)), 1 /* TEXT */)
                  ]),
                  createBaseVNode("div", null, [
                    _cache[22] || (_cache[22] = createBaseVNode("span", null, "医保支付", -1 /* CACHED */)),
                    createBaseVNode("strong", _hoisted_17, "¥" + toDisplayString(money(current.value.insuranceAmount)), 1 /* TEXT */)
                  ]),
                  createBaseVNode("div", null, [
                    _cache[23] || (_cache[23] = createBaseVNode("span", null, "个人自付", -1 /* CACHED */)),
                    createBaseVNode("strong", _hoisted_18, "¥" + toDisplayString(money(current.value.selfAmount)), 1 /* TEXT */)
                  ]),
                  createBaseVNode("div", null, [
                    _cache[24] || (_cache[24] = createBaseVNode("span", null, "票据号", -1 /* CACHED */)),
                    createBaseVNode("strong", _hoisted_19, toDisplayString(current.value.invoiceNo || '-'), 1 /* TEXT */)
                  ])
                ])
              ]),
              (current.value.settleType === 'INSURANCE')
                ? (openBlock(), createElementBlock("div", _hoisted_20, [...(_cache[25] || (_cache[25] = [
                    createBaseVNode("div", { class: "flow-step" }, [
                      createTextVNode("1"),
                      createBaseVNode("span", null, "医保冲正")
                    ], -1 /* CACHED */),
                    createBaseVNode("div", { class: "flow-arrow" }, "→", -1 /* CACHED */),
                    createBaseVNode("div", { class: "flow-step" }, [
                      createTextVNode("2"),
                      createBaseVNode("span", null, "本地退款")
                    ], -1 /* CACHED */),
                    createBaseVNode("div", { class: "flow-arrow" }, "→", -1 /* CACHED */),
                    createBaseVNode("div", { class: "flow-step" }, [
                      createTextVNode("3"),
                      createBaseVNode("span", null, "票据作废")
                    ], -1 /* CACHED */)
                  ]))]))
                : createCommentVNode("v-if", true),
              createVNode(_component_el_form, { "label-width": "80px" }, {
                default: withCtx(() => [
                  createVNode(_component_el_form_item, { label: "退费金额" }, {
                    default: withCtx(() => [
                      createVNode(_component_el_input, {
                        "model-value": `¥ ${money(current.value.totalAmount)}`,
                        disabled: ""
                      }, null, 8 /* PROPS */, ["model-value"])
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_form_item, {
                    label: "退费原因",
                    required: ""
                  }, {
                    default: withCtx(() => [
                      createVNode(_component_el_input, {
                        modelValue: reason.value,
                        "onUpdate:modelValue": _cache[7] || (_cache[7] = $event => ((reason).value = $event)),
                        type: "textarea",
                        rows: 3,
                        maxlength: "255",
                        "show-word-limit": "",
                        placeholder: "请填写退费原因，将记入审计日志"
                      }, null, 8 /* PROPS */, ["modelValue"])
                    ]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              }),
              createVNode(_component_el_alert, {
                type: "warning",
                closable: false,
                "show-icon": "",
                title: "退费后原处方 / 检验单将回到未结算状态，票据同步作废；已发药处方与已出报告的检验单不允许退费。"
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
const RefundView = /*#__PURE__*/_export_sfc(_sfc_main, [['__scopeId',"data-v-ddcea718"]]);

export { RefundView as default };
