import { useRef, useState } from 'react'
import { Contact, FileUp, Users } from 'lucide-react'
import { Sheet, Button, Chip, Field, Input, Checkbox } from '../../components/ui.jsx'
import { formatCount } from '../../core/plural.js'
import { ACCENT, RELATIONS } from './store.js'
import { parseVCards, dedupeContacts, contactPickerSupported, pickContacts } from './contacts.js'

const MAX_FILE = 5 * 1024 * 1024

/** استيراد الأقارب من جهات الاتصال أو ملف vCard — معالجة محلية بالكامل */
export default function ContactsImport({ open, onClose, existing, onImport }) {
  const [rows, setRows] = useState(null) // [{ name, phone, on }]
  const [skipped, setSkipped] = useState(0)
  const [relation, setRelation] = useState('أخرى')
  const [everyDays, setEveryDays] = useState(14)
  const [error, setError] = useState('')
  const file = useRef(null)

  const load = (list) => {
    const { fresh, skipped: sk } = dedupeContacts(list, existing)
    setSkipped(sk)
    setRows(fresh.map((c) => ({ ...c, on: true })))
    setError(!list.length ? 'لم نجد جهات اتصال صالحة في المصدر.' : !fresh.length ? 'كل هذه الجهات موجودة عندك مسبقًا.' : '')
  }
  const fromPicker = async () => {
    setError('')
    try { load(await pickContacts()) } catch (e) { if (e?.name !== 'AbortError') setError('تعذّر فتح جهات الاتصال. جرّب استيراد ملف vCard بدلًا من ذلك.') }
  }
  const fromFile = async (ev) => {
    const f = ev.target.files?.[0]
    ev.target.value = ''
    if (!f) return
    if (f.size > MAX_FILE) { setError('الملف كبير جدًا (الحد ٥ ميغابايت).'); return }
    const list = parseVCards(await f.text())
    if (!list.length) { setRows(null); setError('الملف لا يحتوي جهات اتصال بصيغة vCard (.vcf).'); return }
    load(list)
  }
  const chosen = (rows || []).filter((r) => r.on)
  const close = () => { setRows(null); setError(''); setSkipped(0); onClose() }
  const go = () => {
    onImport(chosen.map((r) => ({ name: r.name, phone: r.phone, relation, everyDays: Math.max(1, +everyDays || 14), last: null })))
    close()
  }
  return (
    <Sheet open={open} onClose={close} title="استيراد الأقارب من جهات الاتصال"
      footer={rows?.length ? <Button className="w-full" style={{ background: ACCENT }} disabled={!chosen.length} onClick={go} data-testid="contacts-confirm">استيراد {formatCount(chosen.length, 'contact')}</Button> : null}>
      <p className="text-xs text-ink/60 mb-3 leading-relaxed">تُقرأ الجهات على جهازك فقط ولا تُرفع إلى أي خادم. اختر من تريد تذكّر التواصل معهم.</p>
      {!rows && (
        <div className="grid gap-2">
          {contactPickerSupported() && <Button variant="soft" onClick={fromPicker}><Users size={17} />اختيار من جهات الاتصال</Button>}
          <Button variant="soft" onClick={() => file.current?.click()} data-testid="contacts-file-btn"><FileUp size={17} />استيراد ملف جهات اتصال (.vcf)</Button>
          <input ref={file} type="file" accept=".vcf,text/vcard,text/x-vcard,text/directory" className="sr-only" data-testid="contacts-file" onChange={fromFile} />
          {!contactPickerSupported() && <p className="text-[11px] text-ink/50 leading-relaxed">في آيفون: من تطبيق «جهات الاتصال» اختر جهة ← «مشاركة جهة الاتصال» ← احفظها في «الملفات»، ثم اخترها من هنا. (متصفحك لا يدعم منتقي الجهات المباشر.)</p>}
        </div>
      )}
      {error && <p className="text-sm text-red-700 mt-3" role="alert">{error}</p>}
      {rows?.length > 0 && (
        <div>
          <p className="text-sm font-bold mb-2">وُجدت {formatCount(rows.length, 'contact')}{skipped ? ` · استُبعدت ${formatCount(skipped, 'contact')} موجودة عندك` : ''}</p>
          <Field label="القرابة لهؤلاء"><div className="flex gap-1.5 flex-wrap">{RELATIONS.map((r) => <Chip key={r} active={relation === r} onClick={() => setRelation(r)}>{r}</Chip>)}</div></Field>
          <Field label="تواصل كل (يوم)"><Input type="number" min="1" value={everyDays} onChange={(e) => setEveryDays(e.target.value)} /></Field>
          <div className="flex gap-2 mb-1"><Button size="sm" variant="ghost" onClick={() => setRows(rows.map((r) => ({ ...r, on: true })))}>تحديد الكل</Button><Button size="sm" variant="ghost" onClick={() => setRows(rows.map((r) => ({ ...r, on: false })))}>إلغاء التحديد</Button></div>
          <ul className="space-y-1.5 max-h-64 overflow-y-auto">
            {rows.map((r, i) => (
              <li key={i} className="flex items-center gap-2 rounded-xl bg-white border border-sand-100 p-2">
                <Checkbox checked={r.on} onChange={(v) => setRows(rows.map((x, j) => (j === i ? { ...x, on: v } : x)))} label={`تحديد ${r.name}`} />
                <Contact size={15} className="text-ink/40 shrink-0" />
                <span className="flex-1 min-w-0"><b className="block truncate text-sm">{r.name}</b><span className="text-xs text-ink/50" dir="ltr">{r.phone || 'بلا رقم'}</span></span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Sheet>
  )
}
