const { request, requireLogin } = require('../../utils/api')

Page({
  data: {
    schedule: {},
    slotTime: '',
    patients: [],
    selectedPatientId: null,
    contactPhone: '',
    agreed: true,
    submitting: false,
    success: false,
    appointmentNo: '',
    patientName: ''
  },

  onLoad() {
    if (!requireLogin()) return
    const ctx = wx.getStorageSync('booking_ctx')
    if (!ctx || !ctx.slotId) {
      wx.showToast({ title: '预约信息已失效，请重新选择', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 800)
      return
    }
    this.ctx = ctx
    this.setData({ schedule: ctx.schedule, slotTime: ctx.slotTime })
    this.refreshPatients(true)
  },

  onShow() {
    if (this.ctx) this.refreshPatients(false)
  },

  refreshPatients(initial) {
    const patients = (getApp().globalData.patients || []).map((p) => ({
      ...p,
      genderText: p.gender === 'M' ? '男' : p.gender === 'F' ? '女' : '未知'
    }))
    let selected = this.data.selectedPatientId
    if (initial || !patients.some((p) => Number(p.id) === Number(selected))) {
      const preferred = patients.find((p) => p.isDefault) || patients[0]
      selected = preferred ? preferred.id : null
    }
    this.setData({ patients, selectedPatientId: selected })
  },

  selectPatient(e) {
    this.setData({ selectedPatientId: Number(e.currentTarget.dataset.id) })
  },

  onPhoneInput(e) {
    this.setData({ contactPhone: e.detail.value })
  },

  toggleAgree() {
    this.setData({ agreed: !this.data.agreed })
  },

  addPatient() {
    wx.navigateTo({ url: '/pages/patients/patients?from=booking' })
  },

  async submit() {
    if (this.data.submitting) return
    if (!this.data.selectedPatientId) {
      wx.showToast({ title: '请选择就诊人', icon: 'none' })
      return
    }
    if (!this.data.agreed) {
      wx.showToast({ title: '请先同意预约规则', icon: 'none' })
      return
    }
    if (this.data.contactPhone && !/^1\d{10}$/.test(this.data.contactPhone)) {
      wx.showToast({ title: '手机号格式不正确', icon: 'none' })
      return
    }
    this.setData({ submitting: true })
    try {
      const result = await request('/mp/appointments', {
        method: 'POST',
        data: {
          patientId: this.data.selectedPatientId,
          slotId: this.ctx.slotId,
          contactPhone: this.data.contactPhone || null
        }
      })
      const patient = this.data.patients.find((p) => Number(p.id) === Number(this.data.selectedPatientId))
      this.setData({
        success: true,
        appointmentNo: result.appointmentNo,
        patientName: patient ? patient.name : ''
      })
      wx.removeStorageSync('booking_ctx')
    } catch (e) {
      // 错误提示已由 request 统一展示
    } finally {
      this.setData({ submitting: false })
    }
  },

  goAppointments() {
    wx.switchTab({ url: '/pages/appointments/appointments' })
  },

  goHome() {
    wx.switchTab({ url: '/pages/index/index' })
  }
})
