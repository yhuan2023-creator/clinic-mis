import { l as lock_default, r as refresh_default, h as circle_check_default, o as warning_default, q as calendar_default, t as tickets_default, m as money_default, w as wallet_default, j as credit_card_default, k as refresh_left_default, u as user_default, a as ElMessage, b as ElMessageBox } from './element-BlNxAkiw.js';
import { h as http } from './http-CvOHzN8j.js';
import { _ as _export_sfc } from './index-DXayXX5M.js';
import { k as ref, l as onMounted, L as openBlock, M as createElementBlock, P as createBaseVNode, a0 as createVNode, W as withCtx, u as unref, O as createBlock, S as normalizeClass, $ as toDisplayString, X as withDirectives, ak as resolveComponent, c as computed, al as resolveDirective, _ as createTextVNode } from './vendor-Cx_Di7v0.js';

const _hoisted_1 = { class: "page" };
const _hoisted_2 = { class: "page-head" };
const _hoisted_3 = { class: "panel" };
const _hoisted_4 = { class: "toolbar" };
const _hoisted_5 = { class: "hero-icon" };
const _hoisted_6 = { class: "hero-main" };
const _hoisted_7 = { class: "hero-date" };
const _hoisted_8 = { class: "hero-sub" };
const _hoisted_9 = { class: "hero-amount" };
const _hoisted_10 = { class: "stat-grid close-stats" };
const _hoisted_11 = { class: "stat-card" };
const _hoisted_12 = { class: "stat-icon blue" };
const _hoisted_13 = { class: "stat-value" };
const _hoisted_14 = { class: "stat-card" };
const _hoisted_15 = { class: "stat-icon teal" };
const _hoisted_16 = { class: "stat-value" };
const _hoisted_17 = { class: "stat-card" };
const _hoisted_18 = { class: "stat-icon green" };
const _hoisted_19 = { class: "stat-value" };
const _hoisted_20 = { class: "stat-card" };
const _hoisted_21 = { class: "stat-icon amber" };
const _hoisted_22 = { class: "stat-value" };
const _hoisted_23 = { class: "stat-card" };
const _hoisted_24 = { class: "stat-icon rose" };
const _hoisted_25 = { class: "stat-value" };
const _hoisted_26 = { class: "stat-card" };
const _hoisted_27 = { class: "stat-icon gray" };
const _hoisted_28 = { class: "stat-value" };
const _hoisted_29 = { class: "panel" };
const _hoisted_30 = { class: "amount-ins" };
const _hoisted_31 = { class: "amount-self" };


