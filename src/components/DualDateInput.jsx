import { Input, Select, Chip } from './ui.jsx'
import { HIJRI_MONTHS, toHijri, fromHijri, formatHijri } from '../core/hijri.js'
import { fmtDate, todayISO } from '../core/format.js'

/** إدخال تاريخ بالميلادي أو الهجري (أم القرى). القيمة دائمًا ميلادية 'YYYY-MM-DD' */
export default function DualDateInput({ value, onChange, calendar, onCalendarChange }) {
  const iso = value || todayISO()
  const h = toHijri(iso)
  const thisYear = toHijri(todayISO()).y
  const years = Array.from({ length: 26 }, (_, i) => thisYear - 5 + i)
  const setH = (patch) => { const n = { ...h, ...patch }; const g = fromHijri(n.y, n.m, n.d); if (g) onChange(g) }
  return (
    <div>
      <div className="flex gap-2 mb-2">
        <Chip type="button" active={calendar === 'hijri'} onClick={() => onCalendarChange('hijri')}>هجري</Chip>
        <Chip type="button" active={calendar !== 'hijri'} onClick={() => onCalendarChange('greg')}>ميلادي</Chip>
      </div>
      {calendar === 'hijri' ? (
        <div className="grid grid-cols-[70px_1fr_90px] gap-2">
          <Select aria-label="اليوم الهجري" value={h.d} onChange={(e) => setH({ d: +e.target.value })}>{Array.from({ length: 30 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</Select>
          <Select aria-label="الشهر الهجري" value={h.m} onChange={(e) => setH({ m: +e.target.value })}>{HIJRI_MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</Select>
          <Select aria-label="السنة الهجرية" value={h.y} onChange={(e) => setH({ y: +e.target.value })}>{years.map((y) => <option key={y} value={y}>{y}</option>)}</Select>
        </div>
      ) : (
        <Input type="date" value={iso} onChange={(e) => e.target.value && onChange(e.target.value)} aria-label="التاريخ الميلادي" />
      )}
      <p className="text-xs text-ink/55 mt-1">{calendar === 'hijri' ? `يوافق ${fmtDate(iso, { day: 'numeric', month: 'long', year: 'numeric' })} م` : `يوافق ${formatHijri(iso)}`}</p>
    </div>
  )
}
