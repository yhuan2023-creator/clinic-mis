import { L as openBlock, M as createElementBlock, P as createBaseVNode, F as Fragment, ad as renderList, $ as toDisplayString, u as unref, O as createBlock, W as withCtx, Z as createCommentVNode, a0 as createVNode, c as computed, aD as useRoute, ak as resolveComponent, aC as useRouter, Y as resolveDynamicComponent, _ as createTextVNode, a2 as Transition } from './vendor-Cx_Di7v0.js';
import { b as ElMessageBox } from './element-BlNxAkiw.js';
import { _ as _export_sfc, a as auth, c as clearAuth, b as can } from './index-DXayXX5M.js';

const _hoisted_1 = { class: "shell" };
const _hoisted_2 = { class: "sidebar" };
const _hoisted_3 = { class: "nav-scroll" };
const _hoisted_4 = {
  key: 0,
  class: "nav-badge"
};
const _hoisted_5 = { class: "main" };
const _hoisted_6 = { class: "topbar" };
const _hoisted_7 = { class: "topbar-left" };
const _hoisted_8 = { class: "crumb" };
const _hoisted_9 = { class: "topbar-date" };
const _hoisted_10 = { class: "topbar-right" };
const _hoisted_11 = { class: "user-chip" };
const _hoisted_12 = { class: "avatar" };
const _hoisted_13 = { class: "user-meta" };
const _hoisted_14 = { class: "content" };


const _sfc_main = {
  __name: 'MainLayout',
  setup(__props) {

const route = useRoute();
const router = useRouter();

const menus = [
  { path: '/dashboard', title: '工作台', icon: 'Odometer' },
  { path: '/patients', title: '建档挂号', icon: 'UserFilled', permission: 'patient:view' },
  { path: '/triage', title: '分诊处置', icon: 'FirstAidKit', permission: 'triage:operate' },
  { path: '/doctor', title: '医生工作站', icon: 'Notebook', permission: 'doctor:view' },
  { path: '/appointments', title: '预约管理', icon: 'Tickets', permission: 'appointment:view' },
  { path: '/cashier', title: '收费结算', icon: 'Money', permission: 'settlement:view' },
  { path: '/refunds', title: '退费冲正', icon: 'RefreshLeft', permission: 'settlement:refund' },
  { path: '/pharmacy', title: '药房发药', icon: 'Box', permission: 'pharmacy:view' },
  { path: '/lab', title: '检验管理', icon: 'DataLine', permission: 'lab:view' },
  { path: '/report', title: '统计报表', icon: 'DataAnalysis', permission: 'report:view' },
  { path: '/daily-close', title: '日结管理', icon: 'Calendar', permission: 'report:close' },
  { path: '/admin', title: '系统管理', icon: 'Setting', permission: 'admin:user' }
];

const visibleMenus = computed(() => menus.filter((m) => can(m.permission)));
const primaryMenus = computed(() => visibleMenus.value.filter((m) => !['/report', '/daily-close', '/admin'].includes(m.path)));
const secondaryMenus = computed(() => visibleMenus.value.filter((m) => ['/report', '/daily-close', '/admin'].includes(m.path)));

const today = new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });

const roleNames = {
  ADMIN: '系统管理员', CASHIER: '收费员', DOCTOR: '医师', PHARMACIST: '药师',
  LAB_TECH: '检验技师', NURSE: '护士', FINANCE: '财务'
};
const roleText = computed(() => (auth.user?.roles || []).map((r) => roleNames[r] || r).join(' / ') || '用户');
const scopeText = computed(() => ({ ALL: '全院', DEPT: '本科室', SELF: '本人' }[auth.user?.dataScope] || auth.user?.dataScope));

async function onCommand(command) {
  if (command !== 'logout') return
  await ElMessageBox.confirm('确定退出当前账号吗？', '退出登录', { type: 'warning' });
  clearAuth();
  router.push('/login');
}

