import { describe, it, expect } from 'vitest'
import { parseRates, fetchRates, isStale } from './fx.js'

const sample = { result: 'success', time_last_update_unix: 1796256151, rates: { SAR: 1, USD: 0.266667, EUR: 0.245844, KWD: 0.082876, EGP: 14.400714, AED: 0.979333 } }
const CODES = ['SAR', 'USD', 'EUR', 'KWD', 'EGP', 'AED', 'JOD']

describe('parseRates', () => {
  it('يحوّل «وحدة لكل ريال» إلى «ريال لكل وحدة»', () => {
    const { rates } = parseRates(sample, CODES)
    expect(rates.USD).toBeCloseTo(3.75, 2)
    expect(rates.KWD).toBeCloseTo(12.067, 2)
    expect(rates.EGP).toBeCloseTo(0.0694, 3)
    expect(rates.SAR).toBeUndefined()
  })
  it('يتجاوز العملات الناقصة ولا يختلق قيمًا', () => {
    const { rates } = parseRates(sample, CODES)
    expect('JOD' in rates).toBe(false)
  })
  it('يقرأ وقت تحديث المصدر', () => {
    expect(parseRates(sample, CODES).sourceUpdatedAt).toMatch(/^2026-/)
  })
  it('يرفض الاستجابة الفاسدة', () => {
    expect(() => parseRates(null, CODES)).toThrow()
    expect(() => parseRates({ result: 'error' }, CODES)).toThrow()
    expect(() => parseRates({ result: 'success', rates: { USD: 0 } }, ['USD'])).toThrow()
    expect(() => parseRates({ result: 'success', rates: { USD: 'x' } }, ['USD'])).toThrow()
  })
})

describe('fetchRates', () => {
  it('ينجح مع استجابة سليمة', async () => {
    const f = async () => ({ ok: true, json: async () => sample })
    expect((await fetchRates(CODES, f)).rates.EUR).toBeCloseTo(4.0676, 3)
  })
  it('رسالة عربية عند انقطاع الاتصال', async () => {
    await expect(fetchRates(CODES, async () => { throw new TypeError('x') })).rejects.toThrow('تعذّر الاتصال')
  })
  it('رسالة عربية عند خطأ الخادم', async () => {
    await expect(fetchRates(CODES, async () => ({ ok: false, status: 503 }))).rejects.toThrow('لا يستجيب')
  })
})

describe('isStale', () => {
  it('قديم بعد ٢٤ ساعة أو بلا بيانات', () => {
    const now = Date.parse('2026-12-03T12:00:00Z')
    expect(isStale(null, now)).toBe(true)
    expect(isStale({ fetchedAt: '2026-12-03T00:00:00Z' }, now)).toBe(false)
    expect(isStale({ fetchedAt: '2026-12-02T11:00:00Z' }, now)).toBe(true)
    expect(isStale({ fetchedAt: 'bad' }, now)).toBe(true)
  })
})
