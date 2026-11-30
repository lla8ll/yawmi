// التقويم الهجري (أم القرى) عبر Intl — بدون مكتبات
const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' })
export const HIJRI_MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة']

const isoOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** ميلادي ('YYYY-MM-DD') → { y, m, d } هجري */
export function toHijri(iso) {
  const date = new Date(`${iso}T12:00:00`)
  const parts = Object.fromEntries(fmt.formatToParts(date).map((p) => [p.type, p.value]))
  return { y: parseInt(parts.year, 10), m: parseInt(parts.month, 10), d: parseInt(parts.day, 10) }
}

/** هجري { y, m, d } → ميلادي 'YYYY-MM-DD' (بحث حول تقدير تقريبي) */
export function fromHijri(y, m, d) {
  // تقدير: السنة الهجرية ≈ 354.367 يومًا، والبداية 622-07-16
  const approxDays = (y - 1) * 354.367 + (m - 1) * 29.53 + (d - 1)
  const base = new Date(Date.UTC(622, 6, 16, 12))
  const guess = new Date(base.getTime() + approxDays * 86400000)
  const target = y * 10000 + m * 100 + d
  let best = null
  for (let off = -45; off <= 45; off++) {
    const t = new Date(guess.getTime() + off * 86400000)
    const local = new Date(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate(), 12)
    const h = toHijri(isoOf(local))
    const v = h.y * 10000 + h.m * 100 + h.d
    if (v === target) return isoOf(local)
    // اليوم 30 غير موجود في شهر من 29 يومًا → خذ آخر يوم في الشهر
    if (h.y === y && h.m === m && (!best || h.d > best.d)) best = { d: h.d, iso: isoOf(local) }
  }
  return best?.iso || null
}

export const formatHijri = (iso) => { if (!iso) return ''; const h = toHijri(iso); return `${h.d} ${HIJRI_MONTHS[h.m - 1]} ${h.y} هـ` }

/** إضافة أشهر هجرية لتاريخ ميلادي (لتجديد الإقامة) */
export function addHijriMonths(iso, months) {
  const h = toHijri(iso)
  let m = h.m - 1 + months
  const y = h.y + Math.floor(m / 12)
  m = ((m % 12) + 12) % 12 + 1
  return fromHijri(y, m, h.d)
}
