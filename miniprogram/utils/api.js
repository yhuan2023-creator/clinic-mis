function apiBase() {
  return getApp().globalData.apiBase
}

function request(path, options = {}) {
  const { method = 'GET', data, auth = true, silent = false } = options
  return new Promise((resolve, reject) => {
    const header = { 'Content-Type': 'application/json' }
    const token = getApp().globalData.token
    if (auth && token) header.Authorization = `Bearer ${token}`

    wx.request({
      url: apiBase() + path,
      method,
      data,
      header,
      timeout: 20000,
      success(res) {
        const body = res.data
        if (res.statusCode === 401) {
          getApp().clearSession()
          if (!silent) wx.showToast({ title: '登录已过期，请重新登录', icon: 'none' })
          setTimeout(() => wx.reLaunch({ url: '/pages/login/login' }), 500)
          reject(new Error('登录已过期'))
          return
        }
        if (body && body.code === 0) {
          resolve(body.data)
          return
        }
        const message = (body && body.message) || `请求失败（${res.statusCode}）`
        if (!silent) wx.showToast({ title: message, icon: 'none', duration: 2600 })
        reject(new Error(message))
      },
      fail(err) {
        const message = err.errMsg && err.errMsg.indexOf('timeout') >= 0
          ? '网络超时，请稍后重试'
          : '网络连接失败，请检查后端地址'
        if (!silent) wx.showToast({ title: message, icon: 'none', duration: 2600 })
        reject(new Error(message))
      }
    })
  })
}

function deviceId() {
  let id = wx.getStorageSync('mp_device_id')
  if (!id) {
    id = 'dev-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10)
    wx.setStorageSync('mp_device_id', id)
  }
  return id
}

function requireLogin() {
  const app = getApp()
  if (!app.globalData.token) {
    wx.reLaunch({ url: '/pages/login/login' })
    return false
  }
  return true
}

module.exports = { request, deviceId, requireLogin, apiBase }
