const { request, requireLogin } = require('../../utils/api')
const { dateMeta, timeText, statusText, statusClass } = require('../../utils/format')

Page({
  data: {
    tabs: [
      { value: 'ALL', label: '全部' },
      { value: 'BOOKED', label: '待就诊' },
      { value: 'CHECKED_IN', label: '已签到' },
      { value: 'CANCELLED', label: '已取消' }
    ],
    activeTab: 'ALL',
    currentTabLabel: '',
    appointments: [],
    visible: [],
    counts: { booked: 0, checked: 0, cancelled: 0 },
    loading: true
  },

  onShow() {
    if (!requireLogin()) return
    this.load()
  },

  onPullDownRefresh() {
    this.load().finally(() => wx.stopPullDownRefresh())
  },

  async load() {
    this.setData({ loading: true })
    try {
      const list = await request('/mp/appointments')
      const appointments = list.map((a) => {
        const meta = dateMeta(a.date)
        return {
          ...a,
          monthDay: meta.day,
          week: meta.week,
          timeText: timeText(a.time),
          periodText: String(a.time).slice(0, 2) < '12' ? '上午' : '下午',
          statusText: statusText(a.status),
          statusClass: statusClass(a.status),
          canCancel: a.status === 'BOOKED'
        }
      })
      const counts = {
        booked: appointments.filter((a) => a.status === 'BOOKED').length,
        checked: appointments.filter((a) => a.status === 'CHECKED_IN').length,
        cancelled: appointments.filter((a) => a.status === 'CANCELLED').length
      }
      this.setData({ appointments, counts })
      this.applyTab()
    } catch (e) {
      wx.showToast({ title: e.message || '加载失败', icon: 'none' })
    } finally {
      this.setData({ loading: false })
    }
  },

  selectTab(e) {
    this.setData({ activeTab: e.currentTarget.dataset.value })
    this.applyTab()
  },

  applyTab() {
    const tab = this.data.activeTab
    const visible = tab === 'ALL'
      ? this.data.appointments
      : this.data.appointments.filter((a) => a.status === tab)
    const labels = { ALL: '全部', BOOKED: '待就诊', CHECKED_IN: '已签到', CANCELLED: '已取消' }
    this.setData({ visible, currentTabLabel: labels[tab] })
  },

  cancel(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '取消预约',
      content: '就诊前 2 小时可取消，取消后号源将释放。确定取消吗？',
      confirmText: '确定取消',
      confirmColor: '#b23b3b',
      success: async (res) => {
        if (!res.confirm) return
        try {
          await request(`/mp/appointments/${id}/cancel`, {
            method: 'POST',
            data: { reason: '患者取消预约' }
          })
          wx.showToast({ title: '已取消', icon: 'success' })
          this.load()
        } catch (err) {
          // request 已提示
        }
      }
    })
  },

  goHome() {
    wx.switchTab({ url: '/pages/index/index' })
  }
})
