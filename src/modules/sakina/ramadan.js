// وضع رمضان: حساب الشهر (أم القرى)، ليالي التراويح والعشر الأواخر، وإحصاءات المتابعة.
// تنبيه: بداية الشهر الفعلية تتبع رؤية الهلال وقد تختلف يومًا عن التقويم.
import { toHijri, fromHijri } from '../../core/hijri.js'
import { addDays } from './fasting.js'
import { daysBetween } from '../../core/format.js'

/** سنة رمضان المعنيّ: الحالي إن لم ينتهِ، وإلا القادم */
export const ramadanYearFor = (iso) => { const h = toHijri(iso); return h.m <= 9 ? h.y : h.y + 1 }

/** بداية رمضان ونهايته وعدد أيامه (٢٩ أو ٣٠) لسنة هجرية */
export function ramadanSpan(y) {
  const start = fromHijri(y, 9, 1)
  const length = toHijri(addDays(start, 29)).m === 9 ? 30 : 29
  return { y, start, length, end: addDays(start, length - 1) }
}

/** حالة اليوم: قبل رمضان / أثناءه، مع اليوم ومتبقيه وعدّاد البداية */
export function ramadanStatus(iso) {
  const h = toHijri(iso)
  const span = ramadanSpan(ramadanYearFor(iso))
  if (h.m === 9) {
    const day = h.d
    return { ...span, phase: 'during', day, left: span.length - day, lastTen: day >= 21, daysToStart: 0 }
  }
  return { ...span, phase: 'before', day: 0, left: span.length, lastTen: false, daysToStart: Math.max(0, daysBetween(iso, span.start)) }
}

/**
 * رقم الليلة الجارية: ليلة N تبدأ بمغرب اليوم N-1. بعد المغرب تنتقل الليلة إلى اليوم التالي.
 * تعيد null إن كانت الليلة هي ليلة العيد (بعد آخر يوم) أو خارج الشهر.
 */
export function tonightNumber(status, afterMaghrib) {
  if (status.phase !== 'during') return null
  const n = status.day + (afterMaghrib ? 1 : 0)
  return n >= 1 && n <= status.length ? n : null
}

/** ليالي العشر الأواخر: من ٢١ إلى آخر ليلة في الشهر، مع تعليم الوتر */
export const lastTenNights = (length) => Array.from({ length: length - 20 }, (_, i) => 21 + i).map((n) => ({ n, odd: n % 2 === 1 }))

export const EMPTY_YEAR = { nights: {} } // nights[n] = { tarawih: عدد الركعات (0 = لم يصلّ), qiyam: bool, itikaf: bool }
export const TARAWIH_PRESETS = [8, 20]

/** ملخص المتابعة: عدد ليالي التراويح والقيام والاعتكاف والأيام الصائمة */
export function ramadanStats(yearData, span, dayLog = {}) {
  const nights = yearData?.nights || {}
  const vals = Object.entries(nights).filter(([n]) => +n >= 1 && +n <= span.length).map(([, v]) => v || {})
  let fasted = 0
  for (let i = 0; i < span.length; i++) if (dayLog[addDays(span.start, i)]?.fasted) fasted++
  return {
    tarawih: vals.filter((v) => v.tarawih > 0).length,
    rakaat: vals.reduce((a, v) => a + (v.tarawih > 0 ? v.tarawih : 0), 0),
    qiyam: vals.filter((v) => v.qiyam).length,
    itikaf: vals.filter((v) => v.itikaf).length,
    fasted,
  }
}

/** أحداث التقويم لوقتَي الإمساك والإفطار على امتداد الشهر */
export function ramadanIcsEvents(span, timesFor) {
  const ev = []
  for (let i = 0; i < span.length; i++) {
    const iso = addDays(span.start, i)
    const t = timesFor(iso) // { fajr: Date, maghrib: Date }
    ev.push({ uid: `ramadan-imsak-${iso}`, start: t.fajr, end: new Date(t.fajr.getTime() + 15 * 60000), title: `الإمساك — اليوم ${i + 1} من رمضان`, alarmsMinutes: [20] })
    ev.push({ uid: `ramadan-iftar-${iso}`, start: t.maghrib, end: new Date(t.maghrib.getTime() + 30 * 60000), title: `الإفطار — اليوم ${i + 1} من رمضان`, alarmsMinutes: [10] })
  }
  return ev
}
