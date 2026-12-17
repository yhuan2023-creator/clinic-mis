import { p as reactive, L as openBlock, M as createElementBlock, aB as createStaticVNode, P as createBaseVNode, a0 as createVNode, W as withCtx, ar as withKeys, F as Fragment, ad as renderList, ak as resolveComponent, aC as useRouter, aD as useRoute, u as unref, _ as createTextVNode, $ as toDisplayString, k as ref } from './vendor-Cx_Di7v0.js';
import { u as user_default, l as lock_default, a as ElMessage } from './element-BlNxAkiw.js';
import { h as http } from './http-CvOHzN8j.js';
import { _ as _export_sfc, s as setAuth } from './index-DXayXX5M.js';

const _hoisted_1 = { class: "login-wrap" };
const _hoisted_2 = { class: "login-side" };
const _hoisted_3 = { class: "login-card" };
const _hoisted_4 = { class: "quick" };
const _hoisted_5 = ["onClick"];


const _sfc_main = {
  __name: 'LoginView',
  setup(__props) {

const router = useRouter();
const route = useRoute();
const formRef = ref();
const loading = ref(false);
const form = reactive({ username: localStorage.getItem('clinic_last_user') || '', password: '' });

const rules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
};

const accounts = [
  { label: '收费员', username: 'cashier01', password: '123456' },
  { label: '医师', username: 'doctor01', password: '123456' },
  { label: '管理员', username: 'admin', password: 'admin123' }
];

function fill(account) {
  form.username = account.username;
  form.password = account.password;
}

async function submit() {
  if (loading.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    loading.value = true;
    try {
      const data = await http.post('/auth/login', { username: form.username, password: form.password });
      setAuth(data.token, data.user);
      localStorage.setItem('clinic_last_user', form.username);
      ElMessage.success(`欢迎回来，${data.user.realName || data.user.username}`);
      router.replace(route.query.redirect || '/');
    } catch (e) {
      ElMessage.error(e.message || '登录失败');
    } finally {
      loading.value = false;
    }
  });
}

return (_ctx, _cache) => {
  const _component_el_input = resolveComponent("el-input");
  const _component_el_form_item = resolveComponent("el-form-item");
  const _component_el_button = resolveComponent("el-button");
  const _component_el_form = resolveComponent("el-form");

  return (openBlock(), createElementBlock("div", _hoisted_1, [
    _cache[7] || (_cache[7] = createStaticVNode("<section class=\"hero\" data-v-b1784ad2><div class=\"hero-inner\" data-v-b1784ad2><div class=\"hero-brand\" data-v-b1784ad2><div class=\"logo\" data-v-b1784ad2>仁</div><div data-v-b1784ad2><h1 data-v-b1784ad2>仁心门诊</h1><p data-v-b1784ad2>门诊医疗与医保实时结算系统</p></div></div><div class=\"hero-copy\" data-v-b1784ad2><h2 data-v-b1784ad2>一次挂号，一条闭环<br data-v-b1784ad2>让基层门诊更从容</h2><p data-v-b1784ad2>建档、接诊、开方、医保实时结算、发药与检验结果回传，覆盖门诊最小完整业务闭环。</p></div><div class=\"feature-row\" data-v-b1784ad2><div class=\"feature\" data-v-b1784ad2><span data-v-b1784ad2>01</span><strong data-v-b1784ad2>医保实时结算</strong><em data-v-b1784ad2>预结算 · 正式结算 · 结果查询</em></div><div class=\"feature\" data-v-b1784ad2><span data-v-b1784ad2>02</span><strong data-v-b1784ad2>异常可恢复</strong><em data-v-b1784ad2>超时置未知 · 补偿任务重试</em></div><div class=\"feature\" data-v-b1784ad2><span data-v-b1784ad2>03</span><strong data-v-b1784ad2>数据安全</strong><em data-v-b1784ad2>AES-256-GCM · HMAC 盲索引</em></div></div><div class=\"hero-foot\" data-v-b1784ad2>乡镇网络不稳定时，自费流程仍可独立完成收费</div></div></section>", 1)),
    createBaseVNode("section", _hoisted_2, [
      createBaseVNode("div", _hoisted_3, [
        _cache[3] || (_cache[3] = createBaseVNode("div", { class: "card-head" }, [
          createBaseVNode("h2", null, "登录系统"),
          createBaseVNode("p", null, "请使用院内分配的账号进入工作台")
        ], -1 /* CACHED */)),
        createVNode(_component_el_form, {
          ref_key: "formRef",
          ref: formRef,
          model: form,
          rules: rules,
          "label-position": "top",
          onKeyup: withKeys(submit, ["enter"])
        }, {
          default: withCtx(() => [
            createVNode(_component_el_form_item, {
              label: "账号",
              prop: "username"
            }, {
              default: withCtx(() => [
                createVNode(_component_el_input, {
                  modelValue: form.username,
                  "onUpdate:modelValue": _cache[0] || (_cache[0] = $event => ((form.username) = $event)),
                  size: "large",
                  placeholder: "请输入登录账号",
                  "prefix-icon": unref(user_default),
                  clearable: ""
                }, null, 8 /* PROPS */, ["modelValue", "prefix-icon"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_form_item, {
              label: "密码",
              prop: "password"
            }, {
              default: withCtx(() => [
                createVNode(_component_el_input, {
                  modelValue: form.password,
                  "onUpdate:modelValue": _cache[1] || (_cache[1] = $event => ((form.password) = $event)),
                  size: "large",
                  type: "password",
                  "show-password": "",
                  placeholder: "请输入密码",
                  "prefix-icon": unref(lock_default)
                }, null, 8 /* PROPS */, ["modelValue", "prefix-icon"])
              ]),
              _: 1 /* STABLE */
            }),
            createVNode(_component_el_button, {
              type: "primary",
              size: "large",
              class: "login-btn",
              loading: loading.value,
              onClick: submit
            }, {
              default: withCtx(() => [...(_cache[2] || (_cache[2] = [
                createTextVNode("登 录", -1 /* CACHED */)
              ]))]),
              _: 1 /* STABLE */
            }, 8 /* PROPS */, ["loading"])
          ]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["model"]),
        _cache[4] || (_cache[4] = createBaseVNode("div", { class: "divider" }, [
          createBaseVNode("span", null, "演示账号")
        ], -1 /* CACHED */)),
        createBaseVNode("div", _hoisted_4, [
          (openBlock(), createElementBlock(Fragment, null, renderList(accounts, (a) => {
            return createBaseVNode("button", {
              key: a.username,
              type: "button",
              class: "quick-item",
              onClick: $event => (fill(a))
            }, [
              createBaseVNode("strong", null, toDisplayString(a.label), 1 /* TEXT */),
              createBaseVNode("span", null, toDisplayString(a.username) + " / " + toDisplayString(a.password), 1 /* TEXT */)
            ], 8 /* PROPS */, _hoisted_5)
          }), 64 /* STABLE_FRAGMENT */))
        ]),
        _cache[5] || (_cache[5] = createBaseVNode("p", { class: "tip" }, "首次启动自动创建演示账号，正式使用前请在系统管理中修改密码。", -1 /* CACHED */))
      ]),
      _cache[6] || (_cache[6] = createBaseVNode("div", { class: "copyright" }, "仁心门诊部 · 门诊医疗与医保实时结算系统 v1.0", -1 /* CACHED */))
    ])
  ]))
}
}

};
const LoginView = /*#__PURE__*/_export_sfc(_sfc_main, [['__scopeId',"data-v-b1784ad2"]]);

export { LoginView as default };
