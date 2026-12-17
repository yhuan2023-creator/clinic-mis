const { request, deviceId } = require('../../utils/api')

function wxLogin() {
  return new Promise((resolve) => {
    wx.login({
      success: (res) => resolve(res.code || 'mock-code'),
      fail: () => resolve('mock-code')
    })
  })
}

Page({
  data: { loading: false },

  onLoad() {
    const app = getApp()
    if (app.globalData.token) {
      wx.switchTab({ url: '/pages/index/index' })
    }
  },

  async login() {
    if (this.data.loading) return
    this.setData({ loading: true })
    try {
      const code = await wxLogin()
      const result = await request('/mp/login', {
        method: 'POST',
        auth: false,
        silent: true,
        data: {
          code: code || 'mock-code',
          deviceId: deviceId(),
          nickname: '微信用户',
          avatarUrl: ''
        }
      })
      getApp().saveSession(result)
      wx.showToast({ title: '登录成功', icon: 'success' })
      setTimeout(() => wx.switchTab({ url: '/pages/index/index' }), 350)
    } catch (e) {
      wx.showToast({ title: e.message || '登录失败', icon: 'none', duration: 3000 })
    } finally {
      this.setData({ loading: false })
    }
  }
})
