// قيام الليل: حساب الثلث الأخير من الليل (من المغرب إلى الفجر) ومتابعة الليالي.
// الليلة تُنسب إلى تاريخ الفجر الذي تنتهي به (ما بعد مغرب اليوم = ليلة الغد).
import { addDays } from './fasting.js'

/** يقسّم الليل: { start, end, length, midnight, lastThirdStart } */
export function nightThirds(maghrib, fajr) {
  const start = maghrib.getTime(); const end = fajr.getTime()
  if (!(end > start)) throw new Error('فجر قبل المغرب')
  const length = end - start
  return { start: new Date(start), end: new Date(end), length, midnight: new Date(start + length / 2), lastThirdStart: new Date(end - length / 3) }
}

/**
 * الليلة الجارية/الأخيرة: key = تاريخ فجرها. timesFor(iso) → { fajr: Date, maghrib: Date }.
 * phase: 'before' (قبل الثلث الأخير) | 'in' (داخل الثلث الأخير) | 'after' (بعد الفجر — الليلة الماضية).
 */
export function currentNight(now, todayIso, timesFor) {
  const t = timesFor(todayIso)
  const key = now >= t.maghrib ? addDays(todayIso, 1) : todayIso
  const th = nightThirds(timesFor(addDays(key, -1)).maghrib, timesFor(key).fajr)
  const phase = now >= th.end ? 'after' : now >= th.lastThirdStart ? 'in' : 'before'
  return { key, ...th, phase, tonight: now >= t.maghrib || now < th.end }
}

/** سلسلة الليالي المتتالية المنتهية عند endKey (إن لم تُسجَّل الليلة الجارية بعد لا تقطع السلسلة) */
export function qiyamStreak(days, endKey) {
  let k = days[endKey]?.done ? endKey : addDays(endKey, -1)
  let n = 0
  while (days[k]?.done) { n++; k = addDays(k, -1) }
  return n
}

/** آخر n ليلة (الأقدم أولًا) */
export const lastNights = (days, endKey, n = 14) => Array.from({ length: n }, (_, i) => { const iso = addDays(endKey, i - (n - 1)); return { iso, done: !!days[iso]?.done } })

/** عدد الليالي المسجّلة في آخر n ليلة */
export const countRecent = (days, endKey, n = 30) => lastNights(days, endKey, n).filter((x) => x.done).length

/** تذكير الثلث الأخير لعدد من الليالي القادمة (للتقويم) */
export function qiyamIcsEvents(fromKey, nights, timesFor) {
  const ev = []
  for (let i = 0; i < nights; i++) {
    const key = addDays(fromKey, i)
    const th = nightThirds(timesFor(addDays(key, -1)).maghrib, timesFor(key).fajr)
    ev.push({ uid: `qiyam-${key}`, start: th.lastThirdStart, end: th.end, title: 'قيام الليل — بدأ الثلث الأخير', description: `الفجر ${th.end.toTimeString().slice(0, 5)}`, alarmsMinutes: [0] })
  }
  return ev
}
