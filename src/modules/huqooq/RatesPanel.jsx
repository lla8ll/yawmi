import { useEffect, useRef, useState } from 'react'
import { RefreshCw, WifiOff, CheckCircle2 } from 'lucide-react'
import { Button, Field, Input, Checkbox } from '../../components/ui.jsx'
import { fmtDate } from '../../core/format.js'
import { CUR_LABEL, useRates, useRatesMeta } from './store.js'
import { fetchRates, isStale, FX_SOURCE } from './fx.js'

const CODES = Object.keys(CUR_LABEL)
const stamp = (iso) => (iso ? `${fmtDate(iso, { day: 'numeric', month: 'long' })} ${new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { hour: 'numeric', minute: '2-digit' }).format(new Date(iso))}` : '')

/** يحدّث الأسعار ويحفظها؛ يعيد { refresh, busy, error } */
export function useRatesRefresh() {
  const [rates, setRates] = useRates()
  const [meta, setMeta] = useRatesMeta()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const refresh = async () => {
    setBusy(true); setError('')
    try {
      const r = await fetchRates(CODES)
      setRates((cur) => ({ ...cur, ...r.rates }))
      setMeta((m) => ({ ...m, fetchedAt: new Date().toISOString(), sourceUpdatedAt: r.sourceUpdatedAt }))
      return true
    } catch (e) { setError(e.message || 'تعذّر التحديث'); return false } finally { setBusy(false) }
  }
  return { rates, setRates, meta, setMeta, refresh, busy, error }
}

/** تحديث تلقائي مرة يوميًا عند فتح الصفحة — فقط إن فعّله المستخدم وكان متصلًا */
export function useAutoRates() {
  const [meta] = useRatesMeta()
  const { refresh } = useRatesRefresh()
  const ran = useRef(false)
  useEffect(() => {
    if (ran.current || !meta.auto || !isStale(meta) || (typeof navigator !== 'undefined' && navigator.onLine === false)) return
    ran.current = true
    refresh()
  }, [meta.auto]) // eslint-disable-line react-hooks/exhaustive-deps
}

export default function RatesPanel() {
  const { rates, setRates, meta, setMeta, refresh, busy, error } = useRatesRefresh()
  const [done, setDone] = useState(false)
  return (
    <div>
      <div className="rounded-xl bg-emerald-50/60 border border-emerald-100 p-3 mb-3">
        <Button className="w-full" disabled={busy} onClick={async () => setDone(await refresh())} data-testid="fx-refresh"><RefreshCw size={16} className={busy ? 'animate-spin' : ''} />{busy ? 'جارٍ التحديث…' : 'تحديث الأسعار الآن من الإنترنت'}</Button>
        {error && <p className="text-xs text-red-700 mt-2 flex items-start gap-1.5" role="alert"><WifiOff size={14} className="mt-0.5 shrink-0" />{error}</p>}
        {done && !error && <p className="text-xs text-emerald-800 mt-2 flex items-center gap-1.5" role="status"><CheckCircle2 size={14} />تم التحديث وحُفظت الأسعار على جهازك.</p>}
        <p className="text-xs text-ink/60 mt-2" data-testid="fx-meta">
          {meta.fetchedAt ? `آخر تحديث ناجح: ${stamp(meta.fetchedAt)}${meta.sourceUpdatedAt ? ` (تاريخ بيانات المصدر: ${fmtDate(meta.sourceUpdatedAt, { day: 'numeric', month: 'long' })})` : ''}` : 'لم يُحدَّث بعد — الأسعار الحالية تقريبية.'}
        </p>
        <label className="flex items-center gap-2 text-sm mt-2"><Checkbox checked={!!meta.auto} onChange={(v) => setMeta((m) => ({ ...m, auto: v }))} label="تحديث تلقائي" />حدّث تلقائيًا مرة يوميًا عند فتح «حقوقي»</label>
      </div>
      <p className="text-xs text-ink/55 mb-2">الأسعار تُخزَّن على جهازك وتعمل دون اتصال، وتستطيع تعديل أي سعر يدويًا. لا يُرسَل إلى المصدر سوى طلب الأسعار نفسه — لا بياناتك.</p>
      {CODES.filter((c) => c !== 'SAR').map((c) => <Field key={c} label={`١ ${CUR_LABEL[c]} =`}><Input type="number" step="0.001" value={rates[c]} onChange={(ev) => setRates({ ...rates, [c]: +ev.target.value })} /></Field>)}
      <p className="text-[11px] text-ink/45 mt-2">مصدر التحديث: <a className="underline" href={FX_SOURCE.url} target="_blank" rel="noreferrer">{FX_SOURCE.name}</a> (أسعار إرشادية، وليست أسعار تحويل بنكية).</p>
    </div>
  )
}
