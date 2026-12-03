// إملاء صوتي عبر Web Speech API (إن وُجد) — يحوّل الكلام إلى نص عربي داخل حقل.
// لا يحتاج مفتاحًا؛ جودة النتيجة وموضع المعالجة يحددهما المتصفح/النظام. نص فقط، لا يُحفظ أي تسجيل.
const ctor = () => (typeof globalThis !== 'undefined' ? globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition : null)
export const dictationSupported = () => !!ctor()

const ERRORS = {
  'not-allowed': 'لم يُسمح بالميكروفون. فعّله من إعدادات المتصفح ثم أعد المحاولة.',
  'service-not-allowed': 'الإملاء الصوتي غير مسموح في هذا المتصفح.',
  'no-speech': 'لم نسمع صوتًا. حاول مرة أخرى وتحدّث بوضوح.',
  'audio-capture': 'لا يوجد ميكروفون متاح.',
  network: 'الإملاء الصوتي يحتاج اتصالًا بالإنترنت في متصفحك.',
}
export const dictationError = (code) => ERRORS[code] || 'تعذّر الإملاء الصوتي. اكتب النص يدويًا.'

/** يضيف جزءًا منطوقًا إلى النص الحالي بمسافة واحدة */
export const appendSpoken = (cur, spoken) => [String(cur || '').trim(), String(spoken || '').trim()].filter(Boolean).join(' ')

/**
 * يبدأ الإملاء. يعيد { stop } أو null إن لم يدعمه المتصفح.
 * onInterim(text) أثناء الكلام، onFinal(text) عند اكتمال جملة، onEnd()، onError(message)
 */
export function startDictation({ lang = 'ar-SA', onInterim, onFinal, onEnd, onError }) {
  const SR = ctor()
  if (!SR) { onError?.('الإملاء الصوتي غير مدعوم في هذا المتصفح. اكتب النص أو استورده من ملف.'); return null }
  const r = new SR()
  r.lang = lang; r.continuous = false; r.interimResults = true
  r.onresult = (e) => {
    let interim = ''; let final = ''
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const t = e.results[i][0]?.transcript || ''
      if (e.results[i].isFinal) final += t; else interim += t
    }
    if (interim) onInterim?.(interim)
    if (final) onFinal?.(final)
  }
  r.onerror = (e) => onError?.(dictationError(e?.error))
  r.onend = () => onEnd?.()
  try { r.start() } catch { onError?.(dictationError()); return null }
  return { stop: () => { try { r.stop() } catch { /* ignore */ } } }
}
