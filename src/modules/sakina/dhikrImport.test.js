import { describe, it, expect } from 'vitest'
import { parseDhikrFile, excludeExisting, MAX_COUNT, MAX_TEXT, MAX_ITEMS } from './dhikrImport.js'

describe('parseDhikrFile — نص', () => {
  it('يقبل الفواصل المختلفة والأرقام العربية', () => {
    const t = 'سبحان الله | 33\nالحمد لله × ٣٣\nالله أكبر x34\nلا إله إلا الله\nأستغفر الله،100\n'
    expect(parseDhikrFile(t).items).toEqual([
      { text: 'سبحان الله', count: 33 }, { text: 'الحمد لله', count: 33 }, { text: 'الله أكبر', count: 34 },
      { text: 'لا إله إلا الله', count: 1 }, { text: 'أستغفر الله', count: 100 },
    ])
  })
  it('يتجاهل الأسطر الفارغة ويزيل نقاط القوائم والعلامات', () => {
    const r = parseDhikrFile('\n- «سبحان الله» | 3\n\n• الحمد لله\n')
    expect(r.items).toEqual([{ text: 'سبحان الله', count: 3 }, { text: 'الحمد لله', count: 1 }])
    expect(r.rejected).toBe(0)
  })
  it('لا يبتلع رقمًا هو جزء من النص', () => {
    expect(parseDhikrFile('اللهم صل على محمد').items[0].count).toBe(1)
  })
  it('يقيّد العدّاد بين ١ و١٠٬٠٠٠', () => {
    expect(parseDhikrFile('أ | 0').items[0].count).toBe(1)
    expect(parseDhikrFile('أ | 99999').items[0].count).toBe(MAX_COUNT)
  })
  it('يستبعد المكرر ويهمل النص الطويل جدًا', () => {
    const r = parseDhikrFile(`أ | 1\nأ | 5\n${'ب'.repeat(MAX_TEXT + 1)}`)
    expect(r.items).toHaveLength(1)
    expect(r.rejected).toBe(1)
  })
  it('يحدّ عدد الأذكار في الاستيراد الواحد', () => {
    const t = Array.from({ length: MAX_ITEMS + 5 }, (_, i) => `ذكر ${i}`).join('\n')
    const r = parseDhikrFile(t)
    expect(r.items).toHaveLength(MAX_ITEMS)
    expect(r.truncated).toBe(5)
  })
})

describe('parseDhikrFile — JSON', () => {
  it('مصفوفة كائنات أو نصوص', () => {
    expect(parseDhikrFile('[{"text":"أ","count":3},"ب | 2",{"x":1}]')).toEqual({ items: [{ text: 'أ', count: 3 }, { text: 'ب', count: 2 }], rejected: 1, truncated: 0 })
  })
  it('JSON تالف يُعامل كنص عادي دون أن ينهار', () => {
    expect(() => parseDhikrFile('[{"text": "أ"')).not.toThrow()
  })
  it('ملف فارغ', () => { expect(parseDhikrFile('')).toEqual({ items: [], rejected: 0, truncated: 0 }); expect(parseDhikrFile(null).items).toEqual([]) })
})

describe('excludeExisting', () => {
  it('يستبعد ما عندك مسبقًا', () => {
    const r = excludeExisting([{ text: 'أ', count: 1 }, { text: 'ب', count: 1 }], [{ text: ' أ ' }])
    expect(r.fresh.map((x) => x.text)).toEqual(['ب'])
    expect(r.duplicates).toBe(1)
  })
})