const _sfc_main = {
  __name: 'DailyCloseView',
  setup(__props) {

const date = ref(today());
const rows = ref([]);
const loading = ref(false);

const closed = computed(() => rows.value.some(r => String(r.closeDate) === date.value && r.status === 'CLOSED'));
const first = computed(() => rows.value.find(r => String(r.closeDate) === date.value) || {});
const dayTotal = computed(() => first.value.totalAmount || 0);
const dayInsurance = computed(() => first.value.insuranceAmount || 0);
const daySelf = computed(() => first.value.selfAmount || 0);
const dayRefund = computed(() => first.value.refundAmount || 0);
const dayReg = computed(() => first.value.regAmount || 0);
const daySettleCount = computed(() => first.value.settleCount || 0);

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function money(v) { return Number(v || 0).toFixed(2) }
function formatTime(v) { return v ? String(v).replace('T', ' ').slice(0, 16) : '-' }

async function load() {
  loading.value = true;
  try {
    rows.value = await http.get('/daily-close', { date: date.value });
  } catch (e) {
    ElMessage.error(e.message);
  } finally {
    loading.value = false;
  }
}

async function doClose() {
  if (closed.value) { ElMessage.info('该日期已完成日结'); return }
  try {
    await ElMessageBox.confirm(
      `确认对 ${date.value} 执行日结？日结后当日收费与退费数据将锁定，无法再操作。`,
      '执行日结',
      { type: 'warning', confirmButtonText: '确认日结', cancelButtonText: '再核对一下' }
    );
    const data = await http.post('/daily-close', { date: date.value });
    ElMessage.success(`日结完成：${data.settleCount || 0} 笔，合计 ¥${money(data.totalAmount)}`);
    load();
  } catch (e) {
    if (e !== 'cancel' && e !== 'close') ElMessage.error(e.message || '日结失败');
  }
}

onMounted(load);

return (_ctx, _cache) => {
  const _component_el_button = resolveComponent("el-button");
  const _component_el_date_picker = resolveComponent("el-date-picker");
  const _component_el_icon = resolveComponent("el-icon");
  const _component_el_tag = resolveComponent("el-tag");
  const _component_el_table_column = resolveComponent("el-table-column");
  const _component_el_table = resolveComponent("el-table");
  const _directive_loading = resolveDirective("loading");

  return (openBlock(), createElementBlock("div", _hoisted_1, [
    createBaseVNode("div", _hoisted_2, [
      _cache[2] || (_cache[2] = createBaseVNode("div", null, [
        createBaseVNode("h1", { class: "page-title" }, "收费日结"),
        createBaseVNode("p", { class: "page-sub" }, "日结后当日数据锁定，次日方可继续操作")
      ], -1 /* CACHED */)),
      createVNode(_component_el_button, {
        type: "primary",
        icon: unref(lock_default),
        onClick: doClose
      }, {
        default: withCtx(() => [...(_cache[1] || (_cache[1] = [
          createTextVNode("执行日结", -1 /* CACHED */)
        ]))]),
        _: 1 /* STABLE */
      }, 8 /* PROPS */, ["icon"])
    ]),
    createBaseVNode("section", _hoisted_3, [
      createBaseVNode("div", _hoisted_4, [
        createVNode(_component_el_date_picker, {
          modelValue: date.value,
          "onUpdate:modelValue": _cache[0] || (_cache[0] = $event => ((date).value = $event)),
          type: "date",
          "value-format": "YYYY-MM-DD",
          placeholder: "日结日期",
          style: {"width":"160px"},
          onChange: load
        }, null, 8 /* PROPS */, ["modelValue"]),
        createVNode(_component_el_button, {
          icon: unref(refresh_default),
          onClick: load
        }, {
          default: withCtx(() => [...(_cache[3] || (_cache[3] = [
            createTextVNode("查询", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["icon"]),
        _cache[6] || (_cache[6] = createBaseVNode("div", { class: "spacer" }, null, -1 /* CACHED */)),
        (closed.value)
          ? (openBlock(), createBlock(_component_el_tag, {
              key: 0,
              type: "success",
              effect: "light"
            }, {
              default: withCtx(() => [
                createVNode(_component_el_icon, null, {
                  default: withCtx(() => [
                    createVNode(unref(circle_check_default))
                  ]),
                  _: 1 /* STABLE */
                }),
                _cache[4] || (_cache[4] = createTextVNode(" 该日已完成日结", -1 /* CACHED */))
              ]),
              _: 1 /* STABLE */
            }))
          : (openBlock(), createBlock(_component_el_tag, {
              key: 1,
              type: "warning",
              effect: "light"
            }, {
              default: withCtx(() => [
                createVNode(_component_el_icon, null, {
                  default: withCtx(() => [
                    createVNode(unref(warning_default))
                  ]),
                  _: 1 /* STABLE */
                }),
                _cache[5] || (_cache[5] = createTextVNode(" 该日尚未日结", -1 /* CACHED */))
              ]),
              _: 1 /* STABLE */
            }))
      ]),
      createBaseVNode("div", {
        class: normalizeClass(["close-hero", { done: closed.value }])
      }, [
        createBaseVNode("div", _hoisted_5, [
          createVNode(_component_el_icon, null, {
            default: withCtx(() => [
              createVNode(unref(calendar_default))
            ]),
            _: 1 /* STABLE */
          })
        ]),
        createBaseVNode("div", _hoisted_6, [
          createBaseVNode("div", _hoisted_7, toDisplayString(date.value), 1 /* TEXT */),
          createBaseVNode("div", _hoisted_8, toDisplayString(closed.value ? '当日账目已锁定，收费与退费操作将被拒绝' : '汇总当日收费、医保与退费数据，确认无误后执行日结'), 1 /* TEXT */)
        ]),
        createBaseVNode("div", _hoisted_9, [
          _cache[7] || (_cache[7] = createBaseVNode("span", null, "当日收费合计", -1 /* CACHED */)),
          createBaseVNode("strong", null, "¥" + toDisplayString(money(dayTotal.value)), 1 /* TEXT */)
        ])
      ], 2 /* CLASS */),
      createBaseVNode("div", _hoisted_10, [
        createBaseVNode("div", _hoisted_11, [
          createBaseVNode("div", _hoisted_12, [
            createVNode(_component_el_icon, null, {
              default: withCtx(() => [
                createVNode(unref(tickets_default))
              ]),
              _: 1 /* STABLE */
            })
          ]),
          createBaseVNode("div", null, [
            _cache[8] || (_cache[8] = createBaseVNode("div", { class: "stat-label" }, "结算笔数", -1 /* CACHED */)),
            createBaseVNode("div", _hoisted_13, toDisplayString(daySettleCount.value), 1 /* TEXT */)
          ])
        ]),
        createBaseVNode("div", _hoisted_14, [
          createBaseVNode("div", _hoisted_15, [
            createVNode(_component_el_icon, null, {
              default: withCtx(() => [
                createVNode(unref(money_default))
              ]),
              _: 1 /* STABLE */
            })
          ]),
          createBaseVNode("div", null, [
            _cache[9] || (_cache[9] = createBaseVNode("div", { class: "stat-label" }, "医疗总费用", -1 /* CACHED */)),
            createBaseVNode("div", _hoisted_16, "¥" + toDisplayString(money(dayTotal.value)), 1 /* TEXT */)
          ])
        ]),
        createBaseVNode("div", _hoisted_17, [
          createBaseVNode("div", _hoisted_18, [
            createVNode(_component_el_icon, null, {
              default: withCtx(() => [
                createVNode(unref(wallet_default))
              ]),
              _: 1 /* STABLE */
            })
          ]),
          createBaseVNode("div", null, [
            _cache[10] || (_cache[10] = createBaseVNode("div", { class: "stat-label" }, "医保支付", -1 /* CACHED */)),
            createBaseVNode("div", _hoisted_19, "¥" + toDisplayString(money(dayInsurance.value)), 1 /* TEXT */)
          ])
        ]),
        createBaseVNode("div", _hoisted_20, [
          createBaseVNode("div", _hoisted_21, [
            createVNode(_component_el_icon, null, {
              default: withCtx(() => [
                createVNode(unref(credit_card_default))
              ]),
              _: 1 /* STABLE */
            })
          ]),
          createBaseVNode("div", null, [
            _cache[11] || (_cache[11] = createBaseVNode("div", { class: "stat-label" }, "个人自付", -1 /* CACHED */)),
            createBaseVNode("div", _hoisted_22, "¥" + toDisplayString(money(daySelf.value)), 1 /* TEXT */)
          ])
        ]),
        createBaseVNode("div", _hoisted_23, [
          createBaseVNode("div", _hoisted_24, [
            createVNode(_component_el_icon, null, {
              default: withCtx(() => [
                createVNode(unref(refresh_left_default))
              ]),
              _: 1 /* STABLE */
            })
          ]),
          createBaseVNode("div", null, [
            _cache[12] || (_cache[12] = createBaseVNode("div", { class: "stat-label" }, "退费金额", -1 /* CACHED */)),
            createBaseVNode("div", _hoisted_25, "¥" + toDisplayString(money(dayRefund.value)), 1 /* TEXT */)
          ])
        ]),
        createBaseVNode("div", _hoisted_26, [
          createBaseVNode("div", _hoisted_27, [
            createVNode(_component_el_icon, null, {
              default: withCtx(() => [
                createVNode(unref(user_default))
              ]),
              _: 1 /* STABLE */
            })
          ]),
          createBaseVNode("div", null, [
            _cache[13] || (_cache[13] = createBaseVNode("div", { class: "stat-label" }, "挂号费", -1 /* CACHED */)),
            createBaseVNode("div", _hoisted_28, "¥" + toDisplayString(money(dayReg.value)), 1 /* TEXT */)
          ])
        ])
      ])
    ]),
    createBaseVNode("section", _hoisted_29, [
      _cache[15] || (_cache[15] = createBaseVNode("div", { class: "panel-title" }, "日结记录", -1 /* CACHED */)),
      withDirectives((openBlock(), createBlock(_component_el_table, {
        data: rows.value,
        stripe: "",
        "empty-text": "该日期暂无日结记录"
      }, {
        default: withCtx(() => [
          createVNode(_component_el_table_column, {
            label: "日结日期",
            width: "130"
          }, {
            default: withCtx(({ row }) => [
              createTextVNode(toDisplayString(row.closeDate), 1 /* TEXT */)
            ]),
            _: 1 /* STABLE */
          }),
          createVNode(_component_el_table_column, {
            label: "收费员",
            width: "110"
          }, {
            default: withCtx(({ row }) => [
              createTextVNode(toDisplayString(row.cashierName || row.cashierId), 1 /* TEXT */)
            ]),
            _: 1 /* STABLE */
          }),
          createVNode(_component_el_table_column, {
            label: "结算笔数",
            width: "100",
            align: "right"
          }, {
            default: withCtx(({ row }) => [
              createTextVNode(toDisplayString(row.settleCount), 1 /* TEXT */)
            ]),
            _: 1 /* STABLE */
          }),
          createVNode(_component_el_table_column, {
            label: "医疗总费用",
            width: "130",
            align: "right"
          }, {
            default: withCtx(({ row }) => [
              createTextVNode("¥" + toDisplayString(money(row.totalAmount)), 1 /* TEXT */)
            ]),
            _: 1 /* STABLE */
          }),
          createVNode(_component_el_table_column, {
            label: "医保支付",
            width: "130",
            align: "right"
          }, {
            default: withCtx(({ row }) => [
              createBaseVNode("span", _hoisted_30, "¥" + toDisplayString(money(row.insuranceAmount)), 1 /* TEXT */)
            ]),
            _: 1 /* STABLE */
          }),
          createVNode(_component_el_table_column, {
            label: "个人自付",
            width: "130",
            align: "right"
          }, {
            default: withCtx(({ row }) => [
              createBaseVNode("span", _hoisted_31, "¥" + toDisplayString(money(row.selfAmount)), 1 /* TEXT */)
            ]),
            _: 1 /* STABLE */
          }),
          createVNode(_component_el_table_column, {
            label: "退费金额",
            width: "120",
            align: "right"
          }, {
            default: withCtx(({ row }) => [
              createTextVNode("¥" + toDisplayString(money(row.refundAmount)), 1 /* TEXT */)
            ]),
            _: 1 /* STABLE */
          }),
          createVNode(_component_el_table_column, {
            label: "挂号费",
            width: "110",
            align: "right"
          }, {
            default: withCtx(({ row }) => [
              createTextVNode("¥" + toDisplayString(money(row.regAmount)), 1 /* TEXT */)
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
                type: "success",
                effect: "plain"
              }, {
                default: withCtx(() => [...(_cache[14] || (_cache[14] = [
                  createTextVNode("已日结", -1 /* CACHED */)
                ]))]),
                _: 1 /* STABLE */
              })
            ]),
            _: 1 /* STABLE */
          }),
          createVNode(_component_el_table_column, {
            label: "日结时间",
            width: "160"
          }, {
            default: withCtx(({ row }) => [
              createTextVNode(toDisplayString(formatTime(row.closedAt)), 1 /* TEXT */)
            ]),
            _: 1 /* STABLE */
          })
        ]),
        _: 1 /* STABLE */
      }, 8 /* PROPS */, ["data"])), [
        [_directive_loading, loading.value]
      ])
    ])
  ]))
}
}

};
const DailyCloseView = /*#__PURE__*/_export_sfc(_sfc_main, [['__scopeId',"data-v-ce4eb933"]]);

export { DailyCloseView as default };
