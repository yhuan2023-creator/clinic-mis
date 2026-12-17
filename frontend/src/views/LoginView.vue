<template>
  <div class="login-wrap">
    <section class="hero">
      <div class="hero-inner">
        <div class="hero-brand">
          <div class="logo">仁</div>
          <div>
            <h1>仁心门诊</h1>
            <p>门诊医疗与医保实时结算系统</p>
          </div>
        </div>

        <div class="hero-copy">
          <h2>一次挂号，一条闭环<br />让基层门诊更从容</h2>
          <p>建档、接诊、开方、医保实时结算、发药与检验结果回传，覆盖门诊最小完整业务闭环。</p>
        </div>

        <div class="feature-row">
          <div class="feature"><span>01</span><strong>医保实时结算</strong><em>预结算 · 正式结算 · 结果查询</em></div>
          <div class="feature"><span>02</span><strong>异常可恢复</strong><em>超时置未知 · 补偿任务重试</em></div>
          <div class="feature"><span>03</span><strong>数据安全</strong><em>AES-256-GCM · HMAC 盲索引</em></div>
        </div>

        <div class="hero-foot">乡镇网络不稳定时，自费流程仍可独立完成收费</div>
      </div>
    </section>

    <section class="login-side">
      <div class="login-card">
        <div class="card-head">
          <h2>登录系统</h2>
          <p>请使用院内分配的账号进入工作台</p>
        </div>

        <el-form ref="formRef" :model="form" :rules="rules" label-position="top" @keyup.enter="submit">
          <el-form-item label="账号" prop="username">
            <el-input v-model="form.username" size="large" placeholder="请输入登录账号" :prefix-icon="User" clearable />
          </el-form-item>
          <el-form-item label="密码" prop="password">
            <el-input v-model="form.password" size="large" type="password" show-password placeholder="请输入密码" :prefix-icon="Lock" />
          </el-form-item>
          <el-button type="primary" size="large" class="login-btn" :loading="loading" @click="submit">登 录</el-button>
        </el-form>

        <div class="divider"><span>演示账号</span></div>
        <div class="quick">
          <button v-for="a in accounts" :key="a.username" type="button" class="quick-item" @click="fill(a)">
            <strong>{{ a.label }}</strong>
            <span>{{ a.username }} / {{ a.password }}</span>
          </button>
        </div>

        <p class="tip">首次启动自动创建演示账号，正式使用前请在系统管理中修改密码。</p>
      </div>
      <div class="copyright">仁心门诊部 · 门诊医疗与医保实时结算系统 v1.0</div>
    </section>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { http } from '@/api/http'
import { setAuth } from '@/auth'

const router = useRouter()
const route = useRoute()
const formRef = ref()
const loading = ref(false)
const form = reactive({ username: localStorage.getItem('clinic_last_user') || '', password: '' })

const rules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const accounts = [
  { label: '收费员', username: 'cashier01', password: '123456' },
  { label: '医师', username: 'doctor01', password: '123456' },
  { label: '管理员', username: 'admin', password: 'admin123' }
]

function fill(account) {
  form.username = account.username
  form.password = account.password
}

async function submit() {
  if (loading.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    loading.value = true
    try {
      const data = await http.post('/auth/login', { username: form.username, password: form.password })
      setAuth(data.token, data.user)
      localStorage.setItem('clinic_last_user', form.username)
      ElMessage.success(`欢迎回来，${data.user.realName || data.user.username}`)
      router.replace(route.query.redirect || '/')
    } catch (e) {
      ElMessage.error(e.message || '登录失败')
    } finally {
      loading.value = false
    }
  })
}
</script>

