import { useEffect, useState } from 'react'
import { Moon, Footprints, Scale, Save, Wand2 } from 'lucide-react'
import { Card, Button, Field, Input, Toast } from '../../components/ui.jsx'
import { fmtShortDate, todayISO } from '../../core/format.js'
import { useStore } from '../../core/storage.js'
import { formatCount } from '../../core/plural.js'
import { ACCENT, NS, useSettings } from './store.js'
import { DEFAULT_GOALS, parseField, hoursBetween, series, average, weightChange, bmi, latest } from './health.js'

export const useHealth = () => {
  const [h, set] = useStore(NS, 'health', { entries: {}, goals: DEFAULT_GOALS, height: '' })
  return [{ entries: {}, goals: DEFAULT_GOALS, height: '', ...h }, set]
}

function Bars({ points, goal, color, label, fmt = (v) => v }) {
  const vals = points.map((p) => p.v || 0)
  const max = Math.max(goal || 0, ...vals, 1) * 1.1
  const W = 280; const H = 64; const bw = W / points.length
  return (
    <svg viewBox={`0 0 ${W} ${H + 14}`} className="w-full" role="img" aria-label={label}>
      {goal ? <line x1="0" x2={W} y1={H - (goal / max) * H} y2={H - (goal / max) * H} stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1" /> : null}
      {points.map((p, i) => {
        const h = p.v ? Math.max(2, (p.v / max) * H) : 0
        return <g key={p.iso}><rect x={i * bw + 2} y={H - h} width={bw - 4} height={h} rx="3" fill={p.v ? color : '#e5e7eb'} opacity={p.v ? 1 : 0.5}><title>{`${p.iso}: ${p.v == null ? '—' : fmt(p.v)}`}</title></rect>
          {(i === 0 || i === points.length - 1) && <text x={i * bw + bw / 2} y={H + 11} fontSize="8" textAnchor="middle" fill="#64748b">{p.iso.slice(5)}</text>}</g>
      })}
    </svg>
  )
}

function Line({ points, color, label }) {
  const pts = points.map((p, i) => ({ ...p, i })).filter((p) => p.v != null)
  if (pts.length < 2) return <p className="text-xs text-ink/50 text-center py-3">سجّل وزنك مرتين على الأقل لرؤية الخط.</p>
  const W = 280; const H = 64
  const lo = Math.min(...pts.map((p) => p.v)); const hi = Math.max(...pts.map((p) => p.v)); const span = Math.max(hi - lo, 1)
  const x = (i) => 6 + (i / (points.length - 1)) * (W - 12)
  const y = (v) => 6 + (1 - (v - lo) / span) * (H - 12)
  return (
    <svg viewBox={`0 0 ${W} ${H + 14}`} className="w-full" role="img" aria-label={label}>
      <polyline fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" points={pts.map((p) => `${x(p.i)},${y(p.v)}`).join(' ')} />
      {pts.map((p) => <circle key={p.iso} cx={x(p.i)} cy={y(p.v)} r="3" fill={color}><title>{`${p.iso}: ${p.v}`}</title></circle>)}
      <text x="4" y={H + 11} fontSize="8" fill="#64748b">{pts[0].iso.slice(5)}</text>
      <text x={W - 4} y={H + 11} fontSize="8" textAnchor="end" fill="#64748b">{pts.at(-1).iso.slice(5)}</text>
    </svg>
  )
}

export default function HealthSection() {
  const [h, setH] = useHealth()
  const [s] = useSettings()
  const [date, setDate] = useState(todayISO())
  const cur = h.entries[date] || {}
  const [f, setF] = useState({ sleep: '', steps: '', weight: '' })
  const [errs, setErrs] = useState({})
  const [toast, setToast] = useState('')
  useEffect(() => { setF({ sleep: cur.sleep ?? '', steps: cur.steps ?? '', weight: cur.weight ?? '' }); setErrs({}) }, [date]) // eslint-disable-line react-hooks/exhaustive-deps
  const today = todayISO()
  const save = () => {
    const out = {}; const e = {}
    for (const k of ['sleep', 'steps', 'weight']) { const r = parseField(k, f[k]); if (!r.ok) e[k] = r.error; else out[k] = r.value }
    setErrs(e)
    if (Object.keys(e).length) return
    setH((x) => {
      const entries = { ...x.entries }
      const merged = { ...(entries[date] || {}), ...out }
      for (const k of Object.keys(merged)) if (merged[k] == null) delete merged[k]
      if (Object.keys(merged).length) entries[date] = merged; else delete entries[date]
      return { ...x, entries }
    })
    setToast('تم حفظ قياساتك على جهازك')
  }
  const fromSettings = () => { const v = hoursBetween(s.sleepFrom, s.sleepTo); if (v != null) setF((x) => ({ ...x, sleep: v })) }
  const setHeight = (v) => { const r = parseField('height', v); setH((x) => ({ ...x, height: r.ok && r.value ? r.value : '' })); setErrs((e) => ({ ...e, height: r.ok ? '' : r.error })) }
  const setGoal = (k, v) => setH((x) => ({ ...x, goals: { ...x.goals, [k]: Math.max(0, +v || 0) } }))

  const steps = series(h.entries, 'steps', today, 14)
  const sleep = series(h.entries, 'sleep', today, 14)
  const weight = series(h.entries, 'weight', today, 30)
  const wch = weightChange(h.entries, today, 30)
  const lastW = latest(h.entries, 'weight', today)
  const b = h.height && lastW ? bmi(lastW.v, +h.height) : null
  const avgSteps = average(steps); const avgSleep = average(sleep)
  return (
    <div data-testid="health-section">
      <Card className="p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <p className="font-extrabold">قياسات {date === today ? 'اليوم' : fmtShortDate(date)}</p>
          <Input type="date" max={today} className="!w-40 !h-9" aria-label="تاريخ القياس" value={date} onChange={(e) => e.target.value && setDate(e.target.value > today ? today : e.target.value)} />
        </div>
        <Field label={<span className="flex items-center gap-1.5"><Moon size={14} />ساعات النوم</span>} hint={errs.sleep ? undefined : `هدفك ${formatCount(h.goals.sleep, 'hour')} أو أكثر`}>
          <div className="flex gap-2"><Input type="number" step="0.5" min="0" max="24" inputMode="decimal" value={f.sleep} onChange={(e) => setF({ ...f, sleep: e.target.value })} data-testid="health-sleep" />
            <Button type="button" variant="soft" size="sm" className="!h-11 shrink-0" onClick={fromSettings} title="من أوقات النوم في إعدادات القسم"><Wand2 size={14} />من أوقات نومي</Button></div>
          {errs.sleep && <span className="text-xs text-red-700" role="alert">{errs.sleep}</span>}
        </Field>
        <Field label={<span className="flex items-center gap-1.5"><Footprints size={14} />الخطوات</span>} hint={`هدفك ${h.goals.steps.toLocaleString('en-US')} خطوة — أدخلها من تطبيق الصحة في جوالك`}>
          <Input type="number" min="0" inputMode="numeric" value={f.steps} onChange={(e) => setF({ ...f, steps: e.target.value })} data-testid="health-steps" />
          {errs.steps && <span className="text-xs text-red-700" role="alert">{errs.steps}</span>}
        </Field>
        <Field label={<span className="flex items-center gap-1.5"><Scale size={14} />الوزن (كغ)</span>}>
          <Input type="number" step="0.1" min="0" inputMode="decimal" value={f.weight} onChange={(e) => setF({ ...f, weight: e.target.value })} data-testid="health-weight" />
          {errs.weight && <span className="text-xs text-red-700" role="alert">{errs.weight}</span>}
        </Field>
        <Button className="w-full" style={{ background: ACCENT }} onClick={save} data-testid="health-save"><Save size={16} />حفظ</Button>
        <p className="text-[11px] text-ink/50 mt-2">اترك الحقل فارغًا ثم احفظ لحذف قيمته. الإدخال يدوي لأن المتصفح لا يقرأ تطبيق «الصحة» تلقائيًا.</p>
      </Card>

      <Card className="p-4 mt-3">
        <div className="flex justify-between items-baseline"><p className="font-extrabold">الخطوات (١٤ يومًا)</p><span className="text-xs text-ink/55" data-testid="health-avg-steps">{avgSteps != null ? `المتوسط ${Math.round(avgSteps).toLocaleString('en-US')}` : 'لا قياسات بعد'}</span></div>
        <Bars points={steps} goal={h.goals.steps} color="#0d9488" label="الخطوات في آخر ١٤ يومًا" fmt={(v) => v.toLocaleString('en-US')} />
        <div className="flex justify-between items-baseline mt-4"><p className="font-extrabold">النوم (١٤ يومًا)</p><span className="text-xs text-ink/55" data-testid="health-avg-sleep">{avgSleep != null ? `المتوسط ${formatCount(avgSleep % 1 ? avgSleep : Math.round(avgSleep), 'hour')}` : 'لا قياسات بعد'}</span></div>
        <Bars points={sleep} goal={h.goals.sleep} color="#6366f1" label="ساعات النوم في آخر ١٤ يومًا" fmt={(v) => `${v} س`} />
        <div className="flex justify-between items-baseline mt-4"><p className="font-extrabold">الوزن (٣٠ يومًا)</p>
          <span className="text-xs text-ink/55" data-testid="health-weight-change">{wch ? `${wch.delta > 0 ? '+' : wch.delta < 0 ? '−' : ''}${Math.abs(wch.delta)} كغ منذ أول قياس` : lastW ? `آخر قياس ${lastW.v} كغ` : 'لا قياسات بعد'}</span></div>
        <Line points={weight} color="#b45309" label="الوزن في آخر ٣٠ يومًا" />
      </Card>

      <Card className="p-4 mt-3">
        <p className="font-extrabold mb-2">أهدافي</p>
        <div className="grid grid-cols-3 gap-2">
          <Field label="خطوات يوميًا"><Input type="number" min="0" inputMode="numeric" value={h.goals.steps} onChange={(e) => setGoal('steps', e.target.value)} /></Field>
          <Field label="ساعات النوم"><Input type="number" step="0.5" min="0" max="24" inputMode="decimal" value={h.goals.sleep} onChange={(e) => setGoal('sleep', e.target.value)} /></Field>
          <Field label="الطول (سم)"><Input type="number" min="0" inputMode="numeric" defaultValue={h.height} onBlur={(e) => setHeight(e.target.value)} data-testid="health-height" /></Field>
        </div>
        {errs.height && <p className="text-xs text-red-700" role="alert">{errs.height}</p>}
        {b && <p className="text-sm mt-1" data-testid="health-bmi">مؤشر كتلة الجسم: <b>{b.value}</b> — {b.label}. <span className="text-xs text-ink/50">إرشادي (تصنيف منظمة الصحة العالمية) وليس تشخيصًا.</span></p>}
      </Card>
      <Toast message={toast} onDone={() => setToast('')} />
    </div>
  )
}
