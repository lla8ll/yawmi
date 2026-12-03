import { describe, it, expect, afterEach, vi } from 'vitest'
import { dictationSupported, startDictation, dictationError, appendSpoken } from './dictation.js'

afterEach(() => { delete globalThis.webkitSpeechRecognition; delete globalThis.SpeechRecognition })

class FakeSR {
  static last
  constructor() { FakeSR.last = this }
  start() { this.started = true }
  stop() { this.stopped = true; this.onend?.() }
}

describe('dictation', () => {
  it('يكتشف الدعم', () => {
    expect(dictationSupported()).toBe(false)
    globalThis.webkitSpeechRecognition = FakeSR
    expect(dictationSupported()).toBe(true)
  })
  it('يعيد null مع رسالة عربية حين لا يوجد دعم', () => {
    const onError = vi.fn()
    expect(startDictation({ onError })).toBeNull()
    expect(onError.mock.calls[0][0]).toMatch(/غير مدعوم/)
  })
  it('يفرّق بين النتيجة المؤقتة والنهائية ويضبط اللغة العربية', () => {
    globalThis.SpeechRecognition = FakeSR
    const onInterim = vi.fn(); const onFinal = vi.fn(); const onEnd = vi.fn()
    const h = startDictation({ onInterim, onFinal, onEnd })
    const r = FakeSR.last
    expect(r.lang).toBe('ar-SA'); expect(r.started).toBe(true)
    r.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: 'سبحان' }], { isFinal: false })] })
    r.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: 'سبحان الله' }], { isFinal: true })] })
    expect(onInterim).toHaveBeenCalledWith('سبحان'); expect(onFinal).toHaveBeenCalledWith('سبحان الله')
    h.stop(); expect(onEnd).toHaveBeenCalled()
  })
  it('يترجم أخطاء المتصفح', () => {
    expect(dictationError('not-allowed')).toMatch(/الميكروفون/)
    expect(dictationError('weird')).toMatch(/تعذّر/)
    globalThis.SpeechRecognition = FakeSR
    const onError = vi.fn()
    startDictation({ onError }); FakeSR.last.onerror({ error: 'network' })
    expect(onError.mock.calls[0][0]).toMatch(/اتصال/)
  })
  it('appendSpoken يضيف بمسافة واحدة', () => {
    expect(appendSpoken('', ' أ ')).toBe('أ'); expect(appendSpoken('أ', 'ب')).toBe('أ ب'); expect(appendSpoken('أ', '')).toBe('أ')
  })
})
