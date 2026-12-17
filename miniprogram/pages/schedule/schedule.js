const { request, requireLogin } = require('../../utils/api')
const { dateMeta, timeText, initial } = require('../../utils/format')

Page({
  data: {
    schedule: null,
    slots: [],
    selectedSlotId: null,
    selectedSlot: null,
    patients: [],
    loadingSlots: true,
    errorText: ''
  },

  onLoad(options) {
    if (!requireLogin()) return
    this.scheduleId = Number(options.id)
    this.date = options.date
    this.setData({ patients: getApp().globalData.patients || [] })
    this.load()
  },

  onShow() {
    if (this.scheduleId) {
      this.setData({ patients: getApp().globalData.patients || [] })
    }
  },

  async load() {
    try {
      const list = await request(`/mp/schedules?date=${this.date}`)
      const found = list.find((s) => Number(s.id) === this.scheduleId)
      if (!found) {
        this.setData({ errorText: '该排班不存在或已下架' })
        return
      }
      const meta = dateMeta(found.date)
      const schedule = {
        ...found,
        initial: initial(found.doctorName),
        dateLabel: meta.label,
        week: meta.week,
        periodText: found.period === 'AM' ? '上午' : '下午',
        timeRange: `${timeText(found.startTime)}-${timeText(found.endTime)}`
      }
      this.setData({ schedule })
      await this.loadSlots()
    } catch (e) {
      this.setData({ errorText: e.message || '加载失败' })
    }
  },

  async loadSlots() {
    this.setData({ loadingSlots: true })
    try {
      const slots = await request(`/mp/schedules/${this.scheduleId}/slots`)
      const decorated = slots.map((s) => {
        const remaining = Math.max(0, (s.capacity || 0) - (s.booked || 0))
        const disabled = s.status !== 'OPEN' || remaining <= 0
        return {
          ...s,
          timeText: timeText(s.startTime),
          stateText: s.status !== 'OPEN' ? '已关闭' : remaining <= 0 ? '已约满' : `余 ${remaining}`,
          disabled
        }
      })
      this.setData({ slots: decorated })
    } catch (e) {
      wx.showToast({ title: e.message || '号源加载失败', icon: 'none' })
    } finally {
      this.setData({ loadingSlots: false })
    }
  },

  selectSlot(e) {
    const id = Number(e.currentTarget.dataset.id)
    const slot = this.data.slots.find((s) => Number(s.id) === id)
    if (!slot || slot.disabled) return
    this.setData({ selectedSlotId: id, selectedSlot: slot })
  },

  next() {
    if (!this.data.patients.length) {
      wx.navigateTo({ url: '/pages/patients/patients?from=booking' })
      return
    }
    if (!this.data.selectedSlotId) {
      wx.showToast({ title: '请选择就诊时段', icon: 'none' })
      return
    }
    wx.setStorageSync('booking_ctx', {
      slotId: this.data.selectedSlotId,
      slotTime: this.data.selectedSlot.timeText,
      schedule: this.data.schedule
    })
    wx.navigateTo({ url: '/pages/booking/booking' })
  },

  back() {
    wx.navigateBack({ fail: () => wx.switchTab({ url: '/pages/index/index' }) })
  }
})
