const { request, requireLogin } = require('../../utils/api')
const { initial } = require('../../utils/format')

const EMPTY_FORM = { name: '', idCard: '', phone: '', relation: 'SELF' }

Page({
  data: {
    patients: [],
    loading: true,
    showForm: false,
    saving: false,
    form: { ...EMPTY_FORM }
  },

  onLoad(options) {
    this.from = options.from || ''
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
      const list = await request('/mp/patients')
      const patients = list.map((p) => ({
        ...p,
        initial: initial(p.name),
        genderText: p.gender === 'M' ? '男' : p.gender === 'F' ? '女' : '未知'
      }))
      getApp().globalData.patients = list
      wx.setStorageSync('mp_patients', list)
      this.setData({ patients })
    } catch (e) {
      wx.showToast({ title: e.message || '加载失败', icon: 'none' })
    } finally {
      this.setData({ loading: false })
    }
  },

  openForm() {
    this.setData({ showForm: true, form: { ...EMPTY_FORM } })
  },

  closeForm() {
    if (this.data.saving) return
    this.setData({ showForm: false })
  },

  noop() {},

  onInput(e) {
    this.setData({ [`form.${e.currentTarget.dataset.key}`]: e.detail.value })
  },

  selectRelation(e) {
    this.setData({ 'form.relation': e.currentTarget.dataset.value })
  },

  async save() {
    if (this.data.saving) return
    const { name, idCard, phone } = this.data.form
    if (!name.trim()) return wx.showToast({ title: '请输入姓名', icon: 'none' })
    if (!/^\d{15}$|^\d{17}[\dXx]$/.test(idCard.trim())) return wx.showToast({ title: '身份证号格式不正确', icon: 'none' })
    if (!/^1\d{10}$/.test(phone.trim())) return wx.showToast({ title: '手机号格式不正确', icon: 'none' })

    this.setData({ saving: true })
    try {
      await request('/mp/patients', {
        method: 'POST',
        data: {
          name: name.trim(),
          idCard: idCard.trim().toUpperCase(),
          phone: phone.trim(),
          relation: this.data.form.relation
        }
      })
      wx.showToast({ title: '已添加就诊人', icon: 'success' })
      this.setData({ showForm: false })
      await this.load()
      if (this.from === 'booking') {
        setTimeout(() => wx.navigateBack(), 600)
      }
    } catch (e) {
      // request 已提示
    } finally {
      this.setData({ saving: false })
    }
  },

  async setDefault(e) {
    const id = e.currentTarget.dataset.id
    try {
      await request(`/mp/patients/${id}/default`, { method: 'POST' })
      wx.showToast({ title: '已设为默认', icon: 'success' })
      this.load()
    } catch (err) {
      // request 已提示
    }
  },

  unbind(e) {
    const { id, name } = e.currentTarget.dataset
    wx.showModal({
      title: '解除绑定',
      content: `确定解除与 ${name} 的绑定吗？已有预约不受影响。`,
      confirmColor: '#b23b3b',
      success: async (res) => {
        if (!res.confirm) return
        try {
          await request(`/mp/patients/${id}`, { method: 'DELETE' })
          wx.showToast({ title: '已解除绑定', icon: 'success' })
          this.load()
        } catch (err) {
          // request 已提示
        }
      }
    })
  }
})
