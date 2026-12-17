const { request, requireLogin } = require('../../utils/api')

Page({
  data: {
    user: {},
    patients: [],
    initial: '微',
    counts: { booked: 0, checked: 0 }
  },

  onShow() {
    if (!requireLogin()) return
    this.load()
  },

  async load() {
    try {
      const me = await request('/mp/me')
      const user = me.user || {}
      const patients = me.patients || []
      getApp().globalData.user = user
      getApp().globalData.patients = patients
      wx.setStorageSync('mp_user', user)
      wx.setStorageSync('mp_patients', patients)
      this.setData({
        user,
        patients,
        initial: (user.nickname || user.realName || '微').slice(0, 1)
      })
      const list = await request('/mp/appointments')
      this.setData({
        counts: {
          booked: list.filter((a) => a.status === 'BOOKED').length,
          checked: list.filter((a) => a.status === 'CHECKED_IN').length
        }
      })
    } catch (e) {
      wx.showToast({ title: e.message || '加载失败', icon: 'none' })
    }
  },

  goPatients() {
    wx.navigateTo({ url: '/pages/patients/patients' })
  },

  goAppointments() {
    wx.switchTab({ url: '/pages/appointments/appointments' })
  },

  showRules() {
    wx.showModal({
      title: '预约规则',
      content: '1. 预约只锁号，不收取费用，不结算医保。\n2. 就诊当天请先到收费窗口缴费取号。\n3. 就诊前 2 小时可取消，号源自动释放。\n4. 同一医生同一排班只能预约一次。\n5. 已签到或已完成的预约不可取消。',
      showCancel: false,
      confirmText: '知道了'
    })
  },

  logout() {
    wx.showModal({
      title: '退出登录',
      content: '退出后需重新微信登录才能预约，确定退出吗？',
      confirmColor: '#b23b3b',
      success: (res) => {
        if (!res.confirm) return
        getApp().clearSession()
        wx.reLaunch({ url: '/pages/login/login' })
      }
    })
  }
})
