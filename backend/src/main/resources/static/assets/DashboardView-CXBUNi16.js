import { _ as _export_sfc, a as auth, b as can } from './index-LNbAjRgu.js';
import { h as http } from './http-CCZlDdi2.js';
import { l as onMounted, a6 as onUnmounted, L as openBlock, M as createElementBlock, P as createBaseVNode, $ as toDisplayString, u as unref, _ as createTextVNode, O as createBlock, W as withCtx, Z as createCommentVNode, F as Fragment, ad as renderList, a0 as createVNode, c as computed, ak as resolveComponent, k as ref, R as normalizeStyle, Y as resolveDynamicComponent } from './vendor-Cx_Di7v0.js';
import './element-BlNxAkiw.js';

const _hoisted_1 = { class: "page" };
const _hoisted_2 = { class: "hero-card" };
const _hoisted_3 = { class: "hero-main" };
const _hoisted_4 = { class: "hello" };
const _hoisted_5 = { class: "hero-actions" };
const _hoisted_6 = { class: "hero-side" };
const _hoisted_7 = { class: "ring" };
const _hoisted_8 = { class: "stat-grid" };
const _hoisted_9 = { class: "stat-label" };
const _hoisted_10 = { key: 0 };
const _hoisted_11 = { class: "stat-extra" };
const _hoisted_12 = { class: "two-col" };
const _hoisted_13 = { class: "panel" };
const _hoisted_14 = {
  key: 0,
  class: "chart"
};
const _hoisted_15 = { class: "bar-track" };
const _hoisted_16 = { class: "bar-tip" };
const _hoisted_17 = { class: "bar-label" };
const _hoisted_18 = { class: "bar-value" };
const _hoisted_19 = {
  key: 1,
  class: "empty"
};
const _hoisted_20 = { class: "panel" };
const _hoisted_21 = {
  key: 0,
  class: "dept-list"
};
const _hoisted_22 = { class: "dept-name" };
const _hoisted_23 = { class: "dept-bar" };
const _hoisted_24 = { class: "dept-num" };
const _hoisted_25 = {
  key: 1,
  class: "empty"
};
const _hoisted_26 = { class: "two-col" };
const _hoisted_27 = { class: "panel" };
const _hoisted_28 = { class: "amount-ins" };
const _hoisted_29 = { class: "amount-self" };
const _hoisted_30 = { class: "panel" };
const _hoisted_31 = {
  key: 0,
  class: "todo-list"
};
const _hoisted_32 = ["onClick"];
const _hoisted_33 = { class: "todo-main" };
const _hoisted_34 = { class: "todo-count" };
const _hoisted_35 = {
  key: 1,
  class: "empty"
};


const _sfc_main = {
  __name: 'DashboardView',
  setup(__props) {

const overview = ref(null);
const worklist = ref([]);
const pendingBills = ref([]);
const pendingDispense = ref([]);
const labApplied = ref([]);
const clock = ref('');
const now = ref(new Date());
let timer;

const roleNames = { ADMIN: '系统管理员', CASHIER: '收费员', DOCTOR: '医师', PHARMACIST: '药师', LAB_TECH: '检验技师', NURSE: '护士', FINANCE: '财务' };
const roleText = computed(() => (auth.user?.roles || []).map((r) => roleNames[r] || r).join(' / '));
const greeting = computed(() => {
  const h = now.value.getHours();
  if (h < 11) return '上午好'
  if (h < 14) return '中午好'
  if (h < 18) return '下午好'
  return '晚上好'
});
const dateText = computed(() => now.value.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }));

function tick() {
  now.value = new Date();
  clock.value = now.value.toLocaleTimeString('zh-CN', { hour12: false });
}

const summary = computed(() => overview.value?.summary || {});
const daily = computed(() => overview.value?.daily || []);
const departments = computed(() => overview.value?.departments || []);
const maxDaily = computed(() => Math.max(1, ...daily.value.map((d) => Number(d.totalAmount || 0))));

const stats = computed(() => {
  if (overview.value) {
    return [
      { label: '门诊挂号', value: summary.value.registrationCount ?? 0, unit: '人次', extra: `挂号费 ¥${money(summary.value.registrationAmount)}` },
      { label: '结算笔数', value: summary.value.settleCount ?? 0, unit: '笔', extra: `退费 ${summary.value.refundCount ?? 0} 笔` },
      { label: '医疗总费用', value: `¥${money(summary.value.totalAmount)}`, extra: `医保 ¥${money(summary.value.insuranceAmount)}` },
      { label: '个人自付', value: `¥${money(summary.value.selfAmount)}`, extra: '近 7 日累计', color: '#b45309' }
    ]
  }
  return roleStats.value
});

