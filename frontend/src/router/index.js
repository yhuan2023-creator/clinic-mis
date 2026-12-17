import { createRouter, createWebHashHistory } from 'vue-router'
import { auth, can } from '../auth'

const routes = [
  {
    path: '/login',
    component: () => import('../views/LoginView.vue'),
    meta: { public: true, title: '登录' }
  },
  {
    path: '/',
    component: () => import('../layouts/MainLayout.vue'),
    redirect: '/dashboard',
    children: [
      { path: 'dashboard', component: () => import('../views/DashboardView.vue'), meta: { title: '工作台' } },
      { path: 'patients', component: () => import('../views/PatientRegistrationView.vue'), meta: { title: '建档挂号', permission: 'patient:view' } },
      { path: 'triage', component: () => import('../views/TriageView.vue'), meta: { title: '分诊处置', permission: 'triage:operate' } },
      { path: 'doctor', component: () => import('../views/DoctorView.vue'), meta: { title: '医生工作站', permission: 'doctor:view' } },
      { path: 'appointments', component: () => import('../views/AppointmentView.vue'), meta: { title: '预约管理', permission: 'appointment:view' } },
      { path: 'cashier', component: () => import('../views/CashierView.vue'), meta: { title: '收费结算', permission: 'settlement:view' } },
      { path: 'refunds', component: () => import('../views/RefundView.vue'), meta: { title: '退费冲正', permission: 'settlement:refund' } },
      { path: 'pharmacy', component: () => import('../views/PharmacyView.vue'), meta: { title: '药房发药', permission: 'pharmacy:view' } },
      { path: 'lab', component: () => import('../views/LabView.vue'), meta: { title: '检验管理', permission: 'lab:view' } },
      { path: 'report', component: () => import('../views/ReportView.vue'), meta: { title: '统计报表', permission: 'report:view' } },
      { path: 'daily-close', component: () => import('../views/DailyCloseView.vue'), meta: { title: '日结管理', permission: 'report:close' } },
      { path: 'admin', component: () => import('../views/AdminView.vue'), meta: { title: '系统管理', permission: 'admin:user' } }
    ]
  },
  { path: '/:pathMatch(.*)*', redirect: '/dashboard' }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

router.beforeEach((to) => {
  document.title = `${to.meta.title ? to.meta.title + ' · ' : ''}仁心门诊`
  if (to.meta.public) {
    if (to.path === '/login' && auth.token) return '/'
    return true
  }
  if (!auth.token) return { path: '/login', query: { redirect: to.fullPath } }
  if (to.meta.permission && !can(to.meta.permission)) return '/dashboard'
  return true
})

export default router