<style scoped>
.login-wrap { min-height: 100vh; display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(440px, .85fr); background: #f4f7fb; }

.hero {
  position: relative;
  background:
    radial-gradient(circle at 82% 18%, rgba(42, 167, 155, .30), transparent 32%),
    radial-gradient(circle at 12% 85%, rgba(47, 125, 225, .28), transparent 36%),
    linear-gradient(145deg, #0b2740 0%, #0f3a56 60%, #11445e 100%);
  color: #eaf5fb;
  overflow: hidden;
}
.hero::before {
  content: "";
  position: absolute; inset: 0;
  background-image: radial-gradient(rgba(255, 255, 255, .10) 1px, transparent 1px);
  background-size: 26px 26px;
  opacity: .35;
}
.hero::after {
  content: "+";
  position: absolute; right: 7%; top: 22%;
  font-size: 260px; font-weight: 200; line-height: 1;
  color: rgba(255, 255, 255, .05);
}
.hero-inner { position: relative; z-index: 1; height: 100%; padding: 46px 56px 40px; display: flex; flex-direction: column; }
.hero-brand { display: flex; align-items: center; gap: 14px; }
.logo {
  width: 48px; height: 48px; border-radius: 14px; display: flex; align-items: center; justify-content: center;
  background: linear-gradient(135deg, #2aa79b, #2f7de1); font-size: 24px; font-weight: 700; color: #fff;
  box-shadow: 0 10px 26px rgba(0, 0, 0, .22);
}
.hero-brand h1 { margin: 0; font-size: 21px; letter-spacing: 3px; }
.hero-brand p { margin: 4px 0 0; font-size: 11px; color: #8fb8cf; letter-spacing: 1px; }

.hero-copy { margin-top: auto; max-width: 560px; }
.hero-copy h2 { font-size: 38px; line-height: 1.45; margin: 0 0 18px; letter-spacing: 1px; font-weight: 700; }
.hero-copy p { color: #a9c6d8; line-height: 1.9; font-size: 14px; max-width: 470px; }

.feature-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 38px; }
.feature { border: 1px solid rgba(255, 255, 255, .11); background: rgba(255, 255, 255, .045); border-radius: 12px; padding: 16px 14px; backdrop-filter: blur(4px); }
.feature span { font-size: 10px; color: #65c9bf; letter-spacing: 2px; }
.feature strong { display: block; margin: 8px 0 6px; font-size: 13.5px; }
.feature em { font-style: normal; font-size: 10.5px; color: #8fb0c4; line-height: 1.6; }
.hero-foot { margin-top: 26px; font-size: 11px; color: #6f97ae; letter-spacing: .5px; }

.login-side { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 40px; }
.login-card { width: 100%; max-width: 390px; background: #fff; border: 1px solid #e6edf4; border-radius: 18px; padding: 34px 34px 26px; box-shadow: 0 18px 50px rgba(20, 50, 80, .08); }
.card-head h2 { margin: 0; font-size: 24px; }
.card-head p { margin: 8px 0 24px; color: var(--muted); font-size: 12.5px; }
.login-btn { width: 100%; margin-top: 8px; height: 44px; font-size: 15px; letter-spacing: 6px; background: linear-gradient(135deg, #1d6fbe, #169c93); border: none; }
.login-btn:hover { opacity: .92; }
.divider { display: flex; align-items: center; gap: 10px; margin: 24px 0 14px; color: #9aa9b7; font-size: 11px; }
.divider::before, .divider::after { content: ""; height: 1px; background: #edf2f7; flex: 1; }
.quick { display: flex; flex-direction: column; gap: 8px; }
.quick-item { display: flex; align-items: center; justify-content: space-between; border: 1px solid #e8eef5; background: #f9fbfd; border-radius: 9px; padding: 9px 12px; cursor: pointer; transition: all .15s; }
.quick-item:hover { border-color: #b9d8e8; background: #f2f9fd; }
.quick-item strong { font-size: 12px; color: #35566f; }
.quick-item span { font-size: 11px; color: #8b9aa8; font-family: Consolas, monospace; }
.tip { font-size: 10.5px; color: #a5b2bf; line-height: 1.7; margin: 18px 0 0; }
.copyright { margin-top: 24px; font-size: 10.5px; color: #a9b6c2; }

@media (max-width: 960px) {
  .login-wrap { grid-template-columns: 1fr; }
  .hero { display: none; }
  .login-side { min-height: 100vh; padding: 24px; }
}
</style>
