import { k as ref, l as onMounted, L as openBlock, M as createElementBlock, P as createBaseVNode, a0 as createVNode, W as withCtx, u as unref, $ as toDisplayString, ar as withKeys, X as withDirectives, O as createBlock, ak as resolveComponent, c as computed, al as resolveDirective, p as reactive, _ as createTextVNode, F as Fragment, ad as renderList, Z as createCommentVNode } from './vendor-Cx_Di7v0.js';
import { r as refresh_default, c as document_default, g as aim_default, h as circle_check_default, m as money_default, i as info_filled_default, a as ElMessage } from './element-BlNxAkiw.js';
import { h as http } from './http-CvOHzN8j.js';
import { _ as _export_sfc } from './index-DXayXX5M.js';

const _hoisted_1 = { class: "page" };
const _hoisted_2 = { class: "page-head" };
const _hoisted_3 = { class: "stat-grid" };
const _hoisted_4 = { class: "stat-card" };
const _hoisted_5 = { class: "stat-icon blue" };
const _hoisted_6 = { class: "stat-value" };
const _hoisted_7 = { class: "stat-card" };
const _hoisted_8 = { class: "stat-icon amber" };
const _hoisted_9 = { class: "stat-value" };
const _hoisted_10 = { class: "stat-card" };
const _hoisted_11 = { class: "stat-icon green" };
const _hoisted_12 = { class: "stat-value" };
const _hoisted_13 = { class: "stat-card" };
const _hoisted_14 = { class: "stat-icon teal" };
const _hoisted_15 = { class: "stat-value" };
const _hoisted_16 = { class: "panel" };
const _hoisted_17 = { class: "toolbar" };
const _hoisted_18 = { class: "pager" };
const _hoisted_19 = { class: "report-head" };
const _hoisted_20 = { key: 1 };
const _hoisted_21 = { class: "muted" };
const _hoisted_22 = { class: "muted" };
const _hoisted_23 = {
  key: 1,
  class: "muted"
};
const _hoisted_24 = {
  key: 0,
  class: "auto-tip"
};


