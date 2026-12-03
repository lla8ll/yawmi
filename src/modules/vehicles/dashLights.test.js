import { describe, it, expect } from 'vitest'
import { LIGHTS, LEVELS, lightsFor, decodeObd, COMMON_CODES } from './dashLights.js'

describe('LIGHTS', () => {
  it('كل لمبة مكتملة بمعرّف فريد ومستوى صالح', () => {
    const ids = new Set()
    for (const l of LIGHTS) {
      expect(ids.has(l.id)).toBe(false); ids.add(l.id)
      expect(LEVELS[l.level], l.id).toBeTruthy()
      for (const k of ['name', 'meaning', 'action', 'icon']) expect(String(l[k]).length, `${l.id}.${k}`).toBeGreaterThan(2)
      expect(l.types.length).toBeGreaterThan(0)
    }
  })
  it('الأحمر أولًا في الترتيب', () => {
    const car = lightsFor('car')
    expect(car[0].level).toBe('red')
    const firstNonRed = car.findIndex((l) => l.level !== 'red')
    expect(car.slice(firstNonRed).every((l) => l.level !== 'red')).toBe(true)
  })
  it('الدراجة النارية لا ترى لمبات السيارة الخاصة وتنفرد بالركيزة', () => {
    const moto = lightsFor('moto').map((l) => l.id)
    expect(moto).toContain('sidestand'); expect(moto).not.toContain('airbag'); expect(moto).not.toContain('dpf')
    expect(lightsFor('car').map((l) => l.id)).not.toContain('sidestand')
  })
})

describe('decodeObd', () => {
  it('يفكّ كودًا معروفًا', () => {
    const r = decodeObd('p0420')
    expect(r.valid).toBe(true); expect(r.code).toBe('P0420'); expect(r.system).toMatch(/المحرك/); expect(r.scope).toMatch(/عام/)
    expect(r.subsystem).toMatch(/الانبعاثات/); expect(r.known).toMatch(/المحول الحفاز/)
  })
  it('كود الشركة المصنّعة بلا وصف عام', () => {
    const r = decodeObd('P1234')
    expect(r.valid).toBe(true); expect(r.manufacturer).toBe(true); expect(r.known).toBeUndefined()
  })
  it('أنظمة B/C/U وإزالة المسافات والشرطات', () => {
    expect(decodeObd(' u0100 ').system).toMatch(/الاتصال/); expect(decodeObd('c-0035').system).toMatch(/الشاسيه/); expect(decodeObd('B 0001').system).toMatch(/هيكل/)
    expect(decodeObd('P-0 3 0 1').subsystem).toMatch(/الاحتراق|الإشعال/)
  })
  it('الصيغ الخاطئة', () => {
    for (const bad of ['X0100', 'P4000', 'P01', 'P0GGG', '12345', 'P03000']) expect(decodeObd(bad).valid, bad).toBe(false)
    expect(decodeObd('').error).toBe(''); expect(decodeObd(null).valid).toBe(false)
  })
  it('كل الأكواد الشائعة تمر بالفك', () => { for (const c of Object.keys(COMMON_CODES)) expect(decodeObd(c).known, c).toBe(COMMON_CODES[c]) })
})
