const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/LoginView-28frXAw-.js","assets/vendor-Cx_Di7v0.js","assets/element-BlNxAkiw.js","assets/http-CvOHzN8j.js","assets/LoginView-DDCrS1nM.css","assets/MainLayout-oKTj2uHz.js","assets/MainLayout-BilMftp0.css","assets/DashboardView-CNRJGPGZ.js","assets/DashboardView-DyKH6IqU.css","assets/PatientRegistrationView-Dzgff1th.js","assets/PatientRegistrationView-CLG2kjVu.css","assets/TriageView-3S3f23nv.js","assets/TriageView-C1jEa8I3.css","assets/DoctorView-BLMs_2Aj.js","assets/DoctorView-Brb7M5P3.css","assets/AppointmentView-Be0fnp9e.js","assets/AppointmentView-DMT3Xs7S.css","assets/CashierView-CINJHNmY.js","assets/CashierView-BmZZkbPC.css","assets/RefundView-CnUBn9Oa.js","assets/RefundView-BYyJHf7n.css","assets/PharmacyView-Bbp86YH7.js","assets/PharmacyView-DnxiMPkj.css","assets/LabView-CRkZM1Df.js","assets/LabView-CGW3-REo.css","assets/ReportView-6LSzHeCd.js","assets/ReportView-jlFuTBq-.css","assets/DailyCloseView-7M0hwFSF.js","assets/DailyCloseView-7RV_ES0o.css","assets/AdminView-DkznUGuh.js","assets/AdminView-D5H1JVOm.css"])))=>i.map(i=>d[i]);
import { L as openBlock, O as createBlock, ak as resolveComponent, p as reactive, az as createRouter, aA as createWebHashHistory, ax as createApp } from './vendor-Cx_Di7v0.js';
import { E as ElementPlusIconsVue, e as element_plus_default } from './element-BlNxAkiw.js';

true              &&(function polyfill() {
  const relList = document.createElement("link").relList;
  if (relList && relList.supports && relList.supports("modulepreload")) {
    return;
  }
  for (const link of document.querySelectorAll('link[rel="modulepreload"]')) {
    processPreload(link);
  }
  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type !== "childList") {
        continue;
      }
      for (const node of mutation.addedNodes) {
        if (node.tagName === "LINK" && node.rel === "modulepreload")
          processPreload(node);
      }
    }
  }).observe(document, { childList: true, subtree: true });
  function getFetchOpts(link) {
    const fetchOpts = {};
    if (link.integrity) fetchOpts.integrity = link.integrity;
    if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
    if (link.crossOrigin === "use-credentials")
      fetchOpts.credentials = "include";
    else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
    else fetchOpts.credentials = "same-origin";
    return fetchOpts;
  }
  function processPreload(link) {
    if (link.ep)
      return;
    link.ep = true;
    const fetchOpts = getFetchOpts(link);
    fetch(link.href, fetchOpts);
  }
}());

