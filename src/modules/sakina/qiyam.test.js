import { describe, it, expect } from 'vitest'
import { nightThirds, currentNight, qiyamStreak, lastNights, countRecent, qiyamIcsEvents } from './qiyam.js'

const at = (iso, hm) => new Date(`${iso}T${hm}:00`)
// مواقيت صناعية: المغرب ١٨:٠٠ والفجر ٠٥:٣٠ (ليل = ١١٫٥ ساعة)
const timesFor = (iso) => ({ maghrib: at(iso, '18:00'), fajr: at(iso, '05:30') })

describe('nightThirds', () => {
  it('الثلث الأخير ونصف الليل', () => {
    const th = nightThirds(at('2026-12-02', '18:00'), at('2026-12-03', '05:30'))
    expect(th.length).toBe(11.5 * 3600000)
    expect(th.midnight.toTimeString().slice(0, 5)).toBe('23:45')
    // الثلث الأخير يبدأ قبل الفجر بـ ٣ س و٥٠ د = ٠١:٤٠
    expect(th.lastThirdStart.toTimeString().slice(0, 5)).toBe('01:40')
  })
  it('يرفض فجرًا قبل المغرب', () => { expect(() => nightThirds(at('2026-12-03', '18:00'), at('2026-12-03', '05:30'))).toThrow() })
})

describe('currentNight', () => {
  it('بعد المغرب: الليلة تُنسب إلى غد', () => {
    const n = currentNight(at('2026-12-02', '20:00'), '2026-12-02', timesFor)
    expect(n.key).toBe('2026-12-03'); expect(n.phase).toBe('before'); expect(n.tonight).toBe(true)
  })
  it('بعد منتصف الليل داخل الثلث الأخير', () => {
    const n = currentNight(at('2026-12-03', '02:30'), '2026-12-03', timesFor)
    expect(n.key).toBe('2026-12-03'); expect(n.phase).toBe('in'); expect(n.tonight).toBe(true)
  })
  it('في النهار: الليلة الماضية (phase after)', () => {
    const n = currentNight(at('2026-12-03', '11:00'), '2026-12-03', timesFor)
    expect(n.key).toBe('2026-12-03'); expect(n.phase).toBe('after'); expect(n.tonight).toBe(false)
  })
})

describe('streak / stats', () => {
  const days = { '2026-12-03': { done: true }, '2026-12-02': { done: true }, '2026-12-01': { done: true }, '2026-11-29': { done: true } }
  it('السلسلة المتتالية', () => { expect(qiyamStreak(days, '2026-12-03')).toBe(3) })
  it('الليلة الجارية غير المسجلة لا تقطع السلسلة', () => { expect(qiyamStreak(days, '2026-12-04')).toBe(3) })
  it('تنقطع بليلة ناقصة', () => { expect(qiyamStreak({ '2026-12-03': { done: true }, '2026-12-01': { done: true } }, '2026-12-03')).toBe(1) })
  it('بلا بيانات صفر', () => { expect(qiyamStreak({}, '2026-12-03')).toBe(0) })
  it('آخر ١٤ ليلة والعدّ', () => {
    const l = lastNights(days, '2026-12-03', 14)
    expect(l).toHaveLength(14); expect(l.at(-1)).toEqual({ iso: '2026-12-03', done: true })
    expect(countRecent(days, '2026-12-03', 30)).toBe(4)
    expect(countRecent(days, '2026-12-03', 3)).toBe(3)
  })
})

describe('qiyamIcsEvents', () => {
  it('حدث لكل ليلة ببداية الثلث الأخير', () => {
    const ev = qiyamIcsEvents('2026-12-03', 3, timesFor)
    expect(ev).toHaveLength(3)
    expect(ev[0].start.toTimeString().slice(0, 5)).toBe('01:40'); expect(ev[0].alarmsMinutes).toEqual([0])
  })
})
