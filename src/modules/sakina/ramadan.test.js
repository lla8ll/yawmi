import { describe, it, expect } from 'vitest'
import { ramadanYearFor, ramadanSpan, ramadanStatus, tonightNumber, lastTenNights, ramadanStats, ramadanIcsEvents } from './ramadan.js'

describe('ramadanSpan (أم القرى)', () => {
  it('رمضان ١٤٤٨ يبدأ ٨ فبراير ٢٠٢٧', () => {
    const s = ramadanSpan(1448)
    expect(s.start).toBe('2027-02-08')
    expect([29, 30]).toContain(s.length)
    expect(s.end).toBe(new Date(Date.UTC(2027, 1, 8 + s.length - 1)).toISOString().slice(0, 10))
  })
  it('رمضان ١٤٤٧ يبدأ ١٨ فبراير ٢٠٢٦', () => { expect(ramadanSpan(1447).start).toBe('2026-02-18') })
})

describe('ramadanYearFor / ramadanStatus', () => {
  it('قبل رمضان: عدّاد الأيام للسنة القادمة', () => {
    expect(ramadanYearFor('2026-12-03')).toBe(1448)
    const st = ramadanStatus('2027-02-01')
    expect(st.phase).toBe('before'); expect(st.daysToStart).toBe(7); expect(st.day).toBe(0)
  })
  it('أثناء رمضان: اليوم والمتبقي والعشر الأواخر', () => {
    const first = ramadanStatus('2027-02-08')
    expect(first.phase).toBe('during'); expect(first.day).toBe(1); expect(first.lastTen).toBe(false)
    const d21 = ramadanStatus('2027-02-28')
    expect(d21.day).toBe(21); expect(d21.lastTen).toBe(true)
    expect(ramadanStatus('2027-02-27').lastTen).toBe(false)
  })
  it('بعد رمضان ينتقل للعام التالي', () => {
    const st = ramadanStatus('2027-04-01')
    expect(st.phase).toBe('before'); expect(st.y).toBe(1449); expect(st.daysToStart).toBeGreaterThan(300)
  })
})

describe('tonightNumber', () => {
  it('بعد المغرب تنتقل الليلة لليوم التالي', () => {
    const st = ramadanStatus('2027-02-10') // اليوم ٣
    expect(tonightNumber(st, false)).toBe(3)
    expect(tonightNumber(st, true)).toBe(4)
  })
  it('ليلة العيد خارج الشهر، وخارج رمضان null', () => {
    const last = ramadanStatus(ramadanSpan(1448).end)
    expect(tonightNumber(last, false)).toBe(last.length)
    expect(tonightNumber(last, true)).toBeNull()
    expect(tonightNumber(ramadanStatus('2027-01-01'), true)).toBeNull()
  })
})

describe('lastTenNights', () => {
  it('٢١–٣٠ مع الوتر', () => {
    const n = lastTenNights(30)
    expect(n).toHaveLength(10); expect(n.filter((x) => x.odd).map((x) => x.n)).toEqual([21, 23, 25, 27, 29])
  })
  it('شهر ٢٩ يومًا ينتهي بالليلة ٢٩', () => {
    const n = lastTenNights(29)
    expect(n).toHaveLength(9); expect(n.at(-1).n).toBe(29)
  })
})

describe('ramadanStats', () => {
  const span = { start: '2027-02-08', length: 30 }
  it('يعدّ التراويح والركعات والقيام والاعتكاف والصيام ضمن الشهر فقط', () => {
    const data = { nights: { 1: { tarawih: 8 }, 2: { tarawih: 20, qiyam: false }, 3: { tarawih: 0 }, 25: { qiyam: true, itikaf: true }, 99: { tarawih: 8 } } }
    const log = { '2027-02-08': { fasted: true }, '2027-02-09': { fasted: true }, '2027-02-07': { fasted: true }, '2027-03-10': { fasted: true } }
    expect(ramadanStats(data, span, log)).toEqual({ tarawih: 2, rakaat: 28, qiyam: 1, itikaf: 1, fasted: 2 })
  })
  it('بيانات فارغة', () => { expect(ramadanStats(undefined, span, undefined)).toEqual({ tarawih: 0, rakaat: 0, qiyam: 0, itikaf: 0, fasted: 0 }) })
})

describe('ramadanIcsEvents', () => {
  it('حدثان لكل يوم', () => {
    const span = ramadanSpan(1448)
    const ev = ramadanIcsEvents(span, () => ({ fajr: new Date('2027-02-08T02:00:00Z'), maghrib: new Date('2027-02-08T14:30:00Z') }))
    expect(ev).toHaveLength(span.length * 2)
    expect(ev[0].title).toMatch(/الإمساك/); expect(ev[1].alarmsMinutes).toEqual([10])
  })
})
