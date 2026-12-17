const { request, requireLogin } = require('../../utils/api')
const { dateChips, timeText, initial } = require('../../utils/format')

Page({
  data: {
    greeting: '你好',
    displayName: '就诊人',
    dates: [],
    activeDate: '',
    departments: [],
    activeDept: 0,
    schedules: [],
    visibleSchedules: [],
    loading: true
  },

  onLoad() {
    if (!requireLogin()) return
    const dates = dateChips(7)
    const user = getApp().globalData.user || {}
    const patients = getApp().globalData.patients || []
    const name = patients.length ? patients[0].name : (user.realName || '就诊人')
    this.setData({
      dates,
      activeDate: dates[0].date,
      greeting: this.greetingText(),
      displayName: name ? name.slice(0, 1) + '**' : '就诊人'
    })
  },

  onShow() {
    if (!requireLogin()) return
    this.loadAll()
  },

  onPullDownRefresh() {
    this.loadAll().finally(() => wx.stopPullDownRefresh())
  },

  greetingText() {
    const hour = new Date().getHours()
    if (hour < 6) return '夜深了'
    if (hour < 11) return '早上好'
    if (hour < 14) return '中午好'
    if (hour < 18) return '下午好'
    return '晚上好'
  },

  async loadAll() {
    this.setData({ loading: true })
    try {
      const [departments, schedules] = await Promise.all([
        request('/mp/departments'),
        request('/mp/schedules')
      ])
      const normalized = schedules.map((s) => this.decorate(s))
      this.setData({ departments, schedules: normalized })
      this.applyFilter()
    } catch (e) {
      wx.showToast({ title: e.message || '加载失败', icon: 'none' })
    } finally {
      this.setData({ loading: false })
    }
  },

  decorate(s) {
    return {
      ...s,
      initial: initial(s.doctorName),
      periodText: s.period === 'AM' ? '上午' : '下午',
      timeRange: `${timeText(s.startTime)}-${timeText(s.endTime)}`,
      visitTypeText: s.visitType === 'EXPERT' ? '专家号' : '普通号',
      disabled: s.status !== 'OPEN' || s.availableSlots <= 0
    }
  },

  applyFilter() {
    const { schedules, activeDate, activeDept } = this.data
    const visible = schedules
      .filter((s) => s.date === activeDate && (activeDept === 0 || s.deptId === activeDept))
      .sort((a, b) => String(a.startTime).localeCompare(String(b.startTime)))
    this.setData({ visibleSchedules: visible })
  },

  selectDate(e) {
    this.setData({ activeDate: e.currentTarget.dataset.date })
    this.applyFilter()
  },

  selectDept(e) {
    this.setData({ activeDept: Number(e.currentTarget.dataset.id) })
    this.applyFilter()
  },

  openSchedule(e) {
    const { id, date } = e.currentTarget.dataset
    const target = this.data.schedules.find((s) => String(s.id) === String(id))
    if (!target) return
    if (target.disabled) {
      wx.showToast({ title: target.status !== 'OPEN' ? '该排班已停诊' : '该排班号源已约满', icon: 'none' })
      return
    }
    wx.navigateTo({ url: `/pages/schedule/schedule?id=${id}&date=${date}` })
  },

  goAppointments() {
    wx.switchTab({ url: '/pages/appointments/appointments' })
  }
})
