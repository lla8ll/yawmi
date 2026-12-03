import { describe, it, expect } from 'vitest'
import { formatCount, unitWord, formatDays, PLURAL_UNITS } from './plural.js'

describe('formatCount — الأيام', () => {
  it.each([
    [1, 'يوم واحد'], [2, 'يومان'], [3, '3 أيام'], [7, '7 أيام'], [10, '10 أيام'],
    [11, '11 يومًا'], [12, '12 يومًا'], [30, '30 يومًا'], [99, '99 يومًا'], [100, '100 يومًا'], [1653, '1,653 يومًا'], [0, '0 أيام'],
  ])('%i → %s', (n, out) => expect(formatCount(n, 'day')).toBe(out))

  it('يستخدم يومين في حالة الجر والنصب', () => {
    expect(formatCount(2, 'day', { oblique: true })).toBe('يومين')
    expect(formatCount(5, 'day', { oblique: true })).toBe('5 أيام')
    expect(formatCount(1, 'day', { oblique: true })).toBe('يوم واحد')
  })
  it('يأخذ القيمة المطلقة ويتجاهل غير الأرقام', () => {
    expect(formatCount(-5, 'day')).toBe('5 أيام')
    expect(formatCount(NaN, 'day')).toBe('0 أيام')
    expect(formatDays(2)).toBe('يومان')
  })
})

describe('formatCount — وحدات أخرى', () => {
  it.each([
    ['hour', 1, 'ساعة واحدة'], ['hour', 2, 'ساعتان'], ['hour', 5, '5 ساعات'], ['hour', 11, '11 ساعة'],
    ['month', 1, 'شهر واحد'], ['month', 2, 'شهران'], ['month', 6, '6 أشهر'], ['month', 12, '12 شهرًا'],
    ['year', 1, 'سنة واحدة'], ['year', 2, 'سنتان'], ['year', 3, '3 سنوات'], ['year', 15, '15 سنة'],
    ['minute', 2, 'دقيقتان'], ['minute', 45, '45 دقيقة'],
    ['page', 1, 'صفحة واحدة'], ['page', 4, '4 صفحات'], ['page', 20, '20 صفحة'],
    ['time', 2, 'مرتان'], ['time', 3, '3 مرات'], ['time', 12, '12 مرة'],
    ['record', 1, 'سجل واحد'], ['file', 2, 'ملفان'], ['file', 14, '14 ملفًّا'],
  ])('%s %i → %s', (u, n, out) => expect(formatCount(n, u)).toBe(out))

  it('الصيغة المثناة في الجر', () => {
    expect(formatCount(2, 'month', { oblique: true })).toBe('شهرين')
    expect(formatCount(2, 'year', { oblique: true })).toBe('سنتين')
    expect(formatCount(2, 'hour', { oblique: true })).toBe('ساعتين')
  })
  it('كل وحدة معرّفة تعمل بكل الأعداد', () => {
    for (const u of PLURAL_UNITS) for (const n of [0, 1, 2, 3, 10, 11, 100]) expect(formatCount(n, u)).toMatch(/\S/)
  })
  it('وحدة غير معروفة تُرمى', () => expect(() => formatCount(1, 'x')).toThrow())
})

describe('formatCount — وحدات v1.4', () => {
  it('جهة اتصال', () => {
    expect([1, 2, 5, 12].map((n) => formatCount(n, 'contact'))).toEqual(['جهة اتصال واحدة', 'جهتا اتصال', '5 جهات اتصال', '12 جهة اتصال'])
    expect(formatCount(2, 'contact', { oblique: true })).toBe('جهتي اتصال')
  })
  it('ليلة', () => { expect([1, 2, 3, 11].map((n) => formatCount(n, 'night'))).toEqual(['ليلة واحدة', 'ليلتان', '3 ليالٍ', '11 ليلة']); expect(unitWord(2, 'night')).toBe('ليلتان') })
  it('ركعة', () => { expect([1, 2, 8, 20].map((n) => formatCount(n, 'rakah'))).toEqual(['ركعة واحدة', 'ركعتان', '8 ركعات', '20 ركعة']) })
  it('خطوة', () => { expect([1, 2, 5, 8000].map((n) => formatCount(n, 'step'))).toEqual(['خطوة واحدة', 'خطوتان', '5 خطوات', '8,000 خطوة']) })
})

describe('unitWord — الكلمة وحدها', () => {
  it.each([[1, 'يوم'], [2, 'يومان'], [3, 'أيام'], [10, 'أيام'], [11, 'يومًا'], [40, 'يومًا']])('%i → %s', (n, w) => expect(unitWord(n, 'day')).toBe(w))
  it('الجر', () => expect(unitWord(2, 'day', { oblique: true })).toBe('يومين'))
  it('يقبل السالب', () => expect(unitWord(-3, 'day')).toBe('أيام'))
})
