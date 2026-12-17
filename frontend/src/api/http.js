import axios from 'axios'
import { ElMessage } from 'element-plus'
import { auth, clearAuth } from '../auth'
import router from '../router'

const instance = axios.create({ baseURL: '/api', timeout: 25000 })

instance.interceptors.request.use((config) => {
  if (auth.token) config.headers.Authorization = `Bearer ${auth.token}`
  return config
})

instance.interceptors.response.use(
  (response) => {
    const body = response.data
    if (body && typeof body.code !== 'undefined') {
      if (body.code === 0) return body.data
      const error = new Error(body.message || '请求失败')
      error.code = body.code
      throw error
    }
    return body
  },
  (error) => {
    if (error.response?.status === 401) {
      clearAuth()
      if (router.currentRoute.value.path !== '/login') router.push('/login')
    }
    const message = error.response?.data?.message || error.message || '网络异常'
    return Promise.reject(new Error(message))
  }
)

export function showError(error) {
  ElMessage.error(error?.message || '操作失败')
}

export const http = {
  get: (url, params) => instance.get(url, { params }),
  post: (url, data) => instance.post(url, data),
  put: (url, data) => instance.put(url, data),
  delete: (url) => instance.delete(url)
}

export default instance
