App({
  globalData: {
    // 本地开发默认地址；真机调试时改成电脑的局域网 IP 或 HTTPS 域名
    // 如果换了网络或 IP 变化，改这里即可
    apiBase: 'http://127.0.0.1:8080/api',
    token: '',
    user: null,
    patients: []
  },

  onLaunch() {
    this.globalData.token = wx.getStorageSync('mp_token') || ''
    this.globalData.user = wx.getStorageSync('mp_user') || null
    this.globalData.patients = wx.getStorageSync('mp_patients') || []
  },

  saveSession(payload) {
    this.globalData.token = payload.token || ''
    this.globalData.user = payload.user || null
    this.globalData.patients = payload.patients || []
    wx.setStorageSync('mp_token', this.globalData.token)
    wx.setStorageSync('mp_user', this.globalData.user)
    wx.setStorageSync('mp_patients', this.globalData.patients)
  },

  clearSession() {
    this.globalData.token = ''
    this.globalData.user = null
    this.globalData.patients = []
    wx.removeStorageSync('mp_token')
    wx.removeStorageSync('mp_user')
    wx.removeStorageSync('mp_patients')
  }
})
