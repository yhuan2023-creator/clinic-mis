import { p as reactive, l as onMounted, L as openBlock, M as createElementBlock, P as createBaseVNode, a0 as createVNode, W as withCtx, u as unref, Z as createCommentVNode, ak as resolveComponent, k as ref, al as resolveDirective, _ as createTextVNode, $ as toDisplayString, ar as withKeys, X as withDirectives, O as createBlock, F as Fragment, ad as renderList, S as normalizeClass, R as normalizeStyle, c as computed } from './vendor-Cx_Di7v0.js';
import { r as refresh_default, s as search_default, m as money_default, w as wallet_default, a as ElMessage } from './element-BlNxAkiw.js';
import { h as http } from './http-DXerR3gC.js';
import { _ as _export_sfc } from './index-2TzUuj3p.js';

const _hoisted_1 = { class: "page" };
const _hoisted_2 = { class: "page-head" };
const _hoisted_3 = { class: "head-actions" };
const _hoisted_4 = { class: "panel" };
const _hoisted_5 = { class: "toolbar" };
const _hoisted_6 = { class: "muted small" };
const _hoisted_7 = { class: "amount" };
const _hoisted_8 = { class: "panel" };
const _hoisted_9 = { class: "toolbar" };
const _hoisted_10 = { class: "amount-ins" };
const _hoisted_11 = { class: "amount-self" };
const _hoisted_12 = { class: "pager" };
const _hoisted_13 = { class: "bill-head" };
const _hoisted_14 = { class: "bh-type" };
const _hoisted_15 = { class: "bh-main" };
const _hoisted_16 = { class: "bh-amount" };
const _hoisted_17 = { class: "settle-choice" };
const _hoisted_18 = { class: "cc-icon ins" };
const _hoisted_19 = { class: "cc-icon self" };
const _hoisted_20 = { class: "settle-summary" };
const _hoisted_21 = { class: "ss-row" };
const _hoisted_22 = { class: "mono" };
const _hoisted_23 = { class: "ss-row" };
const _hoisted_24 = { class: "ss-row" };
const _hoisted_25 = { class: "ss-row ins" };
const _hoisted_26 = { class: "ss-row self" };
const _hoisted_27 = {
  key: 0,
  class: "ss-row"
};
const _hoisted_28 = { class: "mono" };