//#region ../../packages/locale/lang/zh-cn.ts
var zh_cn_default = {
	name: "zh-cn",
	el: {
		breadcrumb: { label: "面包屑" },
		colorpicker: {
			confirm: "确定",
			clear: "清空",
			defaultLabel: "颜色选择器",
			description: "当前颜色 {color}，按 Enter 键选择新颜色",
			alphaLabel: "选择透明度的值",
			alphaDescription: "透明度 {alpha}, 当前颜色 {color}",
			hueLabel: "选择色相值",
			hueDescription: "色相 {hue}, 当前颜色 {color}",
			svLabel: "选择饱和度与明度的值",
			svDescription: "饱和度 {saturation}, 明度 {brightness}, 当前颜色 {color}",
			predefineDescription: "选择 {value} 作为颜色"
		},
		datepicker: {
			now: "此刻",
			today: "今天",
			cancel: "取消",
			clear: "清空",
			confirm: "确定",
			dateTablePrompt: "使用方向键与 Enter 键可选择日期",
			monthTablePrompt: "使用方向键与 Enter 键可选择月份",
			quarterTablePrompt: "使用方向键与 Enter 键可选择季度",
			yearTablePrompt: "使用方向键与 Enter 键可选择年份",
			selectedDate: "已选日期",
			selectDate: "选择日期",
			selectTime: "选择时间",
			startDate: "开始日期",
			startTime: "开始时间",
			endDate: "结束日期",
			endTime: "结束时间",
			prevYear: "前一年",
			nextYear: "后一年",
			prevMonth: "上个月",
			nextMonth: "下个月",
			year: "年",
			month1: "1 月",
			month2: "2 月",
			month3: "3 月",
			month4: "4 月",
			month5: "5 月",
			month6: "6 月",
			month7: "7 月",
			month8: "8 月",
			month9: "9 月",
			month10: "10 月",
			month11: "11 月",
			month12: "12 月",
			weeks: {
				sun: "日",
				mon: "一",
				tue: "二",
				wed: "三",
				thu: "四",
				fri: "五",
				sat: "六"
			},
			weeksFull: {
				sun: "星期日",
				mon: "星期一",
				tue: "星期二",
				wed: "星期三",
				thu: "星期四",
				fri: "星期五",
				sat: "星期六"
			},
			months: {
				jan: "一月",
				feb: "二月",
				mar: "三月",
				apr: "四月",
				may: "五月",
				jun: "六月",
				jul: "七月",
				aug: "八月",
				sep: "九月",
				oct: "十月",
				nov: "十一月",
				dec: "十二月"
			}
		},
		input: { characters: "{count} / {max} 个字符" },
		inputNumber: {
			decrease: "减少数值",
			increase: "增加数值"
		},
		select: {
			loading: "加载中",
			noMatch: "无匹配数据",
			noData: "无数据",
			placeholder: "请选择"
		},
		mention: { loading: "加载中" },
		dropdown: { toggleDropdown: "切换下拉选项" },
		cascader: {
			noMatch: "无匹配数据",
			loading: "加载中",
			placeholder: "请选择",
			noData: "暂无数据"
		},
		pagination: {
			goto: "前往",
			pagesize: "条/页",
			total: "共 {total} 条",
			pageClassifier: "页",
			page: "页",
			prev: "上一页",
			next: "下一页",
			currentPage: "第 {pager} 页",
			prevPages: "向前 {pager} 页",
			nextPages: "向后 {pager} 页",
			deprecationWarning: "你使用了一些已被废弃的用法，请参考 el-pagination 的官方文档"
		},
		dialog: { close: "关闭此对话框" },
		drawer: { close: "关闭此对话框" },
		messagebox: {
			title: "提示",
			confirm: "确定",
			cancel: "取消",
			error: "输入的数据不合法!",
			close: "关闭此对话框"
		},
		upload: {
			deleteTip: "按 Delete 键可删除",
			delete: "删除",
			preview: "查看图片",
			continue: "继续上传"
		},
		slider: {
			defaultLabel: "滑块介于 {min} 至 {max}",
			defaultRangeStartLabel: "选择起始值",
			defaultRangeEndLabel: "选择结束值"
		},
		table: {
			emptyText: "暂无数据",
			confirmFilter: "筛选",
			resetFilter: "重置",
			clearFilter: "全部",
			sumText: "合计",
			selectAllLabel: "选择所有行",
			selectRowLabel: "选择当前行",
			expandRowLabel: "展开当前行",
			collapseRowLabel: "收起当前行",
			sortLabel: "按 {column} 排序",
			filterLabel: "按 {column} 过滤"
		},
		tag: { close: "关闭此标签" },
		tour: {
			next: "下一步",
			previous: "上一步",
			finish: "结束导览",
			close: "关闭此对话框"
		},
		tree: { emptyText: "暂无数据" },
		transfer: {
			noMatch: "无匹配数据",
			noData: "无数据",
			titles: ["列表 1", "列表 2"],
			filterPlaceholder: "请输入搜索内容",
			noCheckedFormat: "共 {total} 项",
			hasCheckedFormat: "已选 {checked}/{total} 项"
		},
		image: { error: "加载失败" },
		pageHeader: { title: "返回" },
		popconfirm: {
			confirmButtonText: "确定",
			cancelButtonText: "取消"
		},
		carousel: {
			leftArrow: "上一张幻灯片",
			rightArrow: "下一张幻灯片",
			indicator: "幻灯片切换至索引 {index}"
		},
		inputOTP: {
			groupLabel: "一次性密码输入框",
			defaultLabel: "请输入第 {index} 位 OTP 字符"
		}
	}
};

