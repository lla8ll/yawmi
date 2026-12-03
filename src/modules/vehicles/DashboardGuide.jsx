import { useState } from 'react'
import { Droplets, Thermometer, OctagonAlert, BatteryCharging, ShieldAlert, UserRound, DoorOpen, Settings, AlertTriangle, Cog, Disc, CircleAlert, Waves, Fuel, Wind, Wrench, Snowflake, Lightbulb, ArrowLeftRight, CloudFog, Gauge, CircleDot, Search, Siren } from 'lucide-react'
import { Sheet, Tabs, Input, Card, Button, cx } from '../../components/ui.jsx'
import { LEVELS, lightsFor, decodeObd } from './dashLights.js'

const ICONS = { Droplets, Thermometer, OctagonAlert, BatteryCharging, ShieldAlert, UserRound, DoorOpen, Settings, AlertTriangle, Cog, Disc, CircleAlert, Waves, Fuel, Wind, Wrench, Snowflake, Lightbulb, ArrowLeftRight, CloudFog, Gauge, CircleDot }
const FILTERS = [{ id: 'all', label: 'الكل' }, { id: 'red', label: 'أحمر' }, { id: 'amber', label: 'برتقالي' }, { id: 'info', label: 'إعلام' }]

function Lights({ type }) {
  const [flt, setFlt] = useState('all')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(null)
  const list = lightsFor(type).filter((l) => (flt === 'all' || (flt === 'info' ? l.level === 'blue' || l.level === 'green' : l.level === flt)) && (!q.trim() || `${l.name} ${l.meaning}`.includes(q.trim())))
  return (
    <div>
      <div className="relative mb-2"><Search size={16} className="absolute top-3 start-3 text-ink/40" /><Input className="ps-9" placeholder="ابحث باسم اللمبة أو عَرَضها" value={q} onChange={(e) => setQ(e.target.value)} aria-label="بحث في اللمبات" /></div>
      <Tabs tabs={FILTERS} value={flt} onChange={setFlt} />
      {!list.length && <p className="text-sm text-ink/55 text-center py-6">لا نتائج مطابقة.</p>}
      <ul className="space-y-2" data-testid="lights-list">
        {list.map((l) => {
          const Ico = ICONS[l.icon] || CircleAlert
          const lv = LEVELS[l.level]
          const on = open === l.id
          return (
            <li key={l.id}>
              <button className="w-full text-start" onClick={() => setOpen(on ? null : l.id)} aria-expanded={on} data-testid={`light-${l.id}`}>
                <Card className={cx('p-3', on && 'ring-2 ring-sand-300')}>
                  <div className="flex items-center gap-3">
                    <span className={cx('grid place-items-center size-10 rounded-xl border', lv.cls)}><Ico size={20} /></span>
                    <span className="flex-1 min-w-0"><b className="block text-sm">{l.name}</b><span className={cx('inline-block text-[10px] font-extrabold rounded-full px-2 py-0.5 border mt-0.5', lv.cls)}>{lv.label}</span></span>
                  </div>
                  {on && (
                    <div className="mt-3 text-sm leading-relaxed border-t border-sand-100 pt-2 space-y-1.5">
                      <p><b>ماذا تعني؟</b> {l.meaning}</p>
                      <p><b>ماذا أفعل؟</b> {l.action}</p>
                    </div>
                  )}
                </Card>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Codes() {
  const [code, setCode] = useState('')
  const r = decodeObd(code)
  return (
    <div>
      <p className="text-xs text-ink/60 mb-3 leading-relaxed">يُقرأ الكود بقارئ أعطال OBD-II يوصَّل بمنفذ التشخيص أسفل المقود (معظم السيارات بعد ٢٠٠٠م). اكتب الكود هنا لمعرفة تصنيفه ومعناه العام.</p>
      <Input dir="ltr" className="text-center text-lg font-extrabold tracking-widest uppercase" placeholder="P0420" maxLength={7} value={code} onChange={(e) => setCode(e.target.value)} aria-label="كود العطل" data-testid="obd-input" />
      {r.error && <p className="text-sm text-red-700 mt-2" role="alert" data-testid="obd-error">{r.error}</p>}
      {r.valid && (
        <Card className="p-4 mt-3 space-y-1.5 text-sm" data-testid="obd-result">
          <p className="font-extrabold text-lg" dir="ltr">{r.code}</p>
          {r.known ? <p className="font-bold text-maroon-700" data-testid="obd-known">{r.known}</p> : <p className="text-ink/60">{r.manufacturer ? 'كود خاص بالشركة المصنّعة — يلزم مرجع الشركة أو الورشة لمعرفة معناه الدقيق.' : 'لا يوجد وصف مختصر لهذا الكود هنا؛ ابحث عنه بالكود ونوع مركبتك.'}</p>}
          <p><b>النظام:</b> {r.system}</p>
          <p><b>النوع:</b> {r.scope}</p>
          {r.subsystem && <p><b>المجموعة:</b> {r.subsystem}</p>}
          <p className="text-[11px] text-ink/50 pt-1.5 border-t border-sand-100">الوصف عام وإرشادي؛ سبب الكود قد يكون حساسًا أو توصيلة أو عطلًا فعليًا، ولا يعني بالضرورة استبدال القطعة المذكورة. راجع ورشة موثوقة.</p>
        </Card>
      )}
    </div>
  )
}

export default function DashboardGuide({ open, onClose, type }) {
  const [tab, setTab] = useState('lights')
  return (
    <Sheet open={open} onClose={onClose} title="دليل لمبات الطبلون وأكواد الأعطال">
      <Tabs tabs={[{ id: 'lights', label: 'لمبات الطبلون', icon: Siren }, { id: 'codes', label: 'أكواد الأعطال (OBD-II)', icon: Settings }]} value={tab} onChange={setTab} />
      {tab === 'lights' ? <Lights type={type} /> : <Codes />}
      <p className="text-[11px] text-ink/45 mt-4">الألوان حسب العرف الدولي: الأحمر خطر وتوقف، البرتقالي فحص قريب، الأخضر/الأزرق إعلام. الرموز تختلف بين الشركات — راجع كتيّب مركبتك.</p>
      <Button variant="ghost" className="w-full mt-2" onClick={onClose}>إغلاق</Button>
    </Sheet>
  )
}