const _sfc_main = {
  __name: 'CashierView',
  setup(__props) {

const tab = ref('pending');
const bills = ref([]);
const billKeyword = ref('');
const loadingBills = ref(false);

const records = ref([]);
const total = ref(0);
const loadingRecords = ref(false);
const query = reactive({ page: 1, size: 10, status: null, settleType: null, date: today(), keyword: '' });

const settleDialog = ref(false);
const settleType = ref('INSURANCE');
const bill = ref(null);
const settle = ref(null);
const step = ref('choose');
const working = ref(false);

const detailDialog = ref(false);
const detail = ref(null);

const statusMap = {
  PENDING: { text: '待结算', type: 'info' },
  SETTLING: { text: '结算中', type: 'warning' },
  SUCCESS: { text: '结算成功', type: 'success' },
  FAILED: { text: '结算失败', type: 'danger' },
  UNKNOWN: { text: '结果未知', type: 'warning' },
  REVERSED: { text: '已冲正', type: 'info' }
};

const mockMode = computed(() => {
  return localStorage.getItem('clinic_mock_mode') || '正常'
});

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function money(v) { return Number(v || 0).toFixed(2) }
function formatTime(v) { return v ? String(v).replace('T', ' ').slice(0, 16) : '-' }

async function loadBills() {
  loadingBills.value = true;
  try {
    bills.value = await http.get('/settlements/pending', { keyword: billKeyword.value || undefined });
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    loadingBills.value = false;
  }
}

async function loadRecords() {
  loadingRecords.value = true;
  try {
    const data = await http.get('/settlements', { ...query });
    records.value = data.records || [];
    total.value = data.total || 0;
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    loadingRecords.value = false;
  }
}

function refreshAll() {
  loadBills();
  loadRecords();
}

function startSettle(row) {
  bill.value = row;
  settle.value = null;
  settleType.value = 'INSURANCE';
  step.value = 'choose';
  settleDialog.value = true;
}

function resetSettle() {
  bill.value = null;
  settle.value = null;
  step.value = 'choose';
}

async function doPreSettle() {
  if (!bill.value) return
  working.value = true;
  try {
    settle.value = await http.post('/settlements/pre-settle', {
      bizType: bill.value.bizType,
      bizId: bill.value.bizId,
      settleType: settleType.value
    });
    step.value = 'preview';
    if (settle.value.status === 'SUCCESS') step.value = 'success';
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    working.value = false;
  }
}

async function doConfirm() {
  working.value = true;
  try {
    settle.value = await http.post(`/settlements/${settle.value.id}/confirm`);
    if (settle.value.status === 'SUCCESS') {
      step.value = 'success';
      ElMessage.success('结算成功');
      loadBills();
      loadRecords();
    } else if (settle.value.status === 'UNKNOWN') {
      ElMessage.warning('交易结果未知，请先查询');
    } else {
      ElMessage.error(settle.value.failReason || '结算失败');
    }
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    working.value = false;
  }
}

async function doQuery() {
  working.value = true;
  try {
    settle.value = await http.post(`/settlements/${settle.value.id}/query`);
    if (settle.value.status === 'SUCCESS') {
      step.value = 'success';
      ElMessage.success('查询成功，已完成结算');
      loadBills();
      loadRecords();
    } else if (settle.value.status === 'FAILED') {
      ElMessage.error(settle.value.failReason || '医保返回结算失败');
    } else {
      ElMessage.info('医保仍在处理中，请稍后再次查询');
    }
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    working.value = false;
  }
}

async function switchSelf() {
  settleType.value = 'SELF';
  await doPreSettle();
}

async function doPrint() {
  working.value = true;
  try {
    settle.value = await http.post(`/settlements/${settle.value.id}/print`);
    printReceipt(settle.value);
    loadRecords();
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    working.value = false;
  }
}

async function printSettle(row) {
  try {
    const data = await http.post(`/settlements/${row.id}/print`);
    printReceipt(data);
    loadRecords();
  } catch (e) {
    ElMessage.error(e.message);
  }
}

function printReceipt(s) {
  const w = window.open('', '_blank', 'width=420,height=640');
  if (!w) {
    ElMessage.warning('浏览器拦截了打印窗口，请允许弹窗');
    return
  }
  const html = `
    <html><head><meta charset="utf-8"><title>门诊收费票据</title>
    <style>
      body{font-family:"Microsoft YaHei",monospace;padding:18px;color:#111;font-size:12px}
      h2{text-align:center;margin:0 0 4px;font-size:16px;letter-spacing:2px}
      .sub{text-align:center;font-size:10px;color:#666;margin-bottom:12px}
      .line{border-top:1px dashed #999;margin:10px 0}
      .row{display:flex;justify-content:space-between;margin:6px 0}
      .total{font-size:16px;font-weight:bold}
      .foot{text-align:center;color:#777;font-size:10px;margin-top:16px}
    </style></head><body>
      <h2>仁心门诊部</h2>
      <div class="sub">门诊收费票据（电子）</div>
      <div class="row"><span>票据号</span><span>${s.invoiceNo || '-'}</span></div>
      <div class="row"><span>结算单号</span><span>${s.settleNo || '-'}</span></div>
      <div class="row"><span>患者</span><span>${s.patientName || '-'}</span></div>
      <div class="row"><span>业务单号</span><span>${s.bizNo || '-'}</span></div>
      <div class="row"><span>结算方式</span><span>${s.settleType === 'INSURANCE' ? '医保实时结算' : '纯自费'}</span></div>
      <div class="line"></div>
      <div class="row"><span>医疗总费用</span><span>¥${money(s.totalAmount)}</span></div>
      <div class="row"><span>医保统筹支付</span><span>¥${money(s.insuranceAmount)}</span></div>
      <div class="row total"><span>个人自付</span><span>¥${money(s.selfAmount)}</span></div>
      <div class="line"></div>
      <div class="row"><span>收费员</span><span>${s.cashierName || '-'}</span></div>
      <div class="row"><span>结算时间</span><span>${formatTime(s.paidAt || new Date())}</span></div>
      <div class="foot">本票据为系统演示打印件，不作为正式报销凭证</div>
      <script>window.onload=()=>{window.print()}<\/script>
    </body></html>`;
  w.document.write(html);
  w.document.close();
}

function showDetail(row) {
  detail.value = row;
  detailDialog.value = true;
}

onMounted(() => {
  loadBills();
  loadRecords();
});

return (_ctx, _cache) => {
  const _component_el_tag = resolveComponent("el-tag");
  const _component_el_button = resolveComponent("el-button");
  const _component_el_badge = resolveComponent("el-badge");
  const _component_el_icon = resolveComponent("el-icon");
  const _component_el_input = resolveComponent("el-input");
  const _component_el_table_column = resolveComponent("el-table-column");
  const _component_el_table = resolveComponent("el-table");
  const _component_el_tab_pane = resolveComponent("el-tab-pane");
  const _component_el_date_picker = resolveComponent("el-date-picker");
  const _component_el_option = resolveComponent("el-option");
  const _component_el_select = resolveComponent("el-select");
  const _component_el_pagination = resolveComponent("el-pagination");
  const _component_el_tabs = resolveComponent("el-tabs");
  const _component_el_alert = resolveComponent("el-alert");
  const _component_el_dialog = resolveComponent("el-dialog");
  const _component_el_descriptions_item = resolveComponent("el-descriptions-item");
  const _component_el_descriptions = resolveComponent("el-descriptions");
  const _directive_loading = resolveDirective("loading");

  return (openBlock(), createElementBlock("div", _hoisted_1, [
    createBaseVNode("div", _hoisted_2, [
      _cache[16] || (_cache[16] = createBaseVNode("div", null, [
        createBaseVNode("h1", { class: "page-title" }, "收费结算"),
        createBaseVNode("p", { class: "page-sub" }, "医保实时结算与纯自费收费，先结算后发药 / 检查")
      ], -1 /* CACHED */)),
      createBaseVNode("div", _hoisted_3, [
        createVNode(_component_el_tag, {
          type: "success",
          effect: "plain",
          size: "large"
        }, {
          default: withCtx(() => [
            createTextVNode("医保接口：" + toDisplayString(mockMode.value), 1 /* TEXT */)
          ]),
          _: 1 /* STABLE */
        }),
        createVNode(_component_el_button, {
          icon: unref(refresh_default),
          onClick: refreshAll
        }, {
          default: withCtx(() => [...(_cache[15] || (_cache[15] = [
            createTextVNode("刷新", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["icon"])
      ])
    ]),
    createVNode(_component_el_tabs, {
      modelValue: tab.value,
      "onUpdate:modelValue": _cache[7] || (_cache[7] = $event => ((tab).value = $event)),
      class: "main-tabs"
    }, {
      default: withCtx(() => [
        createVNode(_component_el_tab_pane, { name: "pending" }, {
          label: withCtx(() => [
            _cache[17] || (_cache[17] = createTextVNode("待收费 ", -1 /* CACHED */)),
            createVNode(_component_el_badge, {
              value: bills.value.length,
              hidden: !bills.value.length,
              type: "danger"
            }, null, 8 /* PROPS */, ["value", "hidden"])
          ]),
          default: withCtx(() => [
            createBaseVNode("section", _hoisted_4, [
              createBaseVNode("div", _hoisted_5, [
                createVNode(_component_el_input, {
                  modelValue: billKeyword.value,
                  "onUpdate:modelValue": _cache[0] || (_cache[0] = $event => ((billKeyword).value = $event)),
                  placeholder: "处方号 / 检验单号 / 患者姓名",
                  clearable: "",
                  style: {"width":"300px"},
                  onKeyup: withKeys(loadBills, ["enter"]),
                  onClear: loadBills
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
                createVNode(_component_el_button, { onClick: loadBills }, {
                  default: withCtx(() => [...(_cache[18] || (_cache[18] = [
                    createTextVNode("查询", -1 /* CACHED */)
                  ]))]),
                  _: 1 /* STABLE */
                }),
                _cache[19] || (_cache[19] = createBaseVNode("div", { class: "spacer" }, null, -1 /* CACHED */)),
                createBaseVNode("span", _hoisted_6, "共 " + toDisplayString(bills.value.length) + " 笔待结算", 1 /* TEXT */)
              ]),
              withDirectives((openBlock(), createBlock(_component_el_table, {
                data: bills.value,
                stripe: "",
                "empty-text": "暂无待收费项目"
              }, {
                default: withCtx(() => [
                  createVNode(_component_el_table_column, {
                    label: "类型",
                    width: "95"
                  }, {
                    default: withCtx(({ row }) => [
                      createVNode(_component_el_tag, {
                        size: "small",
                        type: row.bizType === 'PRESCRIPTION' ? '' : 'success',
                        effect: "plain"
                      }, {
                        default: withCtx(() => [
                          createTextVNode(toDisplayString(row.bizType === 'PRESCRIPTION' ? '处方' : '检验'), 1 /* TEXT */)
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["type"])
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    prop: "bizNo",
                    label: "业务单号",
                    width: "165"
                  }),
                  createVNode(_component_el_table_column, {
                    prop: "patientName",
                    label: "患者",
                    width: "100"
                  }),
                  createVNode(_component_el_table_column, {
                    prop: "doctorName",
                    label: "开单医生",
                    width: "100"
                  }),
                  createVNode(_component_el_table_column, {
                    prop: "itemCount",
                    label: "项目数",
                    width: "80",
                    align: "center"
                  }),
                  createVNode(_component_el_table_column, {
                    label: "应收金额",
                    width: "120"
                  }, {
                    default: withCtx(({ row }) => [
                      createBaseVNode("span", _hoisted_7, "¥" + toDisplayString(money(row.totalAmount)), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "开单时间",
                    "min-width": "150"
                  }, {
                    default: withCtx(({ row }) => [
                      createTextVNode(toDisplayString(formatTime(row.createdAt)), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "操作",
                    width: "150",
                    fixed: "right"
                  }, {
                    default: withCtx(({ row }) => [
                      createVNode(_component_el_button, {
                        type: "primary",
                        size: "small",
                        onClick: $event => (startSettle(row))
                      }, {
                        default: withCtx(() => [...(_cache[20] || (_cache[20] = [
                          createTextVNode("收费结算", -1 /* CACHED */)
                        ]))]),
                        _: 1 /* STABLE */
                      }, 8 /* PROPS */, ["onClick"])
                    ]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["data"])), [
                [_directive_loading, loadingBills.value]
              ])
            ])
          ]),
          _: 1 /* STABLE */
        }),
        createVNode(_component_el_tab_pane, {
          label: "结算记录",
          name: "records"
        }, {
          default: withCtx(() => [
            createBaseVNode("section", _hoisted_8, [
              createBaseVNode("div", _hoisted_9, [
                createVNode(_component_el_date_picker, {
                  modelValue: query.date,
                  "onUpdate:modelValue": _cache[1] || (_cache[1] = $event => ((query.date) = $event)),
                  type: "date",
                  "value-format": "YYYY-MM-DD",
                  placeholder: "结算日期",
                  style: {"width":"150px"},
                  onChange: loadRecords
                }, null, 8 /* PROPS */, ["modelValue"]),
                createVNode(_component_el_select, {
                  modelValue: query.status,
                  "onUpdate:modelValue": _cache[2] || (_cache[2] = $event => ((query.status) = $event)),
                  placeholder: "全部状态",
                  clearable: "",
                  style: {"width":"130px"},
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
                createVNode(_component_el_select, {
                  modelValue: query.settleType,
                  "onUpdate:modelValue": _cache[3] || (_cache[3] = $event => ((query.settleType) = $event)),
                  placeholder: "全部类型",
                  clearable: "",
                  style: {"width":"130px"},
                  onChange: loadRecords
                }, {
                  default: withCtx(() => [
                    createVNode(_component_el_option, {
                      label: "医保结算",
                      value: "INSURANCE"
                    }),
                    createVNode(_component_el_option, {
                      label: "纯自费",
                      value: "SELF"
                    })
                  ]),
                  _: 1 /* STABLE */
                }, 8 /* PROPS */, ["modelValue"]),
                createVNode(_component_el_input, {
                  modelValue: query.keyword,
                  "onUpdate:modelValue": _cache[4] || (_cache[4] = $event => ((query.keyword) = $event)),
                  placeholder: "结算号 / 业务单号 / 请求号",
                  clearable: "",
                  style: {"width":"240px"},
                  onKeyup: withKeys(loadRecords, ["enter"]),
                  onClear: loadRecords
                }, null, 8 /* PROPS */, ["modelValue"]),
                createVNode(_component_el_button, { onClick: loadRecords }, {
                  default: withCtx(() => [...(_cache[21] || (_cache[21] = [
                    createTextVNode("查询", -1 /* CACHED */)
                  ]))]),
                  _: 1 /* STABLE */
                })
              ]),
              withDirectives((openBlock(), createBlock(_component_el_table, {
                data: records.value,
                stripe: "",
                "empty-text": "暂无结算记录"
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
                    width: "95"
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
                    width: "100"
                  }, {
                    default: withCtx(({ row }) => [
                      createTextVNode("¥" + toDisplayString(money(row.totalAmount)), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "医保支付",
                    width: "100"
                  }, {
                    default: withCtx(({ row }) => [
                      createBaseVNode("span", _hoisted_10, "¥" + toDisplayString(money(row.insuranceAmount)), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "个人自付",
                    width: "100"
                  }, {
                    default: withCtx(({ row }) => [
                      createBaseVNode("span", _hoisted_11, "¥" + toDisplayString(money(row.selfAmount)), 1 /* TEXT */)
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
                    prop: "cashierName",
                    label: "收费员",
                    width: "90"
                  }),
                  createVNode(_component_el_table_column, {
                    label: "结算时间",
                    "min-width": "150"
                  }, {
                    default: withCtx(({ row }) => [
                      createTextVNode(toDisplayString(formatTime(row.paidAt || row.createdAt)), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "操作",
                    width: "170",
                    fixed: "right"
                  }, {
                    default: withCtx(({ row }) => [
                      (row.status === 'UNKNOWN')
                        ? (openBlock(), createBlock(_component_el_button, {
                            key: 0,
                            link: "",
                            type: "warning",
                            onClick: $event => (_ctx.querySettle(row))
                          }, {
                            default: withCtx(() => [...(_cache[22] || (_cache[22] = [
                              createTextVNode("查询结果", -1 /* CACHED */)
                            ]))]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"]))
                        : createCommentVNode("v-if", true),
                      (row.status === 'SUCCESS')
                        ? (openBlock(), createBlock(_component_el_button, {
                            key: 1,
                            link: "",
                            type: "primary",
                            onClick: $event => (printSettle(row))
                          }, {
                            default: withCtx(() => [...(_cache[23] || (_cache[23] = [
                              createTextVNode("打印票据", -1 /* CACHED */)
                            ]))]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"]))
                        : createCommentVNode("v-if", true),
                      createVNode(_component_el_button, {
                        link: "",
                        onClick: $event => (showDetail(row))
                      }, {
                        default: withCtx(() => [...(_cache[24] || (_cache[24] = [
                          createTextVNode("详情", -1 /* CACHED */)
                        ]))]),
                        _: 1 /* STABLE */
                      }, 8 /* PROPS */, ["onClick"])
                    ]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["data"])), [
                [_directive_loading, loadingRecords.value]
              ]),
              createBaseVNode("div", _hoisted_12, [
                createVNode(_component_el_pagination, {
                  "current-page": query.page,
                  "onUpdate:currentPage": _cache[5] || (_cache[5] = $event => ((query.page) = $event)),
                  "page-size": query.size,
                  "onUpdate:pageSize": _cache[6] || (_cache[6] = $event => ((query.size) = $event)),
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
    createCommentVNode(" 结算对话框 "),
    createVNode(_component_el_dialog, {
      modelValue: settleDialog.value,
      "onUpdate:modelValue": _cache[13] || (_cache[13] = $event => ((settleDialog).value = $event)),
      title: "门诊收费结算",
      width: "620px",
      "close-on-click-modal": false,
      onClosed: resetSettle
    }, {
      footer: withCtx(() => [
        (step.value === 'choose')
          ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
              createVNode(_component_el_button, {
                onClick: _cache[10] || (_cache[10] = $event => (settleDialog.value = false))
              }, {
                default: withCtx(() => [...(_cache[37] || (_cache[37] = [
                  createTextVNode("取消", -1 /* CACHED */)
                ]))]),
                _: 1 /* STABLE */
              }),
              createVNode(_component_el_button, {
                type: "primary",
                loading: working.value,
                onClick: doPreSettle
              }, {
                default: withCtx(() => [...(_cache[38] || (_cache[38] = [
                  createTextVNode("预结算", -1 /* CACHED */)
                ]))]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["loading"])
            ], 64 /* STABLE_FRAGMENT */))
          : (step.value === 'preview')
            ? (openBlock(), createElementBlock(Fragment, { key: 1 }, [
                createVNode(_component_el_button, {
                  onClick: _cache[11] || (_cache[11] = $event => (settleDialog.value = false))
                }, {
                  default: withCtx(() => [...(_cache[39] || (_cache[39] = [
                    createTextVNode("稍后处理", -1 /* CACHED */)
                  ]))]),
                  _: 1 /* STABLE */
                }),
                (settle.value?.status === 'UNKNOWN')
                  ? (openBlock(), createBlock(_component_el_button, {
                      key: 0,
                      type: "warning",
                      loading: working.value,
                      onClick: doQuery
                    }, {
                      default: withCtx(() => [...(_cache[40] || (_cache[40] = [
                        createTextVNode("查询交易结果", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    }, 8 /* PROPS */, ["loading"]))
                  : (settle.value?.status === 'FAILED')
                    ? (openBlock(), createBlock(_component_el_button, {
                        key: 1,
                        type: "primary",
                        plain: "",
                        loading: working.value,
                        onClick: switchSelf
                      }, {
                        default: withCtx(() => [...(_cache[41] || (_cache[41] = [
                          createTextVNode("转为自费", -1 /* CACHED */)
                        ]))]),
                        _: 1 /* STABLE */
                      }, 8 /* PROPS */, ["loading"]))
                    : (openBlock(), createBlock(_component_el_button, {
                        key: 2,
                        type: "primary",
                        loading: working.value,
                        onClick: doConfirm
                      }, {
                        default: withCtx(() => [...(_cache[42] || (_cache[42] = [
                          createTextVNode("确认收费", -1 /* CACHED */)
                        ]))]),
                        _: 1 /* STABLE */
                      }, 8 /* PROPS */, ["loading"]))
              ], 64 /* STABLE_FRAGMENT */))
            : (openBlock(), createElementBlock(Fragment, { key: 2 }, [
                createVNode(_component_el_button, {
                  onClick: _cache[12] || (_cache[12] = $event => (settleDialog.value = false))
                }, {
                  default: withCtx(() => [...(_cache[43] || (_cache[43] = [
                    createTextVNode("关闭", -1 /* CACHED */)
                  ]))]),
                  _: 1 /* STABLE */
                }),
                createVNode(_component_el_button, {
                  type: "primary",
                  loading: working.value,
                  onClick: doPrint
                }, {
                  default: withCtx(() => [...(_cache[44] || (_cache[44] = [
                    createTextVNode("打印票据", -1 /* CACHED */)
                  ]))]),
                  _: 1 /* STABLE */
                }, 8 /* PROPS */, ["loading"])
              ], 64 /* STABLE_FRAGMENT */))
      ]),
      default: withCtx(() => [
        (bill.value)
          ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
              createBaseVNode("div", _hoisted_13, [
                createBaseVNode("div", _hoisted_14, toDisplayString(bill.value.bizType === 'PRESCRIPTION' ? '处方' : '检验申请'), 1 /* TEXT */),
                createBaseVNode("div", _hoisted_15, [
                  createBaseVNode("strong", null, toDisplayString(bill.value.bizNo), 1 /* TEXT */),
                  createBaseVNode("span", null, toDisplayString(bill.value.patientName) + " · " + toDisplayString(bill.value.doctorName) + " · " + toDisplayString(bill.value.itemCount) + " 个项目", 1 /* TEXT */)
                ]),
                createBaseVNode("div", _hoisted_16, "¥" + toDisplayString(money(bill.value.totalAmount)), 1 /* TEXT */)
              ]),
              (step.value === 'choose')
                ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
                    createBaseVNode("div", _hoisted_17, [
                      createBaseVNode("button", {
                        type: "button",
                        class: normalizeClass(['choice-card', { active: settleType.value === 'INSURANCE' }]),
                        onClick: _cache[8] || (_cache[8] = $event => (settleType.value = 'INSURANCE'))
                      }, [
                        createBaseVNode("div", _hoisted_18, [
                          createVNode(_component_el_icon, null, {
                            default: withCtx(() => [
                              createVNode(unref(money_default))
                            ]),
                            _: 1 /* STABLE */
                          })
                        ]),
                        _cache[25] || (_cache[25] = createBaseVNode("strong", null, "医保实时结算", -1 /* CACHED */)),
                        _cache[26] || (_cache[26] = createBaseVNode("span", null, "读取参保待遇，上传明细预结算，患者确认自付后正式结算", -1 /* CACHED */)),
                        _cache[27] || (_cache[27] = createBaseVNode("em", null, "需患者已登记医保人员编号", -1 /* CACHED */))
                      ], 2 /* CLASS */),
                      createBaseVNode("button", {
                        type: "button",
                        class: normalizeClass(['choice-card', { active: settleType.value === 'SELF' }]),
                        onClick: _cache[9] || (_cache[9] = $event => (settleType.value = 'SELF'))
                      }, [
                        createBaseVNode("div", _hoisted_19, [
                          createVNode(_component_el_icon, null, {
                            default: withCtx(() => [
                              createVNode(unref(wallet_default))
                            ]),
                            _: 1 /* STABLE */
                          })
                        ]),
                        _cache[28] || (_cache[28] = createBaseVNode("strong", null, "纯自费结算", -1 /* CACHED */)),
                        _cache[29] || (_cache[29] = createBaseVNode("span", null, "不依赖医保接口，断网时仍可完成收费", -1 /* CACHED */)),
                        _cache[30] || (_cache[30] = createBaseVNode("em", null, "全额由患者个人承担", -1 /* CACHED */))
                      ], 2 /* CLASS */)
                    ]),
                    (settleType.value === 'INSURANCE')
                      ? (openBlock(), createBlock(_component_el_alert, {
                          key: 0,
                          type: "info",
                          closable: false,
                          "show-icon": "",
                          title: "正式结算前会先进行医保预结算，展示医保支付与个人自付金额；患者确认后再提交正式结算。"
                        }))
                      : (openBlock(), createBlock(_component_el_alert, {
                          key: 1,
                          type: "success",
                          closable: false,
                          "show-icon": "",
                          title: "自费流程完全独立于医保接口，网络中断时也可正常收费。"
                        }))
                  ], 64 /* STABLE_FRAGMENT */))
                : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
                    createBaseVNode("div", _hoisted_20, [
                      createBaseVNode("div", _hoisted_21, [
                        _cache[31] || (_cache[31] = createBaseVNode("span", null, "结算单号", -1 /* CACHED */)),
                        createBaseVNode("strong", _hoisted_22, toDisplayString(settle.value?.settleNo), 1 /* TEXT */)
                      ]),
                      createBaseVNode("div", _hoisted_23, [
                        _cache[32] || (_cache[32] = createBaseVNode("span", null, "结算方式", -1 /* CACHED */)),
                        createBaseVNode("strong", null, toDisplayString(settle.value?.settleType === 'INSURANCE' ? '医保实时结算' : '纯自费'), 1 /* TEXT */)
                      ]),
                      createBaseVNode("div", _hoisted_24, [
                        _cache[33] || (_cache[33] = createBaseVNode("span", null, "医疗总费用", -1 /* CACHED */)),
                        createBaseVNode("strong", null, "¥" + toDisplayString(money(settle.value?.totalAmount)), 1 /* TEXT */)
                      ]),
                      createBaseVNode("div", _hoisted_25, [
                        _cache[34] || (_cache[34] = createBaseVNode("span", null, "医保统筹支付", -1 /* CACHED */)),
                        createBaseVNode("strong", null, "¥" + toDisplayString(money(settle.value?.insuranceAmount)), 1 /* TEXT */)
                      ]),
                      createBaseVNode("div", _hoisted_26, [
                        _cache[35] || (_cache[35] = createBaseVNode("span", null, "个人自付", -1 /* CACHED */)),
                        createBaseVNode("strong", null, "¥" + toDisplayString(money(settle.value?.selfAmount)), 1 /* TEXT */)
                      ]),
                      (settle.value?.insuranceTradeNo)
                        ? (openBlock(), createElementBlock("div", _hoisted_27, [
                            _cache[36] || (_cache[36] = createBaseVNode("span", null, "医保交易号", -1 /* CACHED */)),
                            createBaseVNode("strong", _hoisted_28, toDisplayString(settle.value.insuranceTradeNo), 1 /* TEXT */)
                          ]))
                        : createCommentVNode("v-if", true)
                    ]),
                    (settle.value?.status === 'UNKNOWN')
                      ? (openBlock(), createBlock(_component_el_alert, {
                          key: 0,
                          type: "warning",
                          closable: false,
                          "show-icon": "",
                          title: "医保交易结果未知：系统已挂起该笔结算，请先查询交易结果，禁止直接重复提交。"
                        }))
                      : createCommentVNode("v-if", true),
                    (settle.value?.status === 'FAILED')
                      ? (openBlock(), createBlock(_component_el_alert, {
                          key: 1,
                          type: "error",
                          closable: false,
                          "show-icon": "",
                          title: `医保结算失败：${settle.value.failReason || settle.value.failCode || '未知原因'}`
                        }, null, 8 /* PROPS */, ["title"]))
                      : createCommentVNode("v-if", true),
                    (step.value === 'success')
                      ? (openBlock(), createBlock(_component_el_alert, {
                          key: 2,
                          type: "success",
                          closable: false,
                          "show-icon": "",
                          title: "结算成功，处方 / 检验单状态已回写，可打印票据。"
                        }))
                      : createCommentVNode("v-if", true)
                  ], 64 /* STABLE_FRAGMENT */))
            ], 64 /* STABLE_FRAGMENT */))
          : createCommentVNode("v-if", true)
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue"]),
    createCommentVNode(" 详情 "),
    createVNode(_component_el_dialog, {
      modelValue: detailDialog.value,
      "onUpdate:modelValue": _cache[14] || (_cache[14] = $event => ((detailDialog).value = $event)),
      title: "结算单详情",
      width: "620px"
    }, {
      default: withCtx(() => [
        (detail.value)
          ? (openBlock(), createBlock(_component_el_descriptions, {
              key: 0,
              column: 2,
              border: "",
              size: "small"
            }, {
              default: withCtx(() => [
                createVNode(_component_el_descriptions_item, { label: "结算单号" }, {
                  default: withCtx(() => [
                    createTextVNode(toDisplayString(detail.value.settleNo), 1 /* TEXT */)
                  ]),
                  _: 1 /* STABLE */
                }),
                createVNode(_component_el_descriptions_item, { label: "状态" }, {
                  default: withCtx(() => [
                    createTextVNode(toDisplayString(statusMap[detail.value.status]?.text), 1 /* TEXT */)
                  ]),
                  _: 1 /* STABLE */
                }),
                createVNode(_component_el_descriptions_item, { label: "业务单号" }, {
                  default: withCtx(() => [
                    createTextVNode(toDisplayString(detail.value.bizNo), 1 /* TEXT */)
                  ]),
                  _: 1 /* STABLE */
                }),
                createVNode(_component_el_descriptions_item, { label: "患者" }, {
                  default: withCtx(() => [
                    createTextVNode(toDisplayString(detail.value.patientName), 1 /* TEXT */)
                  ]),
                  _: 1 /* STABLE */
                }),
                createVNode(_component_el_descriptions_item, { label: "方式" }, {
                  default: withCtx(() => [
                    createTextVNode(toDisplayString(detail.value.settleType === 'INSURANCE' ? '医保' : '自费'), 1 /* TEXT */)
                  ]),
                  _: 1 /* STABLE */
                }),
                createVNode(_component_el_descriptions_item, { label: "收费员" }, {
                  default: withCtx(() => [
                    createTextVNode(toDisplayString(detail.value.cashierName), 1 /* TEXT */)
                  ]),
                  _: 1 /* STABLE */
                }),
                createVNode(_component_el_descriptions_item, { label: "总金额" }, {
                  default: withCtx(() => [
                    createTextVNode("¥" + toDisplayString(money(detail.value.totalAmount)), 1 /* TEXT */)
                  ]),
                  _: 1 /* STABLE */
                }),
                createVNode(_component_el_descriptions_item, { label: "医保支付" }, {
                  default: withCtx(() => [
                    createTextVNode("¥" + toDisplayString(money(detail.value.insuranceAmount)), 1 /* TEXT */)
                  ]),
                  _: 1 /* STABLE */
                }),
                createVNode(_component_el_descriptions_item, { label: "个人自付" }, {
                  default: withCtx(() => [
                    createTextVNode("¥" + toDisplayString(money(detail.value.selfAmount)), 1 /* TEXT */)
                  ]),
                  _: 1 /* STABLE */
                }),
                createVNode(_component_el_descriptions_item, { label: "请求号" }, {
                  default: withCtx(() => [
                    createTextVNode(toDisplayString(detail.value.requestNo), 1 /* TEXT */)
                  ]),
                  _: 1 /* STABLE */
                }),
                createVNode(_component_el_descriptions_item, {
                  label: "医保交易号",
                  span: 2
                }, {
                  default: withCtx(() => [
                    createTextVNode(toDisplayString(detail.value.insuranceTradeNo || '-'), 1 /* TEXT */)
                  ]),
                  _: 1 /* STABLE */
                }),
                createVNode(_component_el_descriptions_item, {
                  label: "失败原因",
                  span: 2
                }, {
                  default: withCtx(() => [
                    createBaseVNode("span", {
                      style: normalizeStyle({ color: detail.value.failReason ? '#c0392b' : 'inherit' })
                    }, toDisplayString(detail.value.failReason || '-'), 5 /* TEXT, STYLE */)
                  ]),
                  _: 1 /* STABLE */
                })
              ]),
              _: 1 /* STABLE */
            }))
          : createCommentVNode("v-if", true)
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue"])
  ]))
}
}

};
const CashierView = /*#__PURE__*/_export_sfc(_sfc_main, [['__scopeId',"data-v-5ca68460"]]);

export { CashierView as default };