return (_ctx, _cache) => {
  const _component_el_icon = resolveComponent("el-icon");
  const _component_router_link = resolveComponent("router-link");
  const _component_el_tag = resolveComponent("el-tag");
  const _component_ArrowDown = resolveComponent("ArrowDown");
  const _component_el_dropdown_item = resolveComponent("el-dropdown-item");
  const _component_el_dropdown_menu = resolveComponent("el-dropdown-menu");
  const _component_el_dropdown = resolveComponent("el-dropdown");
  const _component_router_view = resolveComponent("router-view");

  return (openBlock(), createElementBlock("div", _hoisted_1, [
    createBaseVNode("aside", _hoisted_2, [
      _cache[2] || (_cache[2] = createBaseVNode("div", { class: "brand" }, [
        createBaseVNode("div", { class: "brand-mark" }, "仁"),
        createBaseVNode("div", { class: "brand-text" }, [
          createBaseVNode("strong", null, "仁心门诊"),
          createBaseVNode("span", null, "医保实时结算系统")
        ])
      ], -1 /* CACHED */)),
      createBaseVNode("div", _hoisted_3, [
        _cache[0] || (_cache[0] = createBaseVNode("div", { class: "nav-group-label" }, "门诊业务", -1 /* CACHED */)),
        (openBlock(true), createElementBlock(Fragment, null, renderList(primaryMenus.value, (item) => {
          return (openBlock(), createBlock(_component_router_link, {
            key: item.path,
            to: item.path,
            class: "nav-item",
            "active-class": "active"
          }, {
            default: withCtx(() => [
              createVNode(_component_el_icon, null, {
                default: withCtx(() => [
                  (openBlock(), createBlock(resolveDynamicComponent(item.icon)))
                ]),
                _: 2 /* DYNAMIC */
              }, 1024 /* DYNAMIC_SLOTS */),
              createBaseVNode("span", null, toDisplayString(item.title), 1 /* TEXT */),
              (item.badge)
                ? (openBlock(), createElementBlock("em", _hoisted_4, toDisplayString(item.badge), 1 /* TEXT */))
                : createCommentVNode("v-if", true)
            ]),
            _: 2 /* DYNAMIC */
          }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["to"]))
        }), 128 /* KEYED_FRAGMENT */)),
        _cache[1] || (_cache[1] = createBaseVNode("div", { class: "nav-group-label" }, "运营与系统", -1 /* CACHED */)),
        (openBlock(true), createElementBlock(Fragment, null, renderList(secondaryMenus.value, (item) => {
          return (openBlock(), createBlock(_component_router_link, {
            key: item.path,
            to: item.path,
            class: "nav-item",
            "active-class": "active"
          }, {
            default: withCtx(() => [
              createVNode(_component_el_icon, null, {
                default: withCtx(() => [
                  (openBlock(), createBlock(resolveDynamicComponent(item.icon)))
                ]),
                _: 2 /* DYNAMIC */
              }, 1024 /* DYNAMIC_SLOTS */),
              createBaseVNode("span", null, toDisplayString(item.title), 1 /* TEXT */)
            ]),
            _: 2 /* DYNAMIC */
          }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["to"]))
        }), 128 /* KEYED_FRAGMENT */))
      ]),
      _cache[3] || (_cache[3] = createBaseVNode("div", { class: "side-foot" }, [
        createBaseVNode("div", { class: "org" }, "仁心门诊部"),
        createBaseVNode("div", { class: "org-sub" }, "基层门诊 · 医保定点")
      ], -1 /* CACHED */))
    ]),
    createBaseVNode("div", _hoisted_5, [
      createBaseVNode("header", _hoisted_6, [
        createBaseVNode("div", _hoisted_7, [
          createBaseVNode("div", _hoisted_8, "门诊业务 / " + toDisplayString(unref(route).meta.title || '工作台'), 1 /* TEXT */),
          createBaseVNode("div", _hoisted_9, toDisplayString(unref(today)), 1 /* TEXT */)
        ]),
        createBaseVNode("div", _hoisted_10, [
          (unref(auth).user?.dataScope)
            ? (openBlock(), createBlock(_component_el_tag, {
                key: 0,
                size: "small",
                effect: "plain",
                class: "scope-tag"
              }, {
                default: withCtx(() => [
                  createTextVNode(" 数据范围：" + toDisplayString(scopeText.value), 1 /* TEXT */)
                ]),
                _: 1 /* STABLE */
              }))
            : createCommentVNode("v-if", true),
          createVNode(_component_el_dropdown, {
            trigger: "click",
            onCommand: onCommand
          }, {
            dropdown: withCtx(() => [
              createVNode(_component_el_dropdown_menu, null, {
                default: withCtx(() => [
                  createVNode(_component_el_dropdown_item, { disabled: "" }, {
                    default: withCtx(() => [
                      createTextVNode(toDisplayString(unref(auth).user?.deptName || '未分配科室'), 1 /* TEXT */)
                    ]),
                    _: 1 /* STABLE */
                  }),
                  createVNode(_component_el_dropdown_item, {
                    divided: "",
                    command: "logout"
                  }, {
                    default: withCtx(() => [...(_cache[4] || (_cache[4] = [
                      createTextVNode("退出登录", -1 /* CACHED */)
                    ]))]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              })
            ]),
            default: withCtx(() => [
              createBaseVNode("div", _hoisted_11, [
                createBaseVNode("div", _hoisted_12, toDisplayString((unref(auth).user?.realName || 'U').slice(0, 1)), 1 /* TEXT */),
                createBaseVNode("div", _hoisted_13, [
                  createBaseVNode("strong", null, toDisplayString(unref(auth).user?.realName || unref(auth).user?.username), 1 /* TEXT */),
                  createBaseVNode("span", null, toDisplayString(roleText.value), 1 /* TEXT */)
                ]),
                createVNode(_component_el_icon, null, {
                  default: withCtx(() => [
                    createVNode(_component_ArrowDown)
                  ]),
                  _: 1 /* STABLE */
                })
              ])
            ]),
            _: 1 /* STABLE */
          })
        ])
      ]),
      createBaseVNode("main", _hoisted_14, [
        createVNode(_component_router_view, null, {
          default: withCtx(({ Component }) => [
            createVNode(Transition, {
              name: "fade",
              mode: "out-in"
            }, {
              default: withCtx(() => [
                (openBlock(), createBlock(resolveDynamicComponent(Component)))
              ]),
              _: 2 /* DYNAMIC */
            }, 1024 /* DYNAMIC_SLOTS */)
          ]),
          _: 1 /* STABLE */
        })
      ])
    ])
  ]))
}
}

};
const MainLayout = /*#__PURE__*/_export_sfc(_sfc_main, [['__scopeId',"data-v-8cafcd96"]]);

export { MainLayout as default };
