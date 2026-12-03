import { describe, it, expect } from 'vitest'
import { parseVCards, normalizePhone, dedupeContacts, phoneKey } from './contacts.js'

const IPHONE = `BEGIN:VCARD
VERSION:3.0
N:العتيبي;أحمد;;;
FN:أحمد العتيبي
item1.TEL;type=pref:+966 50 123 4567
item1.X-ABLabel:جوال
END:VCARD
BEGIN:VCARD
VERSION:3.0
FN:سارة
TEL;TYPE=HOME,VOICE:011-222-3333
TEL;TYPE=CELL,VOICE:0555 000 111
END:VCARD
BEGIN:VCARD
VERSION:3.0
N:الشمري;;;;
END:VCARD
BEGIN:VCARD
VERSION:4.0
FN:بلا رقم
END:VCARD`

describe('normalizePhone', () => {
  it('ينظّف الفواصل ويحوّل الأرقام العربية ويحافظ على +', () => {
    expect(normalizePhone('+966 50 123-4567')).toBe('+966501234567')
    expect(normalizePhone('٠٥٥٥ ٠٠٠ ١١١')).toBe('0555000111')
    expect(normalizePhone('00966501234567')).toBe('+966501234567')
    expect(normalizePhone('12')).toBe('')
    expect(normalizePhone('')).toBe('')
  })
  it('مفتاح المقارنة يتجاهل الصفر البادئ ورمز الدولة', () => {
    expect(phoneKey('0501234567')).toBe(phoneKey('+966 50 123 4567'))
  })
})

describe('parseVCards', () => {
  it('يقرأ vCard آيفون ويفضّل الجوال (CELL)', () => {
    const r = parseVCards(IPHONE)
    expect(r).toEqual([
      { name: 'أحمد العتيبي', phone: '+966501234567' },
      { name: 'سارة', phone: '0555000111' },
      { name: 'الشمري', phone: '' },
      { name: 'بلا رقم', phone: '' },
    ])
  })
  it('يفكّ الأسطر المطوية ونهايات CRLF', () => {
    const t = 'BEGIN:VCARD\r\nFN:اسم طويل\r\n  جدًا\r\nTEL:0500000000\r\nEND:VCARD\r\n'
    expect(parseVCards(t)[0].name).toBe('اسم طويل جدًا')
  })
  it('يفك ترميز QUOTED-PRINTABLE بـ UTF-8', () => {
    const t = 'BEGIN:VCARD\nVERSION:2.1\nFN;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:=D8=B3=D8=A7=D8=B1=D8=A9\nTEL;CELL:0501112222\nEND:VCARD'
    expect(parseVCards(t)).toEqual([{ name: 'سارة', phone: '0501112222' }])
  })
  it('يفك QP متعدد الأسطر', () => {
    const t = 'BEGIN:VCARD\nFN;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:=D8=B3=D8=\n=A7=D8=B1=D8=A9\nEND:VCARD'
    expect(parseVCards(t)[0].name).toBe('سارة')
  })
  it('مدخلات فاسدة لا تكسر', () => {
    expect(parseVCards('')).toEqual([])
    expect(parseVCards(null)).toEqual([])
    expect(parseVCards('hello world')).toEqual([])
  })
})

describe('dedupeContacts', () => {
  it('يستبعد الموجود والمكرر داخل الملف', () => {
    const existing = [{ name: 'أمي', phone: '0501234567' }, { name: 'خالي', phone: '' }]
    const incoming = [
      { name: 'أحمد', phone: '+966501234567' }, // مكرر برقم
      { name: 'خالي', phone: '' }, // مكرر باسم بلا رقم
      { name: 'نورة', phone: '0560000000' },
      { name: 'نورة (نسخة)', phone: '+966 56 000 0000' }, // مكرر داخل الملف
    ]
    const { fresh, skipped } = dedupeContacts(incoming, existing)
    expect(fresh.map((c) => c.name)).toEqual(['نورة'])
    expect(skipped).toBe(3)
  })
})
