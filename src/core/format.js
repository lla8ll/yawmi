// تنسيق التواريخ والأرقام بالعربي
const GREG = 'ar-SA-u-ca-gregory-nu-latn'
const HIJRI = 'ar-SA-u-ca-islamic-umalqura-nu-latn'

/** يحوّل 'YYYY-MM-DD' إلى تاريخ محلي (منتصف النهار) لتجنّب انزياح المنطقة الزمنية */
export const toDate = (d) => (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(`${d}T12:00:00`) : new Date(d))
export const fmtDate = (d, opts = { weekday: 'long', day: 'numeric', month: 'long' }) => (d ? new Intl.DateTimeFormat(GREG, opts).format(toDate(d)) : '')
export const fmtShortDate = (d) => fmtDate(d, { day: 'numeric', month: 'short' })
export const fmtTime = (d) => (d ? new Intl.DateTimeFormat(GREG, { hour: 'numeric', minute: '2-digit' }).format(new Date(d)) : '')
export const fmtHijri = (d = new Date()) => new Intl.DateTimeFormat(HIJRI, { day: 'numeric', month: 'long', year: 'numeric' }).format(d)
export const fmtMoney = (n, cur = 'SAR') => {
  try { return new Intl.NumberFormat('ar-SA-u-nu-latn', { style: 'currency', currency: cur, maximumFractionDigits: 2 }).format(n || 0) } catch { return `${n} ${cur}` }
}

export function timeOfDay(date = new Date()) {
  const h = date.getHours()
  if (h >= 5 && h < 11) return 'morning'
  if (h >= 11 && h < 16) return 'noon'
  if (h >= 16 && h < 19) return 'afternoon'
  if (h >= 19 || h < 1) return 'evening'
  return 'late'
}
export const TIME_LABELS = { morning: 'الصباح', noon: 'الظهر', afternoon: 'العصر', evening: 'المساء', late: 'آخر الليل' }

export function greeting(date = new Date()) {
  const t = timeOfDay(date)
  return t === 'morning' || t === 'noon' ? 'صباح الخير' : 'مساء الخير'
}

export const todayISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10) }
export const addDaysISO = (n, base = new Date()) => { const d = new Date(base); d.setDate(d.getDate() + n); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10) }
export const daysBetween = (a, b) => Math.round((toDate(b) - toDate(a)) / 86400000)
