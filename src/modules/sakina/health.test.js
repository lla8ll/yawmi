import { describe, it, expect } from 'vitest'
import { parseField, hoursBetween, series, average, weightChange, bmi, latest } from './health.js'

describe('parseField', () => {
  it('يقبل القيم المعقولة ويقرّبها', () => {
    expect(parseField('steps', '8234.6')).toEqual({ ok: true, value: 8235 })
    expect(parseField('weight', '82.46')).toEqual({ ok: true, value: 82.5 })
    expect(parseField('sleep', '7.5')).toEqual({ ok: true, value: 7.5 })
  })
  it('الفارغ يعني حذف القيمة', () => { expect(parseField('weight', '')).toEqual({ ok: true, value: null }); expect(parseField('weight', null).value).toBeNull() })
  it('يرفض غير الأرقام والخارج عن النطاق', () => {
    expect(parseField('sleep', 'abc').ok).toBe(false)
    expect(parseField('sleep', 30).ok).toBe(false)
    expect(parseField('weight', 5).ok).toBe(false)
    expect(parseField('steps', -1).ok).toBe(false)
    expect(parseField('height', 300).error).toMatch(/النطاق/)
  })
})

describe('hoursBetween', () => {
  it('يعبر منتصف الليل', () => { expect(hoursBetween('23:30', '05:30')).toBe(6); expect(hoursBetween('22:00', '06:30')).toBe(8.5) })
  it('نفس اليوم', () => { expect(hoursBetween('01:00', '08:00')).toBe(7) })
  it('مدخل غير صالح', () => { expect(hoursBetween('x', '05:30')).toBeNull() })
})

describe('series / average / weightChange', () => {
  const entries = { '2026-12-03': { steps: 9000, weight: 80 }, '2026-12-02': { steps: 5000, weight: 81 }, '2026-11-20': { weight: 83.5 } }
  it('سلسلة بأيام فارغة null', () => {
    const s = series(entries, 'steps', '2026-12-03', 4)
    expect(s.map((p) => p.v)).toEqual([null, null, 5000, 9000])
    expect(s[0].iso).toBe('2026-11-30')
  })
  it('المتوسط يتجاهل الأيام الفارغة', () => {
    expect(average(series(entries, 'steps', '2026-12-03', 7))).toBe(7000)
    expect(average(series(entries, 'sleep', '2026-12-03', 7))).toBeNull()
  })
  it('تغيّر الوزن بين أول وآخر قياس', () => {
    expect(weightChange(entries, '2026-12-03', 30)).toEqual({ first: 83.5, last: 80, delta: -3.5, days: 3 })
    expect(weightChange(entries, '2026-12-03', 5)).toEqual({ first: 81, last: 80, delta: -1, days: 2 })
    expect(weightChange({ '2026-12-03': { weight: 80 } }, '2026-12-03', 30)).toBeNull()
  })
  it('آخر قيمة', () => { expect(latest(entries, 'weight', '2026-12-03')).toEqual({ iso: '2026-12-03', v: 80 }); expect(latest({}, 'weight', '2026-12-03')).toBeNull() })
})

describe('bmi', () => {
  it('يحسب ويصنّف', () => {
    expect(bmi(70, 175)).toEqual({ value: 22.9, label: 'طبيعي' })
    expect(bmi(90, 175).label).toBe('زيادة وزن')
    expect(bmi(110, 175).label).toBe('سمنة')
    expect(bmi(50, 175).label).toBe('أقل من الطبيعي')
  })
  it('بلا طول أو وزن لا شيء', () => { expect(bmi(70, 0)).toBeNull(); expect(bmi(0, 170)).toBeNull(); expect(bmi(undefined, 170)).toBeNull() })
})
