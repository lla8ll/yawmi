import { useEffect, useRef, useState } from 'react'
import { FileUp, Mic, MicOff } from 'lucide-react'
import { Sheet, Button, Textarea } from '../../components/ui.jsx'
import { formatCount } from '../../core/plural.js'
import { dictationSupported, startDictation, appendSpoken } from '../../core/dictation.js'
import { ACCENT } from './store.js'
import { parseDhikrFile, excludeExisting } from './dhikrImport.js'

const MAX_FILE = 1024 * 1024

/** زر + نافذة معاينة لاستيراد الأذكار من ملف .txt / .json / .csv */
export function DhikrFileImport({ existing, onImport }) {
  const input = useRef(null)
  const [prev, setPrev] = useState(null) // { fresh, duplicates, rejected, truncated }
  const [error, setError] = useState('')
  const pick = async (ev) => {
    const f = ev.target.files?.[0]
    ev.target.value = ''
    if (!f) return
    setError('')
    if (f.size > MAX_FILE) { setError('الملف كبير جدًا (الحد ١ ميغابايت).'); return }
    const { items, rejected, truncated } = parseDhikrFile(await f.text())
    if (!items.length) { setError('لم نجد أذكارًا صالحة في الملف. اكتب كل ذكر في سطر، ويمكنك إضافة العدد بعد « | » مثل: سبحان الله | 33'); return }
    const { fresh, duplicates } = excludeExisting(items, existing)
    if (!fresh.length) { setError('كل هذه الأذكار موجودة عندك مسبقًا.'); return }
    setPrev({ fresh, duplicates, rejected, truncated })
  }
  const close = () => setPrev(null)
  return (
    <>
      <Button variant="soft" onClick={() => input.current?.click()} data-testid="dhikr-file-btn"><FileUp size={16} />من ملف</Button>
      <input ref={input} type="file" accept=".txt,.csv,.json,text/plain,text/csv,application/json" className="sr-only" data-testid="dhikr-file" onChange={pick} />
      {error && <p className="basis-full text-sm text-red-700 mt-2" role="alert">{error}</p>}
      <Sheet open={!!prev} onClose={close} title="استيراد الأذكار من ملف"
        footer={<Button className="w-full" style={{ background: ACCENT }} data-testid="dhikr-import-confirm" onClick={() => { onImport(prev.fresh); close() }}>استيراد {formatCount(prev?.fresh.length || 0, 'dhikr')}</Button>}>
        {prev && (<>
          <p className="text-xs text-ink/60 mb-2">{prev.duplicates ? `استُبعد ${formatCount(prev.duplicates, 'dhikr')} موجودة عندك. ` : ''}{prev.rejected ? `أُهمل ${formatCount(prev.rejected, 'record')} غير صالح. ` : ''}{prev.truncated ? `اقتُصر على أول ٢٠٠ ذكر. ` : ''}راجع القائمة قبل الاستيراد:</p>
          <ul className="space-y-1.5 max-h-72 overflow-y-auto">
            {prev.fresh.map((d, i) => <li key={i} className="rounded-xl bg-white border border-sand-100 p-2 text-sm flex gap-2"><span className="flex-1">{d.text}</span><span className="text-ink/50 shrink-0" dir="ltr">×{d.count}</span></li>)}
          </ul>
        </>)}
      </Sheet>
    </>
  )
}

/** حقل نص مع زر إملاء صوتي (يظهر فقط إن دعمه المتصفح) */
export function DictatedTextarea({ value, onChange }) {
  const [live, setLive] = useState(false)
  const [interim, setInterim] = useState('')
  const [err, setErr] = useState('')
  const h = useRef(null)
  useEffect(() => () => h.current?.stop(), [])
  const stop = () => { h.current?.stop(); h.current = null; setLive(false); setInterim('') }
  const toggle = () => {
    if (live) { stop(); return }
    setErr('')
    h.current = startDictation({
      onInterim: setInterim,
      onFinal: (t) => { setInterim(''); onChange(appendSpoken(value, t)) },
      onEnd: () => { setLive(false); setInterim(''); h.current = null },
      onError: (m) => { setErr(m); setLive(false); setInterim('') },
    })
    setLive(!!h.current)
  }
  return (
    <div>
      <Textarea value={interim ? appendSpoken(value, interim) : value} onChange={(e) => onChange(e.target.value)} />
      {dictationSupported()
        ? <Button type="button" size="sm" variant={live ? 'primary' : 'soft'} className="mt-2" onClick={toggle} data-testid="dhikr-dictate">{live ? <><MicOff size={15} />إيقاف الإملاء</> : <><Mic size={15} />إملاء بالصوت</>}</Button>
        : <p className="text-[11px] text-ink/50 mt-1.5">الإملاء الصوتي غير متاح في هذا المتصفح — اكتب الذكر أو استورده من ملف.</p>}
      {live && <p className="text-xs text-emerald-800 mt-1" role="status">أنصت إليك… تحدّث بالذكر ثم توقف.</p>}
      {err && <p className="text-xs text-red-700 mt-1" role="alert">{err}</p>}
    </div>
  )
}
