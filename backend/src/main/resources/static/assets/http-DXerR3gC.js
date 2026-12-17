import { aE as axios } from './vendor-Cx_Di7v0.js';
import { a as auth, c as clearAuth, r as router } from './index-2TzUuj3p.js';

const instance = axios.create({ baseURL: '/api', timeout: 25000 });

instance.interceptors.request.use((config) => {
  if (auth.token) config.headers.Authorization = `Bearer ${auth.token}`;
  return config
});

instance.interceptors.response.use(
  (response) => {
    const body = response.data;
    if (body && typeof body.code !== 'undefined') {
      if (body.code === 0) return body.data
      const error = new Error(body.message || '请求失败');
      error.code = body.code;
      throw error
    }
    return body
  },
  (error) => {
    if (error.response?.status === 401) {
      clearAuth();
      if (router.currentRoute.value.path !== '/login') router.push('/login');
    }
    const message = error.response?.data?.message || error.message || '网络异常';
    return Promise.reject(new Error(message))
  }
);

const http = {
  get: (url, params) => instance.get(url, { params }),
  post: (url, data) => instance.post(url, data),
  put: (url, data) => instance.put(url, data),
  delete: (url) => instance.delete(url)
};

export { http as h };
