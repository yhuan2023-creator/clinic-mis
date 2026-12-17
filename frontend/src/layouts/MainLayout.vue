<template>
  <div class="shell">
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-mark">仁</div>
        <div class="brand-text">
          <strong>仁心门诊</strong>
          <span>医保实时结算系统</span>
        </div>
      </div>

      <div class="nav-scroll">
        <div class="nav-group-label">门诊业务</div>
        <router-link v-for="item in primaryMenus" :key="item.path" :to="item.path" class="nav-item" active-class="active">
          <el-icon><component :is="item.icon" /></el-icon>
          <span>{{ item.title }}</span>
          <em v-if="item.badge" class="nav-badge">{{ item.badge }}</em>
        </router-link>

        <div class="nav-group-label">运营与系统</div>
        <router-link v-for="item in secondaryMenus" :key="item.path" :to="item.path" class="nav-item" active-class="active">
          <el-icon><component :is="item.icon" /></el-icon>
          <span>{{ item.title }}</span>
        </router-link>
      </div>

      <div class="side-foot">
        <div class="org">仁心门诊部</div>
        <div class="org-sub">基层门诊 · 医保定点</div>
      </div>
    </aside>

    <div class="main">
      <header class="topbar">
        <div class="topbar-left">
          <div class="crumb">门诊业务 / {{ route.meta.title || '工作台' }}</div>
          <div class="topbar-date">{{ today }}</div>
        </div>
        <div class="topbar-right">
          <el-tag v-if="auth.user?.dataScope" size="small" effect="plain" class="scope-tag">
            数据范围：{{ scopeText }}
          </el-tag>
          <el-dropdown trigger="click" @command="onCommand">
            <div class="user-chip">
              <div class="avatar">{{ (auth.user?.realName || 'U').slice(0, 1) }}</div>
              <div class="user-meta">
                <strong>{{ auth.user?.realName || auth.user?.username }}</strong>
                <span>{{ roleText }}</span>
              </div>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item disabled>{{ auth.user?.deptName || '未分配科室' }}</el-dropdown-item>
                <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>

      <main class="content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { auth, can, clearAuth } from '@/auth'

const route = useRoute()
const router = useRouter()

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
]

const visibleMenus = computed(() => menus.filter((m) => can(m.permission)))
const primaryMenus = computed(() => visibleMenus.value.filter((m) => !['/report', '/daily-close', '/admin'].includes(m.path)))
const secondaryMenus = computed(() => visibleMenus.value.filter((m) => ['/report', '/daily-close', '/admin'].includes(m.path)))

const today = new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })

const roleNames = {
  ADMIN: '系统管理员', CASHIER: '收费员', DOCTOR: '医师', PHARMACIST: '药师',
  LAB_TECH: '检验技师', NURSE: '护士', FINANCE: '财务'
}
const roleText = computed(() => (auth.user?.roles || []).map((r) => roleNames[r] || r).join(' / ') || '用户')
const scopeText = computed(() => ({ ALL: '全院', DEPT: '本科室', SELF: '本人' }[auth.user?.dataScope] || auth.user?.dataScope))

async function onCommand(command) {
  if (command !== 'logout') return
  await ElMessageBox.confirm('确定退出当前账号吗？', '退出登录', { type: 'warning' })
  clearAuth()
  router.push('/login')
}
</script>

<style scoped>
.shell { display: flex; height: 100vh; overflow: hidden; }

.sidebar {
  width: 236px;
  flex: 0 0 236px;
  background: linear-gradient(180deg, #0c2942 0%, #0f3552 55%, #103f5b 100%);
  color: #dbe9f5;
  display: flex;
  flex-direction: column;
  position: relative;
}
.sidebar::after {
  content: "";
  position: absolute;
  left: 0; right: 0; bottom: 0; height: 220px;
  background: radial-gradient(circle at 20% 100%, rgba(22, 156, 147, .22), transparent 60%);
  pointer-events: none;
}
.brand { display: flex; align-items: center; gap: 12px; padding: 22px 20px 18px; }
.brand-mark {
  width: 42px; height: 42px; border-radius: 12px;
  background: linear-gradient(135deg, #2aa79b, #2f7de1);
  color: #fff; font-size: 22px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 8px 20px rgba(22, 156, 147, .35);
}
.brand-text { display: flex; flex-direction: column; line-height: 1.35; }
.brand-text strong { font-size: 17px; letter-spacing: 2px; color: #fff; }
.brand-text span { font-size: 10px; color: #8fb3cb; letter-spacing: .5px; }

.nav-scroll { flex: 1; overflow-y: auto; padding: 4px 12px 16px; }
.nav-scroll::-webkit-scrollbar { width: 0; }
.nav-group-label { font-size: 10px; color: #6f95ad; letter-spacing: 2px; padding: 16px 12px 8px; }
.nav-item {
  display: flex; align-items: center; gap: 11px;
  padding: 11px 13px; margin: 3px 0; border-radius: 9px;
  color: #b9d1e2; font-size: 13.5px; transition: all .18s;
}
.nav-item .el-icon { font-size: 17px; }
.nav-item:hover { background: rgba(255, 255, 255, .07); color: #fff; }
.nav-item.active { background: linear-gradient(90deg, rgba(42, 167, 155, .95), rgba(47, 125, 225, .55)); color: #fff; box-shadow: 0 6px 16px rgba(0, 0, 0, .18); }
.nav-badge { margin-left: auto; font-style: normal; font-size: 11px; background: #d9534f; color: #fff; border-radius: 9px; padding: 0 6px; }

.side-foot { padding: 16px 20px 18px; border-top: 1px solid rgba(255, 255, 255, .08); position: relative; z-index: 1; }
.org { font-size: 13px; color: #eaf4fb; font-weight: 600; }
.org-sub { font-size: 10px; color: #7fa3ba; margin-top: 3px; }

.main { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.topbar {
  height: 64px; flex: 0 0 64px; background: #fff; border-bottom: 1px solid var(--line);
  display: flex; align-items: center; justify-content: space-between; padding: 0 24px;
}
.topbar-left { display: flex; flex-direction: column; gap: 2px; }
.crumb { font-size: 14px; font-weight: 700; }
.topbar-date { font-size: 11px; color: var(--muted); }
.topbar-right { display: flex; align-items: center; gap: 16px; }
.scope-tag { border-color: #cfe0ee; color: #4b6a82; background: #f3f8fc; }
.user-chip { display: flex; align-items: center; gap: 10px; cursor: pointer; padding: 5px 8px; border-radius: 10px; }
.user-chip:hover { background: #f4f8fb; }
.avatar {
  width: 34px; height: 34px; border-radius: 50%; background: linear-gradient(135deg, #2f7de1, #169c93);
  color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700;
}
.user-meta { display: flex; flex-direction: column; line-height: 1.3; }
.user-meta strong { font-size: 13px; }
.user-meta span { font-size: 10.5px; color: var(--muted); }

.content { flex: 1; overflow-y: auto; padding: 22px 24px 32px; }
.fade-enter-active, .fade-leave-active { transition: opacity .15s ease, transform .15s ease; }
.fade-enter-from { opacity: 0; transform: translateY(6px); }
.fade-leave-to { opacity: 0; }

@media (max-width: 860px) {
  .sidebar { width: 74px; flex-basis: 74px; }
  .brand-text, .nav-item span, .side-foot, .nav-group-label { display: none; }
  .brand { justify-content: center; padding: 18px 0; }
  .nav-item { justify-content: center; }
  .content { padding: 16px; }
}
</style>