const roleStats = computed(() => [
  { label: '待接诊', value: worklist.value.length, unit: '人', extra: '今日候诊队列' },
  { label: '待收费', value: pendingBills.value.length, unit: '单', extra: '处方与检验单' },
  { label: '待发药', value: pendingDispense.value.length, unit: '张', extra: '已缴费处方' },
  { label: '待检验', value: labApplied.value.length, unit: '单', extra: '已申请检验' }
]);

const todos = computed(() => {
  const list = [];
  if (worklist.value.length) list.push({ label: '医生站候诊', desc: '等待接诊的患者', count: worklist.value.length, path: '/doctor', icon: 'Notebook', bg: '#eaf2ff', color: '#2f7de1' });
  if (pendingBills.value.length) list.push({ label: '收费窗口待结算', desc: '处方 / 检验申请', count: pendingBills.value.length, path: '/cashier', icon: 'Money', bg: '#fef6e7', color: '#b45309' });
  if (pendingDispense.value.length) list.push({ label: '药房待发药', desc: '已缴费处方', count: pendingDispense.value.length, path: '/pharmacy', icon: 'Box', bg: '#e8f8f4', color: '#169c93' });
  if (labApplied.value.length) list.push({ label: '检验待接收', desc: '新提交的检验申请', count: labApplied.value.length, path: '/lab', icon: 'DataLine', bg: '#f0ecff', color: '#6b5bd2' });
  return list
});

function money(v) {
  return Number(v || 0).toFixed(2)
}
function barHeight(d) {
  return Math.max(4, (Number(d.totalAmount || 0) / maxDaily.value) * 100) + '%'
}
function deptWidth(d) {
  const max = Math.max(1, ...departments.value.map((x) => Number(x.regCount || 0)));
  return Math.max(4, (Number(d.regCount || 0) / max) * 100) + '%'
}

async function load() {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - 6);
  const params = { from: localDate(start), to: localDate(end) };
  const tasks = [];
  if (can('report:view')) {
    tasks.push(http.get('/reports/overview', params).then((data) => { overview.value = data; }).catch(() => {}));
  }
  if (can('doctor:view')) {
    tasks.push(http.get('/doctor/worklist').then((data) => { worklist.value = data || []; }).catch(() => {}));
  }
  if (can('settlement:view')) {
    tasks.push(http.get('/settlements/pending').then((data) => { pendingBills.value = data || []; }).catch(() => {}));
  }
  if (can('pharmacy:view')) {
    tasks.push(http.get('/pharmacy/pending').then((data) => { pendingDispense.value = data || []; }).catch(() => {}));
  }
  if (can('lab:view')) {
    tasks.push(http.get('/lab/orders', { status: 'APPLIED', page: 1, size: 100 }).then((data) => { labApplied.value = data.records || []; }).catch(() => {}));
  }
  await Promise.allSettled(tasks);
}

function localDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`
}

onMounted(() => {
  tick();
  timer = setInterval(tick, 1000);
  load();
});
onUnmounted(() => clearInterval(timer));

return (_ctx, _cache) => {
  const _component_UserFilled = resolveComponent("UserFilled");
  const _component_el_icon = resolveComponent("el-icon");
  const _component_el_button = resolveComponent("el-button");
  const _component_Notebook = resolveComponent("Notebook");
  const _component_Money = resolveComponent("Money");
  const _component_el_table_column = resolveComponent("el-table-column");
  const _component_el_table = resolveComponent("el-table");
  const _component_ArrowRight = resolveComponent("ArrowRight");

  return (openBlock(), createElementBlock("div", _hoisted_1, [
    createBaseVNode("section", _hoisted_2, [
      createBaseVNode("div", _hoisted_3, [
        createBaseVNode("div", _hoisted_4, "你好，" + toDisplayString(unref(auth).user?.realName || unref(auth).user?.username), 1 /* TEXT */),
        createBaseVNode("h2", null, [
          createTextVNode(toDisplayString(greeting.value) + "，今天共有 ", 1 /* TEXT */),
          createBaseVNode("em", null, toDisplayString(stats.value[0]?.value ?? 0), 1 /* TEXT */),
          _cache[3] || (_cache[3] = createTextVNode(" 项门诊业务等待处理", -1 /* CACHED */))
        ]),
        createBaseVNode("p", null, toDisplayString(dateText.value) + " · " + toDisplayString(unref(auth).user?.deptName || '仁心门诊部') + " · " + toDisplayString(roleText.value), 1 /* TEXT */),
        createBaseVNode("div", _hoisted_5, [
          (unref(can)('patient:view'))
            ? (openBlock(), createBlock(_component_el_button, {
                key: 0,
                type: "primary",
                onClick: _cache[0] || (_cache[0] = $event => (_ctx.$router.push('/patients')))
              }, {
                default: withCtx(() => [
                  createVNode(_component_el_icon, null, {
                    default: withCtx(() => [
                      createVNode(_component_UserFilled)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  _cache[4] || (_cache[4] = createTextVNode(" 建档挂号 ", -1 /* CACHED */))
                ]),
                _: 1 /* STABLE */
              }))
            : createCommentVNode("v-if", true),
          (unref(can)('doctor:view'))
            ? (openBlock(), createBlock(_component_el_button, {
                key: 1,
                onClick: _cache[1] || (_cache[1] = $event => (_ctx.$router.push('/doctor')))
              }, {
                default: withCtx(() => [
                  createVNode(_component_el_icon, null, {
                    default: withCtx(() => [
                      createVNode(_component_Notebook)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  _cache[5] || (_cache[5] = createTextVNode(" 进入医生站 ", -1 /* CACHED */))
                ]),
                _: 1 /* STABLE */
              }))
            : createCommentVNode("v-if", true),
          (unref(can)('settlement:view'))
            ? (openBlock(), createBlock(_component_el_button, {
                key: 2,
                onClick: _cache[2] || (_cache[2] = $event => (_ctx.$router.push('/cashier')))
              }, {
                default: withCtx(() => [
                  createVNode(_component_el_icon, null, {
                    default: withCtx(() => [
                      createVNode(_component_Money)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  _cache[6] || (_cache[6] = createTextVNode(" 收费结算 ", -1 /* CACHED */))
                ]),
                _: 1 /* STABLE */
              }))
            : createCommentVNode("v-if", true)
        ])
      ]),
      createBaseVNode("div", _hoisted_6, [
        createBaseVNode("div", _hoisted_7, [
          createBaseVNode("span", null, toDisplayString(clock.value), 1 /* TEXT */),
          _cache[7] || (_cache[7] = createBaseVNode("small", null, "当前时间", -1 /* CACHED */))
        ])
      ])
    ]),
    createBaseVNode("div", _hoisted_8, [
      (openBlock(true), createElementBlock(Fragment, null, renderList(stats.value, (s) => {
        return (openBlock(), createElementBlock("div", {
          key: s.label,
          class: "stat-card"
        }, [
          createBaseVNode("div", _hoisted_9, toDisplayString(s.label), 1 /* TEXT */),
          createBaseVNode("div", {
            class: "stat-value",
            style: normalizeStyle({ color: s.color })
          }, [
            createTextVNode(toDisplayString(s.value), 1 /* TEXT */),
            (s.unit)
              ? (openBlock(), createElementBlock("small", _hoisted_10, toDisplayString(s.unit), 1 /* TEXT */))
              : createCommentVNode("v-if", true)
          ], 4 /* STYLE */),
          createBaseVNode("div", _hoisted_11, toDisplayString(s.extra), 1 /* TEXT */)
        ]))
      }), 128 /* KEYED_FRAGMENT */))
    ]),
    createBaseVNode("div", _hoisted_12, [
      createBaseVNode("section", _hoisted_13, [
        _cache[8] || (_cache[8] = createBaseVNode("div", { class: "panel-title" }, "近 7 日业务趋势", -1 /* CACHED */)),
        (daily.value.length)
          ? (openBlock(), createElementBlock("div", _hoisted_14, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(daily.value, (d) => {
                return (openBlock(), createElementBlock("div", {
                  key: d.day,
                  class: "bar-col"
                }, [
                  createBaseVNode("div", _hoisted_15, [
                    createBaseVNode("div", {
                      class: "bar",
                      style: normalizeStyle({ height: barHeight(d) })
                    }, [
                      createBaseVNode("span", _hoisted_16, "¥" + toDisplayString(money(d.totalAmount)), 1 /* TEXT */)
                    ], 4 /* STYLE */)
                  ]),
                  createBaseVNode("div", _hoisted_17, toDisplayString((d.day || '').slice(5)), 1 /* TEXT */),
                  createBaseVNode("div", _hoisted_18, toDisplayString(d.settleCount) + " 笔", 1 /* TEXT */)
                ]))
              }), 128 /* KEYED_FRAGMENT */))
            ]))
          : (openBlock(), createElementBlock("div", _hoisted_19, "暂无结算数据"))
      ]),
      createBaseVNode("section", _hoisted_20, [
        _cache[9] || (_cache[9] = createBaseVNode("div", { class: "panel-title" }, "科室挂号分布", -1 /* CACHED */)),
        (departments.value.length)
          ? (openBlock(), createElementBlock("div", _hoisted_21, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(departments.value, (d) => {
                return (openBlock(), createElementBlock("div", {
                  key: d.deptName,
                  class: "dept-row"
                }, [
                  createBaseVNode("div", _hoisted_22, toDisplayString(d.deptName), 1 /* TEXT */),
                  createBaseVNode("div", _hoisted_23, [
                    createBaseVNode("i", {
                      style: normalizeStyle({ width: deptWidth(d) })
                    }, null, 4 /* STYLE */)
                  ]),
                  createBaseVNode("div", _hoisted_24, toDisplayString(d.regCount) + " 人", 1 /* TEXT */)
                ]))
              }), 128 /* KEYED_FRAGMENT */))
            ]))
          : (openBlock(), createElementBlock("div", _hoisted_25, "暂无挂号数据"))
      ])
    ]),
    createBaseVNode("div", _hoisted_26, [
      createBaseVNode("section", _hoisted_27, [
        _cache[10] || (_cache[10] = createBaseVNode("div", { class: "panel-title" }, "今日结算概览", -1 /* CACHED */)),
        createVNode(_component_el_table, {
          data: daily.value.slice(-5).reverse(),
          size: "small",
          "empty-text": "今日暂无结算"
        }, {
          default: withCtx(() => [
            createVNode(_component_el_table_column, {
              prop: "day",
              label: "日期",
              width: "110"
            }),
            createVNode(_component_el_table_column, {
              prop: "settleCount",
              label: "结算笔数",
              width: "100"
            }),
            createVNode(_component_el_table_column, {
              label: "总金额",
              "min-width": "110"
            }, {
              default: withCtx(({ row }) => [
                createTextVNode("¥" + toDisplayString(money(row.totalAmount)), 1 /* TEXT */)
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_table_column, {
              label: "医保支付",
              "min-width": "110"
            }, {
              default: withCtx(({ row }) => [
                createBaseVNode("span", _hoisted_28, "¥" + toDisplayString(money(row.insuranceAmount)), 1 /* TEXT */)
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_table_column, {
              label: "个人自付",
              "min-width": "110"
            }, {
              default: withCtx(({ row }) => [
                createBaseVNode("span", _hoisted_29, "¥" + toDisplayString(money(row.selfAmount)), 1 /* TEXT */)
              ]),
              _: 1 /* STABLE */
            })
          ]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["data"])
      ]),
      createBaseVNode("section", _hoisted_30, [
        _cache[11] || (_cache[11] = createBaseVNode("div", { class: "panel-title" }, "待办提醒", -1 /* CACHED */)),
        (todos.value.length)
          ? (openBlock(), createElementBlock("div", _hoisted_31, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(todos.value, (t) => {
                return (openBlock(), createElementBlock("div", {
                  key: t.label,
                  class: "todo-item",
                  onClick: $event => (_ctx.$router.push(t.path))
                }, [
                  createBaseVNode("div", {
                    class: "todo-icon",
                    style: normalizeStyle({ background: t.bg, color: t.color })
                  }, [
                    createVNode(_component_el_icon, null, {
                      default: withCtx(() => [
                        (openBlock(), createBlock(resolveDynamicComponent(t.icon)))
                      ]),
                      _: 2 /* DYNAMIC */
                    }, 1024 /* DYNAMIC_SLOTS */)
                  ], 4 /* STYLE */),
                  createBaseVNode("div", _hoisted_33, [
                    createBaseVNode("strong", null, toDisplayString(t.label), 1 /* TEXT */),
                    createBaseVNode("span", null, toDisplayString(t.desc), 1 /* TEXT */)
                  ]),
                  createBaseVNode("div", _hoisted_34, toDisplayString(t.count), 1 /* TEXT */),
                  createVNode(_component_el_icon, { class: "todo-arrow" }, {
                    default: withCtx(() => [
                      createVNode(_component_ArrowRight)
                    ]),
                    _: 1 /* STABLE */
                  })
                ], 8 /* PROPS */, _hoisted_32))
              }), 128 /* KEYED_FRAGMENT */))
            ]))
          : (openBlock(), createElementBlock("div", _hoisted_35, "暂无待办事项"))
      ])
    ])
  ]))
}
}

};
const DashboardView = /*#__PURE__*/_export_sfc(_sfc_main, [['__scopeId',"data-v-82a2e651"]]);

export { DashboardView as default };
