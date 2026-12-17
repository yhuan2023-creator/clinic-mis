import { r as refresh_default, u as user_default, t as tickets_default, m as money_default, w as wallet_default, j as credit_card_default, k as refresh_left_default, a as ElMessage } from './element-BlNxAkiw.js';
import { h as http } from './http-CvOHzN8j.js';
import { _ as _export_sfc } from './index-DXayXX5M.js';
import { l as onMounted, L as openBlock, M as createElementBlock, P as createBaseVNode, a0 as createVNode, W as withCtx, O as createBlock, Z as createCommentVNode, u as unref, _ as createTextVNode, $ as toDisplayString, F as Fragment, ad as renderList, k as ref, ak as resolveComponent, c as computed, p as reactive, R as normalizeStyle, S as normalizeClass } from './vendor-Cx_Di7v0.js';

const _hoisted_1 = { class: "page" };
const _hoisted_2 = { class: "page-head" };
const _hoisted_3 = { class: "range-bar" };
const _hoisted_4 = { class: "stat-grid" };
const _hoisted_5 = { class: "stat-card" };
const _hoisted_6 = { class: "stat-icon blue" };
const _hoisted_7 = { class: "stat-value" };
const _hoisted_8 = { class: "stat-card" };
const _hoisted_9 = { class: "stat-icon teal" };
const _hoisted_10 = { class: "stat-value" };
const _hoisted_11 = { class: "stat-card" };
const _hoisted_12 = { class: "stat-icon green" };
const _hoisted_13 = { class: "stat-value" };
const _hoisted_14 = { class: "stat-card" };
const _hoisted_15 = { class: "stat-icon amber" };
const _hoisted_16 = { class: "stat-value" };
const _hoisted_17 = { class: "stat-card" };
const _hoisted_18 = { class: "stat-icon rose" };
const _hoisted_19 = { class: "stat-value" };
const _hoisted_20 = { class: "stat-card" };
const _hoisted_21 = { class: "stat-icon gray" };
const _hoisted_22 = { class: "stat-value" };
const _hoisted_23 = { class: "two-col report-cols" };
const _hoisted_24 = { class: "panel" };
const _hoisted_25 = { class: "panel-title" };
const _hoisted_26 = { class: "muted small" };
const _hoisted_27 = {
  key: 0,
  class: "bar-chart"
};
const _hoisted_28 = { class: "bar-value" };
const _hoisted_29 = { class: "bar-track" };
const _hoisted_30 = { class: "bar-label" };
const _hoisted_31 = { class: "panel" };
const _hoisted_32 = { class: "status-list" };
const _hoisted_33 = { class: "status-name" };
const _hoisted_34 = { class: "status-track" };
const _hoisted_35 = { class: "two-col report-cols" };
const _hoisted_36 = { class: "panel" };
const _hoisted_37 = { class: "mini-track" };
const _hoisted_38 = { class: "panel" };


