import { useCallback, useEffect, useRef, useState } from 'react'

const MIME_CANDIDATES = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/aac', 'audio/webm', 'audio/ogg;codecs=opus']
export const pickMime = () => (typeof MediaRecorder === 'undefined' ? '' : MIME_CANDIDATES.find((m) => MediaRecorder.isTypeSupported?.(m)) || '')
export const recordingSupported = () => typeof window !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined'
const SR = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null
export const speechToTextSupported = () => !!SR
export const ttsSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window

/**
 * تسجيل صوتي بـ MediaRecorder + (اختياري) تفريغ نصي بـ Web Speech API.
 * onDone({ blob, mime, duration, transcript })
 */
export function useRecorder({ transcribe = true, onDone }) {
  const [state, setState] = useState('idle') // idle | recording | error
  const [error, setError] = useState('')
  const [elapsed, setElapsed] = useState(0)
  const [liveText, setLiveText] = useState('')
  const rec = useRef(null)
  const chunks = useRef([])
  const stream = useRef(null)
  const sr = useRef(null)
  const finalText = useRef('')
  const started = useRef(0)
  const timer = useRef(null)
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  const cleanup = () => {
    clearInterval(timer.current)
    stream.current?.getTracks().forEach((t) => t.stop())
    stream.current = null
    try { sr.current?.stop() } catch { /* ignore */ }
    sr.current = null
  }
  useEffect(() => cleanup, [])

  const start = useCallback(async () => {
    setError('')
    if (!recordingSupported()) { setError('التسجيل الصوتي غير مدعوم في هذا المتصفح.'); setState('error'); return }
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch {
      setError('لم يُسمح بالوصول للميكروفون. فعّله من إعدادات المتصفح.'); setState('error'); return
    }
    const mime = pickMime()
    const r = new MediaRecorder(stream.current, mime ? { mimeType: mime } : undefined)
    chunks.current = []
    finalText.current = ''
    setLiveText('')
    r.ondataavailable = (e) => e.data?.size && chunks.current.push(e.data)
    r.onstop = () => {
      const type = r.mimeType || mime || 'audio/webm'
      const blob = new Blob(chunks.current, { type })
      const duration = Math.round((Date.now() - started.current) / 1000)
      const transcript = finalText.current.trim()
      cleanup()
      setState('idle'); setElapsed(0)
      if (blob.size > 0) doneRef.current?.({ blob, mime: type, duration, transcript })
    }
    rec.current = r
    r.start(250)
    started.current = Date.now()
    setState('recording')
    timer.current = setInterval(() => setElapsed(Math.round((Date.now() - started.current) / 1000)), 500)

    if (transcribe && SR) {
      try {
        const s = new SR()
        s.lang = 'ar-SA'
        s.continuous = true
        s.interimResults = true
        s.onresult = (ev) => {
          let interim = ''
          for (let i = ev.resultIndex; i < ev.results.length; i++) {
            const t = ev.results[i][0].transcript
            if (ev.results[i].isFinal) finalText.current += t + ' '
            else interim += t
          }
          setLiveText((finalText.current + interim).trim())
        }
        s.onerror = () => { /* التفريغ اختياري؛ التسجيل يستمر */ }
        s.start()
        sr.current = s
      } catch { /* not available */ }
    }
  }, [transcribe])

  const stop = useCallback(() => { if (rec.current?.state === 'recording') rec.current.stop() }, [])
  return { state, error, elapsed, liveText, start, stop }
}

export function speak(text) {
  if (!ttsSupported() || !text) return
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'ar-SA'
  const v = speechSynthesis.getVoices().find((x) => x.lang?.startsWith('ar'))
  if (v) u.voice = v
  speechSynthesis.speak(u)
}

export const fmtDur = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