const _sfc_main = {
  __name: 'LabView',
  setup(__props) {

const rows = ref([]);
const total = ref(0);
const loading = ref(false);
const status = ref('');
const date = ref(today());
const keyword = ref('');
const query = reactive({ page: 1, size: 10 });

const reportDialog = ref(false);
const current = ref(null);
const readonly = ref(false);
const working = ref(false);

const statusMap = {
  APPLIED: { text: '待接收', type: 'info' },
  ACCEPTED: { text: '已接收', type: 'warning' },
  SAMPLED: { text: '已采样', type: 'primary' },
  REPORTED: { text: '已报告', type: 'success' },
  CANCELLED: { text: '已取消', type: 'danger' }
};

const counts = computed(() => {
  const c = { APPLIED: 0, SAMPLED: 0, REPORTED: 0 };
  rows.value.forEach(r => { if (c[r.status] !== undefined) c[r.status]++; });
  return c
});
const pageAmount = computed(() => rows.value.reduce((s, r) => s + Number(r.totalAmount || 0), 0));

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function money(v) { return Number(v || 0).toFixed(2) }
function formatTime(v) { return v ? String(v).replace('T', ' ').slice(0, 16) : '-' }
function flagText(f) { return { HIGH: '偏高', LOW: '偏低', NORMAL: '正常' }[f] || '-' }
function flagType(f) { return { HIGH: 'danger', LOW: 'warning', NORMAL: 'success' }[f] || 'info' }

async function load() {
  loading.value = true;
  try {
    const data = await http.get('/lab/orders', {
      ...query,
      status: status.value || undefined,
      date: date.value || undefined,
      keyword: keyword.value || undefined
    });
    rows.value = data.records || [];
    total.value = data.total || 0;
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    loading.value = false;
  }
}

async function accept(row) {
  try {
    await http.post(`/lab/orders/${row.id}/accept`);
    ElMessage.success('已接收检验申请');
    load();
  } catch (e) { ElMessage.error(e.message); }
}

async function sample(row) {
  try {
    await http.post(`/lab/orders/${row.id}/sample`);
    ElMessage.success('已登记采样');
    load();
  } catch (e) { ElMessage.error(e.message); }
}

function openReport(row, ro = false) {
  readonly.value = ro;
  current.value = {
    ...row,
    items: (row.items || []).map(it => ({
      ...it,
      _value: it.resultValue || '',
      _flag: it.abnormalFlag || '',
      _remark: it.remark || ''
    }))
  };
  reportDialog.value = true;
}

async function submitReport() {
  const items = current.value.items;
  if (items.some(it => !String(it._value).trim())) {
    ElMessage.warning('请填写所有检验项目的结果值');
    return
  }
  working.value = true;
  try {
    await http.post(`/lab/orders/${current.value.id}/report`, {
      results: items.map(it => ({
        labItemId: it.labItemId,
        resultValue: String(it._value).trim(),
        unit: it.unit || undefined,
        refRange: it.refRange || undefined,
        abnormalFlag: it._flag || undefined,
        remark: it._remark || undefined
      }))
    });
    ElMessage.success('检验报告已提交并回传医生站');
    reportDialog.value = false;
    load();
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    working.value = false;
  }
}

onMounted(load);

return (_ctx, _cache) => {
  const _component_el_button = resolveComponent("el-button");
  const _component_el_icon = resolveComponent("el-icon");
  const _component_el_radio_button = resolveComponent("el-radio-button");
  const _component_el_radio_group = resolveComponent("el-radio-group");
  const _component_el_date_picker = resolveComponent("el-date-picker");
  const _component_el_input = resolveComponent("el-input");
  const _component_el_table_column = resolveComponent("el-table-column");
  const _component_el_tag = resolveComponent("el-tag");
  const _component_el_table = resolveComponent("el-table");
  const _component_el_pagination = resolveComponent("el-pagination");
  const _component_el_option = resolveComponent("el-option");
  const _component_el_select = resolveComponent("el-select");
  const _component_el_dialog = resolveComponent("el-dialog");
  const _directive_loading = resolveDirective("loading");

  return (openBlock(), createElementBlock("div", _hoisted_1, [
    createBaseVNode("div", _hoisted_2, [
      _cache[8] || (_cache[8] = createBaseVNode("div", null, [
        createBaseVNode("h1", { class: "page-title" }, "检验管理"),
        createBaseVNode("p", { class: "page-sub" }, "接收申请 → 采样 → 录入结果，报告自动回传医生站")
      ], -1 /* CACHED */)),
      createVNode(_component_el_button, {
        icon: unref(refresh_default),
        onClick: load
      }, {
        default: withCtx(() => [...(_cache[7] || (_cache[7] = [
          createTextVNode("刷新", -1 /* CACHED */)
        ]))]),
        _: 1 /* STABLE */
      }, 8 /* PROPS */, ["icon"])
    ]),
    createBaseVNode("div", _hoisted_3, [
      createBaseVNode("div", _hoisted_4, [
        createBaseVNode("div", _hoisted_5, [
          createVNode(_component_el_icon, null, {
            default: withCtx(() => [
              createVNode(unref(document_default))
            ]),
            _: 1 /* STABLE */
          })
        ]),
        createBaseVNode("div", null, [
          _cache[9] || (_cache[9] = createBaseVNode("div", { class: "stat-label" }, "待接收", -1 /* CACHED */)),
          createBaseVNode("div", _hoisted_6, toDisplayString(counts.value.APPLIED), 1 /* TEXT */)
        ])
      ]),
      createBaseVNode("div", _hoisted_7, [
        createBaseVNode("div", _hoisted_8, [
          createVNode(_component_el_icon, null, {
            default: withCtx(() => [
              createVNode(unref(aim_default))
            ]),
            _: 1 /* STABLE */
          })
        ]),
        createBaseVNode("div", null, [
          _cache[10] || (_cache[10] = createBaseVNode("div", { class: "stat-label" }, "已采样", -1 /* CACHED */)),
          createBaseVNode("div", _hoisted_9, toDisplayString(counts.value.SAMPLED), 1 /* TEXT */)
        ])
      ]),
      createBaseVNode("div", _hoisted_10, [
        createBaseVNode("div", _hoisted_11, [
          createVNode(_component_el_icon, null, {
            default: withCtx(() => [
              createVNode(unref(circle_check_default))
            ]),
            _: 1 /* STABLE */
          })
        ]),
        createBaseVNode("div", null, [
          _cache[11] || (_cache[11] = createBaseVNode("div", { class: "stat-label" }, "已出报告", -1 /* CACHED */)),
          createBaseVNode("div", _hoisted_12, toDisplayString(counts.value.REPORTED), 1 /* TEXT */)
        ])
      ]),
      createBaseVNode("div", _hoisted_13, [
        createBaseVNode("div", _hoisted_14, [
          createVNode(_component_el_icon, null, {
            default: withCtx(() => [
              createVNode(unref(money_default))
            ]),
            _: 1 /* STABLE */
          })
        ]),
        createBaseVNode("div", null, [
          _cache[12] || (_cache[12] = createBaseVNode("div", { class: "stat-label" }, "本页检验金额", -1 /* CACHED */)),
          createBaseVNode("div", _hoisted_15, "¥" + toDisplayString(money(pageAmount.value)), 1 /* TEXT */)
        ])
      ])
    ]),
    createBaseVNode("section", _hoisted_16, [
      createBaseVNode("div", _hoisted_17, [
        createVNode(_component_el_radio_group, {
          modelValue: status.value,
          "onUpdate:modelValue": _cache[0] || (_cache[0] = $event => ((status).value = $event)),
          onChange: load
        }, {
          default: withCtx(() => [
            createVNode(_component_el_radio_button, { value: "" }, {
              default: withCtx(() => [...(_cache[13] || (_cache[13] = [
                createTextVNode("全部", -1 /* CACHED */)
              ]))]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_radio_button, { value: "APPLIED" }, {
              default: withCtx(() => [...(_cache[14] || (_cache[14] = [
                createTextVNode("待接收", -1 /* CACHED */)
              ]))]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_radio_button, { value: "ACCEPTED" }, {
              default: withCtx(() => [...(_cache[15] || (_cache[15] = [
                createTextVNode("已接收", -1 /* CACHED */)
              ]))]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_radio_button, { value: "SAMPLED" }, {
              default: withCtx(() => [...(_cache[16] || (_cache[16] = [
                createTextVNode("已采样", -1 /* CACHED */)
              ]))]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_radio_button, { value: "REPORTED" }, {
              default: withCtx(() => [...(_cache[17] || (_cache[17] = [
                createTextVNode("已报告", -1 /* CACHED */)
              ]))]),
              _: 1 /* STABLE */
            })
          ]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["modelValue"]),
        createVNode(_component_el_date_picker, {
          modelValue: date.value,
          "onUpdate:modelValue": _cache[1] || (_cache[1] = $event => ((date).value = $event)),
          type: "date",
          "value-format": "YYYY-MM-DD",
          placeholder: "申请日期",
          style: {"width":"150px"},
          onChange: load
        }, null, 8 /* PROPS */, ["modelValue"]),
        createVNode(_component_el_input, {
          modelValue: keyword.value,
          "onUpdate:modelValue": _cache[2] || (_cache[2] = $event => ((keyword).value = $event)),
          placeholder: "检验单号 / 患者",
          clearable: "",
          style: {"width":"230px"},
          onKeyup: withKeys(load, ["enter"]),
          onClear: load
        }, null, 8 /* PROPS */, ["modelValue"]),
        createVNode(_component_el_button, { onClick: load }, {
          default: withCtx(() => [...(_cache[18] || (_cache[18] = [
            createTextVNode("查询", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        })
      ]),
      withDirectives((openBlock(), createBlock(_component_el_table, {
        data: rows.value,
        stripe: "",
        "empty-text": "暂无检验申请"
      }, {
        default: withCtx(() => [
          createVNode(_component_el_table_column, {
            prop: "orderNo",
            label: "检验单号",
            width: "170"
          }),
          createVNode(_component_el_table_column, {
            prop: "patientName",
            label: "患者",
            width: "100"
          }),
          createVNode(_component_el_table_column, {
            prop: "doctorName",
            label: "申请医生",
            width: "100"
          }),
          createVNode(_component_el_table_column, {
            label: "检验项目",
            "min-width": "240"
          }, {
            default: withCtx(({ row }) => [
              (openBlock(true), createElementBlock(Fragment, null, renderList(row.items, (it) => {
                return (openBlock(), createElementBlock("span", {
                  key: it.id,
                  class: "item-chip"
                }, toDisplayString(it.itemName), 1 /* TEXT */))
              }), 128 /* KEYED_FRAGMENT */))
            ]),
            _: 1 /* STABLE */
          }),
          createVNode(_component_el_table_column, {
            label: "金额",
            width: "100"
          }, {
            default: withCtx(({ row }) => [
              createTextVNode("¥" + toDisplayString(money(row.totalAmount)), 1 /* TEXT */)
            ]),
            _: 1 /* STABLE */
          }),
          createVNode(_component_el_table_column, {
            label: "缴费",
            width: "80",
            align: "center"
          }, {
            default: withCtx(({ row }) => [
              createVNode(_component_el_tag, {
                size: "small",
                type: row.paid ? 'success' : 'info',
                effect: "plain"
              }, {
                default: withCtx(() => [
                  createTextVNode(toDisplayString(row.paid ? '已缴' : '未缴'), 1 /* TEXT */)
                ]),
                _: 2 /* DYNAMIC */
              }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["type"])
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
            width: "160",
            fixed: "right"
          }, {
            default: withCtx(({ row }) => [
              (row.status === 'APPLIED')
                ? (openBlock(), createBlock(_component_el_button, {
                    key: 0,
                    link: "",
                    type: "primary",
                    onClick: $event => (accept(row))
                  }, {
                    default: withCtx(() => [...(_cache[19] || (_cache[19] = [
                      createTextVNode("接收", -1 /* CACHED */)
                    ]))]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["onClick"]))
                : createCommentVNode("v-if", true),
              (row.status === 'APPLIED' || row.status === 'ACCEPTED')
                ? (openBlock(), createBlock(_component_el_button, {
                    key: 1,
                    link: "",
                    type: "warning",
                    onClick: $event => (sample(row))
                  }, {
                    default: withCtx(() => [...(_cache[20] || (_cache[20] = [
                      createTextVNode("采样", -1 /* CACHED */)
                    ]))]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["onClick"]))
                : createCommentVNode("v-if", true),
              (row.status === 'ACCEPTED' || row.status === 'SAMPLED')
                ? (openBlock(), createBlock(_component_el_button, {
                    key: 2,
                    link: "",
                    type: "success",
                    onClick: $event => (openReport(row))
                  }, {
                    default: withCtx(() => [...(_cache[21] || (_cache[21] = [
                      createTextVNode("录入结果", -1 /* CACHED */)
                    ]))]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["onClick"]))
                : createCommentVNode("v-if", true),
              (row.status === 'REPORTED')
                ? (openBlock(), createBlock(_component_el_button, {
                    key: 3,
                    link: "",
                    type: "primary",
                    onClick: $event => (openReport(row, true))
                  }, {
                    default: withCtx(() => [...(_cache[22] || (_cache[22] = [
                      createTextVNode("查看报告", -1 /* CACHED */)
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
        [_directive_loading, loading.value]
      ]),
      createBaseVNode("div", _hoisted_18, [
        createVNode(_component_el_pagination, {
          "current-page": query.page,
          "onUpdate:currentPage": _cache[3] || (_cache[3] = $event => ((query.page) = $event)),
          "page-size": query.size,
          "onUpdate:pageSize": _cache[4] || (_cache[4] = $event => ((query.size) = $event)),
          total: total.value,
          "page-sizes": [10, 20, 50],
          layout: "total, sizes, prev, pager, next",
          onCurrentChange: load,
          onSizeChange: load
        }, null, 8 /* PROPS */, ["current-page", "page-size", "total"])
      ])
    ]),
    createVNode(_component_el_dialog, {
      modelValue: reportDialog.value,
      "onUpdate:modelValue": _cache[6] || (_cache[6] = $event => ((reportDialog).value = $event)),
      title: readonly.value ? '检验报告' : '录入检验结果',
      width: "760px",
      "close-on-click-modal": false
    }, {
      footer: withCtx(() => [
        createVNode(_component_el_button, {
          onClick: _cache[5] || (_cache[5] = $event => (reportDialog.value = false))
        }, {
          default: withCtx(() => [
            createTextVNode(toDisplayString(readonly.value ? '关闭' : '取消'), 1 /* TEXT */)
          ]),
          _: 1 /* STABLE */
        }),
        (!readonly.value)
          ? (openBlock(), createBlock(_component_el_button, {
              key: 0,
              type: "primary",
              loading: working.value,
              onClick: submitReport
            }, {
              default: withCtx(() => [...(_cache[24] || (_cache[24] = [
                createTextVNode("提交报告", -1 /* CACHED */)
              ]))]),
              _: 1 /* STABLE */
            }, 8 /* PROPS */, ["loading"]))
          : createCommentVNode("v-if", true)
      ]),
      default: withCtx(() => [
        (current.value)
          ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
              createBaseVNode("div", _hoisted_19, [
                createBaseVNode("div", null, [
                  createBaseVNode("strong", null, toDisplayString(current.value.patientName), 1 /* TEXT */),
                  createBaseVNode("span", null, toDisplayString(current.value.orderNo) + " · 申请医生 " + toDisplayString(current.value.doctorName), 1 /* TEXT */)
                ]),
                createVNode(_component_el_tag, {
                  type: statusMap[current.value.status]?.type,
                  effect: "light"
                }, {
                  default: withCtx(() => [
                    createTextVNode(toDisplayString(statusMap[current.value.status]?.text), 1 /* TEXT */)
                  ]),
                  _: 1 /* STABLE */
                }, 8 /* PROPS */, ["type"])
              ]),
              createVNode(_component_el_table, {
                data: current.value.items,
                size: "small",
                border: ""
              }, {
                default: withCtx(() => [
                  createVNode(_component_el_table_column, {
                    prop: "itemName",
                    label: "项目",
                    width: "130"
                  }),
                  createVNode(_component_el_table_column, {
                    label: "结果值",
                    width: "150"
                  }, {
                    default: withCtx(({ row }) => [
                      (!readonly.value)
                        ? (openBlock(), createBlock(_component_el_input, {
                            key: 0,
                            modelValue: row._value,
                            "onUpdate:modelValue": $event => ((row._value) = $event),
                            size: "small",
                            placeholder: "数值/文字"
                          }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]))
                        : (openBlock(), createElementBlock("strong", _hoisted_20, toDisplayString(row.resultValue || '-'), 1 /* TEXT */))
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "单位",
                    width: "100"
                  }, {
                    default: withCtx(({ row }) => [
                      createBaseVNode("span", _hoisted_21, toDisplayString(row.unit || '-'), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "参考范围",
                    width: "120"
                  }, {
                    default: withCtx(({ row }) => [
                      createBaseVNode("span", _hoisted_22, toDisplayString(row.refRange || '-'), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "异常",
                    width: "110"
                  }, {
                    default: withCtx(({ row }) => [
                      (!readonly.value)
                        ? (openBlock(), createBlock(_component_el_select, {
                            key: 0,
                            modelValue: row._flag,
                            "onUpdate:modelValue": $event => ((row._flag) = $event),
                            size: "small",
                            placeholder: "自动"
                          }, {
                            default: withCtx(() => [
                              createVNode(_component_el_option, {
                                label: "自动判断",
                                value: ""
                              }),
                              createVNode(_component_el_option, {
                                label: "正常",
                                value: "NORMAL"
                              }),
                              createVNode(_component_el_option, {
                                label: "偏高",
                                value: "HIGH"
                              }),
                              createVNode(_component_el_option, {
                                label: "偏低",
                                value: "LOW"
                              })
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]))
                        : (openBlock(), createBlock(_component_el_tag, {
                            key: 1,
                            size: "small",
                            type: flagType(row.abnormalFlag),
                            effect: "plain"
                          }, {
                            default: withCtx(() => [
                              createTextVNode(toDisplayString(flagText(row.abnormalFlag)), 1 /* TEXT */)
                            ]),
                            _: 2 /* DYNAMIC */
                          }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["type"]))
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_table_column, {
                    label: "备注",
                    "min-width": "130"
                  }, {
                    default: withCtx(({ row }) => [
                      (!readonly.value)
                        ? (openBlock(), createBlock(_component_el_input, {
                            key: 0,
                            modelValue: row._remark,
                            "onUpdate:modelValue": $event => ((row._remark) = $event),
                            size: "small",
                            placeholder: "选填"
                          }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]))
                        : (openBlock(), createElementBlock("span", _hoisted_23, toDisplayString(row.remark || '-'), 1 /* TEXT */))
                    ]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["data"]),
              (!readonly.value)
                ? (openBlock(), createElementBlock("div", _hoisted_24, [
                    createVNode(_component_el_icon, null, {
                      default: withCtx(() => [
                        createVNode(unref(info_filled_default))
                      ]),
                      _: 1 /* STABLE */
                    }),
                    _cache[23] || (_cache[23] = createTextVNode(" 结果值填写数值时，系统按参考范围自动判断偏高/偏低；也可手动指定。所有项目必须填写结果才能提交。 ", -1 /* CACHED */))
                  ]))
                : createCommentVNode("v-if", true)
            ], 64 /* STABLE_FRAGMENT */))
          : createCommentVNode("v-if", true)
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue", "title"])
  ]))
}
}

};
const LabView = /*#__PURE__*/_export_sfc(_sfc_main, [['__scopeId',"data-v-ef065096"]]);

export { LabView as default };