const _sfc_main = {
  __name: 'ReportView',
  setup(__props) {

const preset = ref('7');
const range = ref([]);
const data = reactive({ from: '', to: '', summary: {}, departments: [], daily: [], topDrugs: [] });
const loading = ref(false);

const s = computed(() => data.summary || {});
const departments = computed(() => data.departments || []);
const daily = computed(() => data.daily || []);
const topDrugs = computed(() => data.topDrugs || []);
const maxDaily = computed(() => Math.max(1, ...daily.value.map(d => Number(d.totalAmount || 0))));
const maxDept = computed(() => Math.max(1, ...departments.value.map(d => Number(d.regCount || 0))));

const statusMap = {
  PENDING: { text: '待结算', type: 'info' },
  SETTLING: { text: '结算中', type: 'warning' },
  SUCCESS: { text: '结算成功', type: 'success' },
  FAILED: { text: '结算失败', type: 'danger' },
  UNKNOWN: { text: '结果未知', type: 'warning' },
  REVERSED: { text: '已冲正', type: 'info' }
};

function fmt(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function applyPreset(p) {
  const now = new Date();
  if (p === 'today') range.value = [fmt(now), fmt(now)];
  else if (p === '7') { const s = new Date(now); s.setDate(s.getDate() - 6); range.value = [fmt(s), fmt(now)]; }
  else if (p === '30') { const s = new Date(now); s.setDate(s.getDate() - 29); range.value = [fmt(s), fmt(now)]; }
  if (p !== 'custom') load();
}
function money(v) { return Number(v || 0).toFixed(2) }
function shortMoney(v) {
  const n = Number(v || 0);
  return n >= 10000 ? `${(n / 10000).toFixed(1)}万` : n.toFixed(0)
}
function barHeight(v) { return `${Math.max(4, (Number(v || 0) / maxDaily.value) * 100)}%` }
function barInsHeight(d) {
  Number(d.totalAmount || 0);
  return `${Math.max(2, (Number(d.insuranceAmount || 0) / maxDaily.value) * 100)}%`
}
function statusWidth(v) {
  const total = Object.values(s.value.statusCount || {}).reduce((a, b) => a + Number(b), 0) || 1;
  return `${Math.max(3, (Number(v) / total) * 100)}%`
}
function deptWidth(v) { return `${Math.max(2, (Number(v || 0) / maxDept.value) * 100)}%` }

async function load() {
  if (!range.value || range.value.length !== 2) { ElMessage.warning('请选择统计区间'); return }
  loading.value = true;
  try {
    const res = await http.get('/reports/overview', { from: range.value[0], to: range.value[1] });
    data.from = res.from;
    data.to = res.to;
    data.summary = res.summary || {};
    data.departments = res.departments || [];
    data.daily = res.daily || [];
    data.topDrugs = res.topDrugs || [];
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    loading.value = false;
  }
}

onMounted(() => { applyPreset('7'); });

return (_ctx, _cache) => {
  const _component_el_radio_button = resolveComponent("el-radio-button");
  const _component_el_radio_group = resolveComponent("el-radio-group");
  const _component_el_date_picker = resolveComponent("el-date-picker");
  const _component_el_button = resolveComponent("el-button");
  const _component_el_icon = resolveComponent("el-icon");
  const _component_el_empty = resolveComponent("el-empty");
  const _component_el_tag = resolveComponent("el-tag");
  const _component_el_table_column = resolveComponent("el-table-column");
  const _component_el_table = resolveComponent("el-table");

  return (openBlock(), createElementBlock("div", _hoisted_1, [
    createBaseVNode("div", _hoisted_2, [
      _cache[7] || (_cache[7] = createBaseVNode("div", null, [
        createBaseVNode("h1", { class: "page-title" }, "统计报表"),
        createBaseVNode("p", { class: "page-sub" }, "门诊量、结算构成、退费与药品消耗总览")
      ], -1 /* CACHED */)),
      createBaseVNode("div", _hoisted_3, [
        createVNode(_component_el_radio_group, {
          modelValue: preset.value,
          "onUpdate:modelValue": _cache[0] || (_cache[0] = $event => ((preset).value = $event)),
          onChange: applyPreset
        }, {
          default: withCtx(() => [
            createVNode(_component_el_radio_button, { value: "today" }, {
              default: withCtx(() => [...(_cache[2] || (_cache[2] = [
                createTextVNode("今日", -1 /* CACHED */)
              ]))]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_radio_button, { value: "7" }, {
              default: withCtx(() => [...(_cache[3] || (_cache[3] = [
                createTextVNode("近 7 天", -1 /* CACHED */)
              ]))]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_radio_button, { value: "30" }, {
              default: withCtx(() => [...(_cache[4] || (_cache[4] = [
                createTextVNode("近 30 天", -1 /* CACHED */)
              ]))]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_radio_button, { value: "custom" }, {
              default: withCtx(() => [...(_cache[5] || (_cache[5] = [
                createTextVNode("自定义", -1 /* CACHED */)
              ]))]),
              _: 1 /* STABLE */
            })
          ]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["modelValue"]),
        (preset.value === 'custom')
          ? (openBlock(), createBlock(_component_el_date_picker, {
              key: 0,
              modelValue: range.value,
              "onUpdate:modelValue": _cache[1] || (_cache[1] = $event => ((range).value = $event)),
              type: "daterange",
              "value-format": "YYYY-MM-DD",
              "start-placeholder": "开始",
              "end-placeholder": "结束",
              style: {"width":"250px"},
              onChange: load
            }, null, 8 /* PROPS */, ["modelValue"]))
          : createCommentVNode("v-if", true),
        createVNode(_component_el_button, {
          icon: unref(refresh_default),
          onClick: load
        }, {
          default: withCtx(() => [...(_cache[6] || (_cache[6] = [
            createTextVNode("刷新", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["icon"])
      ])
    ]),
    createBaseVNode("div", _hoisted_4, [
      createBaseVNode("div", _hoisted_5, [
        createBaseVNode("div", _hoisted_6, [
          createVNode(_component_el_icon, null, {
            default: withCtx(() => [
              createVNode(unref(user_default))
            ]),
            _: 1 /* STABLE */
          })
        ]),
        createBaseVNode("div", null, [
          _cache[9] || (_cache[9] = createBaseVNode("div", { class: "stat-label" }, "门诊挂号量", -1 /* CACHED */)),
          createBaseVNode("div", _hoisted_7, [
            createTextVNode(toDisplayString(s.value.registrationCount || 0), 1 /* TEXT */),
            _cache[8] || (_cache[8] = createBaseVNode("small", null, "人次", -1 /* CACHED */))
          ])
        ])
      ]),
      createBaseVNode("div", _hoisted_8, [
        createBaseVNode("div", _hoisted_9, [
          createVNode(_component_el_icon, null, {
            default: withCtx(() => [
              createVNode(unref(tickets_default))
            ]),
            _: 1 /* STABLE */
          })
        ]),
        createBaseVNode("div", null, [
          _cache[11] || (_cache[11] = createBaseVNode("div", { class: "stat-label" }, "结算笔数", -1 /* CACHED */)),
          createBaseVNode("div", _hoisted_10, [
            createTextVNode(toDisplayString(s.value.settleCount || 0), 1 /* TEXT */),
            _cache[10] || (_cache[10] = createBaseVNode("small", null, "笔", -1 /* CACHED */))
          ])
        ])
      ]),
      createBaseVNode("div", _hoisted_11, [
        createBaseVNode("div", _hoisted_12, [
          createVNode(_component_el_icon, null, {
            default: withCtx(() => [
              createVNode(unref(money_default))
            ]),
            _: 1 /* STABLE */
          })
        ]),
        createBaseVNode("div", null, [
          _cache[12] || (_cache[12] = createBaseVNode("div", { class: "stat-label" }, "医疗总收入", -1 /* CACHED */)),
          createBaseVNode("div", _hoisted_13, "¥" + toDisplayString(money(s.value.totalAmount)), 1 /* TEXT */)
        ])
      ]),
      createBaseVNode("div", _hoisted_14, [
        createBaseVNode("div", _hoisted_15, [
          createVNode(_component_el_icon, null, {
            default: withCtx(() => [
              createVNode(unref(wallet_default))
            ]),
            _: 1 /* STABLE */
          })
        ]),
        createBaseVNode("div", null, [
          _cache[13] || (_cache[13] = createBaseVNode("div", { class: "stat-label" }, "医保支付", -1 /* CACHED */)),
          createBaseVNode("div", _hoisted_16, "¥" + toDisplayString(money(s.value.insuranceAmount)), 1 /* TEXT */)
        ])
      ]),
      createBaseVNode("div", _hoisted_17, [
        createBaseVNode("div", _hoisted_18, [
          createVNode(_component_el_icon, null, {
            default: withCtx(() => [
              createVNode(unref(credit_card_default))
            ]),
            _: 1 /* STABLE */
          })
        ]),
        createBaseVNode("div", null, [
          _cache[14] || (_cache[14] = createBaseVNode("div", { class: "stat-label" }, "个人自付", -1 /* CACHED */)),
          createBaseVNode("div", _hoisted_19, "¥" + toDisplayString(money(s.value.selfAmount)), 1 /* TEXT */)
        ])
      ]),
      createBaseVNode("div", _hoisted_20, [
        createBaseVNode("div", _hoisted_21, [
          createVNode(_component_el_icon, null, {
            default: withCtx(() => [
              createVNode(unref(refresh_left_default))
            ]),
            _: 1 /* STABLE */
          })
        ]),
        createBaseVNode("div", null, [
          _cache[15] || (_cache[15] = createBaseVNode("div", { class: "stat-label" }, "退费金额", -1 /* CACHED */)),
          createBaseVNode("div", _hoisted_22, [
            createTextVNode("¥" + toDisplayString(money(s.value.refundAmount)), 1 /* TEXT */),
            createBaseVNode("small", null, toDisplayString(s.value.refundCount || 0) + " 笔", 1 /* TEXT */)
          ])
        ])
      ])
    ]),
    createBaseVNode("div", _hoisted_23, [
      createBaseVNode("section", _hoisted_24, [
        createBaseVNode("div", _hoisted_25, [
          _cache[16] || (_cache[16] = createTextVNode("每日结算趋势 ", -1 /* CACHED */)),
          createBaseVNode("span", _hoisted_26, toDisplayString(data.from) + " 至 " + toDisplayString(data.to), 1 /* TEXT */)
        ]),
        (daily.value.length)
          ? (openBlock(), createElementBlock("div", _hoisted_27, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(daily.value, (d) => {
                return (openBlock(), createElementBlock("div", {
                  key: d.day,
                  class: "bar-item"
                }, [
                  createBaseVNode("div", _hoisted_28, "¥" + toDisplayString(shortMoney(d.totalAmount)), 1 /* TEXT */),
                  createBaseVNode("div", _hoisted_29, [
                    createBaseVNode("div", {
                      class: "bar-fill",
                      style: normalizeStyle({ height: barHeight(d.totalAmount) })
                    }, null, 4 /* STYLE */),
                    createBaseVNode("div", {
                      class: "bar-ins",
                      style: normalizeStyle({ height: barInsHeight(d) })
                    }, null, 4 /* STYLE */)
                  ]),
                  createBaseVNode("div", _hoisted_30, toDisplayString(String(d.day).slice(5)), 1 /* TEXT */)
                ]))
              }), 128 /* KEYED_FRAGMENT */))
            ]))
          : (openBlock(), createBlock(_component_el_empty, {
              key: 1,
              description: "所选区间暂无结算数据",
              "image-size": 80
            })),
        _cache[17] || (_cache[17] = createBaseVNode("div", { class: "legend" }, [
          createBaseVNode("span", { class: "dot total" }),
          createTextVNode("总收入 "),
          createBaseVNode("span", { class: "dot ins" }),
          createTextVNode("医保支付")
        ], -1 /* CACHED */))
      ]),
      createBaseVNode("section", _hoisted_31, [
        _cache[18] || (_cache[18] = createBaseVNode("div", { class: "panel-title" }, "结算状态分布", -1 /* CACHED */)),
        createBaseVNode("div", _hoisted_32, [
          (openBlock(true), createElementBlock(Fragment, null, renderList(s.value.statusCount || {}, (v, k) => {
            return (openBlock(), createElementBlock("div", {
              key: k,
              class: "status-row"
            }, [
              createBaseVNode("span", _hoisted_33, [
                createVNode(_component_el_tag, {
                  size: "small",
                  type: statusMap[k]?.type || 'info',
                  effect: "plain"
                }, {
                  default: withCtx(() => [
                    createTextVNode(toDisplayString(statusMap[k]?.text || k), 1 /* TEXT */)
                  ]),
                  _: 2 /* DYNAMIC */
                }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["type"])
              ]),
              createBaseVNode("div", _hoisted_34, [
                createBaseVNode("div", {
                  class: normalizeClass(["status-fill", k.toLowerCase()]),
                  style: normalizeStyle({ width: statusWidth(v) })
                }, null, 6 /* CLASS, STYLE */)
              ]),
              createBaseVNode("strong", null, toDisplayString(v), 1 /* TEXT */)
            ]))
          }), 128 /* KEYED_FRAGMENT */)),
          (!Object.keys(s.value.statusCount || {}).length)
            ? (openBlock(), createBlock(_component_el_empty, {
                key: 0,
                description: "暂无数据",
                "image-size": 70
              }))
            : createCommentVNode("v-if", true)
        ])
      ])
    ]),
    createBaseVNode("div", _hoisted_35, [
      createBaseVNode("section", _hoisted_36, [
        _cache[19] || (_cache[19] = createBaseVNode("div", { class: "panel-title" }, "科室挂号分布", -1 /* CACHED */)),
        createVNode(_component_el_table, {
          data: departments.value,
          size: "small",
          stripe: ""
        }, {
          default: withCtx(() => [
            createVNode(_component_el_table_column, {
              prop: "deptName",
              label: "科室"
            }),
            createVNode(_component_el_table_column, {
              prop: "regCount",
              label: "挂号量",
              width: "100",
              align: "right"
            }),
            createVNode(_component_el_table_column, {
              label: "挂号费",
              width: "120",
              align: "right"
            }, {
              default: withCtx(({ row }) => [
                createTextVNode("¥" + toDisplayString(money(row.regAmount)), 1 /* TEXT */)
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_table_column, {
              label: "占比",
              width: "130"
            }, {
              default: withCtx(({ row }) => [
                createBaseVNode("div", _hoisted_37, [
                  createBaseVNode("div", {
                    class: "mini-fill",
                    style: normalizeStyle({ width: deptWidth(row.regCount) })
                  }, null, 4 /* STYLE */)
                ])
              ]),
              _: 1 /* STABLE */
            })
          ]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["data"])
      ]),
      createBaseVNode("section", _hoisted_38, [
        _cache[20] || (_cache[20] = createBaseVNode("div", { class: "panel-title" }, "药品消耗 Top 10", -1 /* CACHED */)),
        createVNode(_component_el_table, {
          data: topDrugs.value,
          size: "small",
          stripe: "",
          "empty-text": "暂无药品数据"
        }, {
          default: withCtx(() => [
            createVNode(_component_el_table_column, {
              type: "index",
              label: "#",
              width: "45"
            }),
            createVNode(_component_el_table_column, {
              prop: "drugName",
              label: "药品",
              "min-width": "140",
              "show-overflow-tooltip": ""
            }),
            createVNode(_component_el_table_column, {
              prop: "quantity",
              label: "数量",
              width: "80",
              align: "right"
            }),
            createVNode(_component_el_table_column, {
              label: "金额",
              width: "110",
              align: "right"
            }, {
              default: withCtx(({ row }) => [
                createTextVNode("¥" + toDisplayString(money(row.amount)), 1 /* TEXT */)
              ]),
              _: 1 /* STABLE */
            })
          ]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["data"])
      ])
    ])
  ]))
}
}

};
const ReportView = /*#__PURE__*/_export_sfc(_sfc_main, [['__scopeId',"data-v-10c89b48"]]);

export { ReportView as default };
