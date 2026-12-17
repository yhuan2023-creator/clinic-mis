const WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

function pad(n) {
  return n < 10 ? '0' + n : '' + n
}

function toDateStr(date) {
  const d = date instanceof Date ? date : new Date(date)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function dateMeta(iso) {
  const d = new Date(`${iso}T00:00:00`)
  const today = toDateStr(new Date())
  const tomorrow = toDateStr(new Date(Date.now() + 86400000))
  let label = `${d.getMonth() + 1}月${d.getDate()}日`
  if (iso === today) label = '今天'
  else if (iso === tomorrow) label = '明天'
  return { date: iso, label, week: WEEK[d.getDay()], day: `${d.getMonth() + 1}/${d.getDate()}` }
}

function dateChips(days = 7) {
  const list = []
  for (let i = 0; i < days; i += 1) {
    list.push(dateMeta(toDateStr(new Date(Date.now() + i * 86400000))))
  }
  return list
}

function timeText(value) {
  if (!value) return ''
  return String(value).slice(0, 5)
}

function statusText(status) {
  return {
    BOOKED: '待就诊',
    CHECKED_IN: '已签到',
    CANCELLED: '已取消',
    COMPLETED: '已完成'
  }[status] || status
}

function statusClass(status) {
  return {
    BOOKED: 'tag-teal',
    CHECKED_IN: 'tag-blue',
    CANCELLED: 'tag-gray',
    COMPLETED: 'tag-gray'
  }[status] || 'tag-gray'
}

function initial(name) {
  return (name || '医').slice(0, 1)
}

function maskPhone(phone) {
  if (!phone) return ''
  return String(phone).replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2')
}

module.exports = { WEEK, toDateStr, dateMeta, dateChips, timeText, statusText, statusClass, initial, maskPhone }
