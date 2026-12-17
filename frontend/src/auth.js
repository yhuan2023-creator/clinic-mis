import { reactive } from 'vue'

const KEY = 'clinic_auth'

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { token: '', user: null }
    const parsed = JSON.parse(raw)
    return { token: parsed.token || '', user: parsed.user || null }
  } catch {
    return { token: '', user: null }
  }
}

const saved = load()
export const auth = reactive({
  token: saved.token,
  user: saved.user
})

export function setAuth(token, user) {
  auth.token = token
  auth.user = user
  localStorage.setItem(KEY, JSON.stringify({ token, user }))
}

export function clearAuth() {
  auth.token = ''
  auth.user = null
  localStorage.removeItem(KEY)
}

export function can(permission) {
  if (!permission) return true
  return !!auth.user?.permissions?.includes(permission)
}

export function hasRole(role) {
  return !!auth.user?.roles?.includes(role)
}