const _export_sfc = (sfc, props) => {
  const target = sfc.__vccOpts || sfc;
  for (const [key, val] of props) {
    target[key] = val;
  }
  return target;
};

const _sfc_main = {  };

function _sfc_render(_ctx, _cache) {
  const _component_router_view = resolveComponent("router-view");

  return (openBlock(), createBlock(_component_router_view))
}
const App = /*#__PURE__*/_export_sfc(_sfc_main, [['render',_sfc_render]]);

const scriptRel = 'modulepreload';const assetsURL = function(dep) { return "/"+dep };const seen = {};const __vitePreload = function preload(baseModule, deps, importerUrl) {
  let promise = Promise.resolve();
  if (true               && deps && deps.length > 0) {
    let allSettled2 = function(promises) {
      return Promise.all(
        promises.map(
          (p) => Promise.resolve(p).then(
            (value) => ({ status: "fulfilled", value }),
            (reason) => ({ status: "rejected", reason })
          )
        )
      );
    };
    document.getElementsByTagName("link");
    const cspNonceMeta = document.querySelector(
      "meta[property=csp-nonce]"
    );
    const cspNonce = cspNonceMeta?.nonce || cspNonceMeta?.getAttribute("nonce");
    promise = allSettled2(
      deps.map((dep) => {
        dep = assetsURL(dep);
        if (dep in seen) return;
        seen[dep] = true;
        const isCss = dep.endsWith(".css");
        const cssSelector = isCss ? '[rel="stylesheet"]' : "";
        if (document.querySelector(`link[href="${dep}"]${cssSelector}`)) {
          return;
        }
        const link = document.createElement("link");
        link.rel = isCss ? "stylesheet" : scriptRel;
        if (!isCss) {
          link.as = "script";
        }
        link.crossOrigin = "";
        link.href = dep;
        if (cspNonce) {
          link.setAttribute("nonce", cspNonce);
        }
        document.head.appendChild(link);
        if (isCss) {
          return new Promise((res, rej) => {
            link.addEventListener("load", res);
            link.addEventListener(
              "error",
              () => rej(new Error(`Unable to preload CSS for ${dep}`))
            );
          });
        }
      })
    );
  }
  function handlePreloadError(err) {
    const e = new Event("vite:preloadError", {
      cancelable: true
    });
    e.payload = err;
    window.dispatchEvent(e);
    if (!e.defaultPrevented) {
      throw err;
    }
  }
  return promise.then((res) => {
    for (const item of res || []) {
      if (item.status !== "rejected") continue;
      handlePreloadError(item.reason);
    }
    return baseModule().catch(handlePreloadError);
  });
};

const KEY = 'clinic_auth';

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { token: '', user: null }
    const parsed = JSON.parse(raw);
    return { token: parsed.token || '', user: parsed.user || null }
  } catch {
    return { token: '', user: null }
  }
}

const saved = load();
const auth = reactive({
  token: saved.token,
  user: saved.user
});

function setAuth(token, user) {
  auth.token = token;
  auth.user = user;
  localStorage.setItem(KEY, JSON.stringify({ token, user }));
}

function clearAuth() {
  auth.token = '';
  auth.user = null;
  localStorage.removeItem(KEY);
}

function can(permission) {
  if (!permission) return true
  return !!auth.user?.permissions?.includes(permission)
}

const routes = [
  {
    path: '/login',
    component: () => __vitePreload(() => import('./LoginView-28frXAw-.js'),true              ?__vite__mapDeps([0,1,2,3,4]):void 0),
    meta: { public: true, title: '登录' }
  },
  {
    path: '/',
    component: () => __vitePreload(() => import('./MainLayout-oKTj2uHz.js'),true              ?__vite__mapDeps([5,1,2,6]):void 0),
    redirect: '/dashboard',
    children: [
      { path: 'dashboard', component: () => __vitePreload(() => import('./DashboardView-CNRJGPGZ.js'),true              ?__vite__mapDeps([7,3,1,2,8]):void 0), meta: { title: '工作台' } },
      { path: 'patients', component: () => __vitePreload(() => import('./PatientRegistrationView-Dzgff1th.js'),true              ?__vite__mapDeps([9,1,2,3,10]):void 0), meta: { title: '建档挂号', permission: 'patient:view' } },
      { path: 'triage', component: () => __vitePreload(() => import('./TriageView-3S3f23nv.js'),true              ?__vite__mapDeps([11,2,1,3,12]):void 0), meta: { title: '分诊处置', permission: 'triage:operate' } },
      { path: 'doctor', component: () => __vitePreload(() => import('./DoctorView-BLMs_2Aj.js'),true              ?__vite__mapDeps([13,2,1,3,14]):void 0), meta: { title: '医生工作站', permission: 'doctor:view' } },
      { path: 'appointments', component: () => __vitePreload(() => import('./AppointmentView-Be0fnp9e.js'),true              ?__vite__mapDeps([15,1,2,3,16]):void 0), meta: { title: '预约管理', permission: 'appointment:view' } },
      { path: 'cashier', component: () => __vitePreload(() => import('./CashierView-CINJHNmY.js'),true              ?__vite__mapDeps([17,1,2,3,18]):void 0), meta: { title: '收费结算', permission: 'settlement:view' } },
      { path: 'refunds', component: () => __vitePreload(() => import('./RefundView-CnUBn9Oa.js'),true              ?__vite__mapDeps([19,1,2,3,20]):void 0), meta: { title: '退费冲正', permission: 'settlement:refund' } },
      { path: 'pharmacy', component: () => __vitePreload(() => import('./PharmacyView-Bbp86YH7.js'),true              ?__vite__mapDeps([21,1,2,3,22]):void 0), meta: { title: '药房发药', permission: 'pharmacy:view' } },
      { path: 'lab', component: () => __vitePreload(() => import('./LabView-CRkZM1Df.js'),true              ?__vite__mapDeps([23,1,2,3,24]):void 0), meta: { title: '检验管理', permission: 'lab:view' } },
      { path: 'report', component: () => __vitePreload(() => import('./ReportView-6LSzHeCd.js'),true              ?__vite__mapDeps([25,2,1,3,26]):void 0), meta: { title: '统计报表', permission: 'report:view' } },
      { path: 'daily-close', component: () => __vitePreload(() => import('./DailyCloseView-7M0hwFSF.js'),true              ?__vite__mapDeps([27,2,1,3,28]):void 0), meta: { title: '日结管理', permission: 'report:close' } },
      { path: 'admin', component: () => __vitePreload(() => import('./AdminView-DkznUGuh.js'),true              ?__vite__mapDeps([29,1,2,3,30]):void 0), meta: { title: '系统管理', permission: 'admin:user' } }
    ]
  },
  { path: '/:pathMatch(.*)*', redirect: '/dashboard' }
];

const router = createRouter({
  history: createWebHashHistory(),
  routes
});

router.beforeEach((to) => {
  document.title = `${to.meta.title ? to.meta.title + ' · ' : ''}仁心门诊`;
  if (to.meta.public) {
    if (to.path === '/login' && auth.token) return '/'
    return true
  }
  if (!auth.token) return { path: '/login', query: { redirect: to.fullPath } }
  if (to.meta.permission && !can(to.meta.permission)) return '/dashboard'
  return true
});

const app = createApp(App);
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}
app.use(element_plus_default, { locale: zh_cn_default });
app.use(router);
app.mount('#app');

export { _export_sfc as _, auth as a, can as b, clearAuth as c, router as r, setAuth as s };
