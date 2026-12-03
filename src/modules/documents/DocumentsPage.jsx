import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShieldCheck, Plus, BellRing, CalendarPlus, RefreshCw, UserPlus, Pencil, CreditCard, FileText } from 'lucide-react'
import { Page, Card, Button, IconButton, Tabs, Empty, Sheet, Field, Input, Textarea, Select, Chip, DeleteButton, DemoBadge, Toast, cx } from '../../components/ui.jsx'
import DualDateInput from '../../components/DualDateInput.jsx'
import { useNewParam } from '../../core/hooks.js'
import { fmtDate, fmtMoney, addDaysISO } from '../../core/format.js'
import { formatHijri } from '../../core/hijri.js'
import { downloadIcs } from '../../core/ics.js'
import { useDocs, useMembers, DOC_TYPES, typeOf, IQAMA_TYPES, CYCLES, REMIND_OPTIONS, daysLeft, statusOf, inAlertWindow, noExpiry, renewDate, monthlyCost } from './store.js'
import { enableNotifications, notificationPermission, notificationsSupported, checkAndNotify, docTitle, leftLabel } from './notify.js'
import { formatCount, unitWord } from '../../core/plural.js'

const ST = {
  expired: { label: 'منتهية', cls: 'bg-red-600 text-white', soft: 'bg-red-50 text-red-700' },
  soon: { label: 'قريبة', cls: 'bg-ember-500 text-white', soft: 'bg-ember-50 text-ember-600' },
  ok: { label: 'سليمة', cls: 'bg-emerald-600 text-white', soft: 'bg-emerald-50 text-emerald-700' },
}

function toIcsEvents(docs, members) {
  return docs.filter((d) => !noExpiry(d) && d.expiry).map((d) => ({
    uid: `doc-${d.id}`, allDay: true, start: d.expiry,
    title: `انتهاء: ${docTitle(d, members.find((m) => m.id === d.memberId))}`,
    description: `${formatHijri(d.expiry)}${d.number ? ` · رقم ${d.number}` : ''}`,
    alarmsMinutes: (d.remindDays?.length ? d.remindDays : [30]).map((x) => x * 1440 - 9 * 60), // الساعة ٩ صباحًا قبل X يوم
  }))
}

function DocSheet({ open, onClose, initial, members, onSave, defaultType }) {
  const blank = { memberId: members[0]?.id || '', type: defaultType || 'iqama', title: '', number: '', calendar: 'hijri', expiry: addDaysISO(90), iqamaType: 'regular', price: '', cycle: 'monthly', remindDays: [30, 7, 1], notes: '' }
  const [f, setF] = useState(blank)
  useEffect(() => { if (open) { const b = initial ? { ...blank, ...initial } : { ...blank, calendar: typeOf(blank.type).calendar }; setF(b) } }, [open, initial]) // eslint-disable-line react-hooks/exhaustive-deps
  const set = (p) => setF((x) => ({ ...x, ...p }))
  const sub = f.type === 'subscription'
  const toggleRemind = (n) => set({ remindDays: f.remindDays.includes(n) ? f.remindDays.filter((x) => x !== n) : [...f.remindDays, n].sort((a, b) => b - a) })
  return (
    <Sheet open={open} onClose={onClose} title={initial ? 'تعديل' : sub ? 'اشتراك جديد' : 'وثيقة جديدة'}
      footer={<Button className="w-full" disabled={!f.memberId || (sub && !f.title.trim())} onClick={() => { onSave({ ...f, title: f.title.trim(), demo: false }); onClose() }}>حفظ</Button>}>
      <Field label="لمن؟">
        <div className="flex gap-2 flex-wrap">{members.map((m) => <Chip key={m.id} type="button" active={f.memberId === m.id} onClick={() => set({ memberId: m.id })}>{m.emoji} {m.name}</Chip>)}</div>
      </Field>
      <Field label="النوع">
        <Select value={f.type} onChange={(e) => set({ type: e.target.value, calendar: typeOf(e.target.value).calendar })}>{DOC_TYPES.map((t) => <option key={t.id} value={t.id}>{t.emoji} {t.label}</option>)}</Select>
      </Field>
      {f.type === 'iqama' && (
        <Field label="نوع الإقامة" hint={IQAMA_TYPES.find((t) => t.id === f.iqamaType)?.hint}>
          <div className="flex flex-col gap-2">{IQAMA_TYPES.map((t) => <Chip key={t.id} type="button" className="text-start" active={f.iqamaType === t.id} onClick={() => set({ iqamaType: t.id })}>{t.label}</Chip>)}</div>
        </Field>
      )}
      <Field label={sub ? 'اسم الاشتراك' : 'اسم مخصص (اختياري)'}><Input value={f.title} onChange={(e) => set({ title: e.target.value })} placeholder={sub ? 'مثال: نتفليكس' : typeOf(f.type).label} /></Field>
      {!sub && <Field label="الرقم (اختياري)" hint="ننصح بحفظ آخر ٤ أرقام فقط."><Input value={f.number} onChange={(e) => set({ number: e.target.value })} dir="ltr" /></Field>}
      {sub && (
        <div className="grid grid-cols-2 gap-2">
          <Field label="السعر (ر.س)"><Input inputMode="decimal" value={f.price} onChange={(e) => set({ price: e.target.value.replace(/[^\d.]/g, '') })} /></Field>
          <Field label="الدورة"><Select value={f.cycle} onChange={(e) => set({ cycle: e.target.value })}>{CYCLES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</Select></Field>
        </div>
      )}
      {!noExpiry(f) && (
        <Field label={sub ? 'تاريخ التجديد القادم' : 'تاريخ الانتهاء'}>
          <DualDateInput value={f.expiry} onChange={(expiry) => set({ expiry })} calendar={f.calendar} onCalendarChange={(calendar) => set({ calendar })} />
        </Field>
      )}
      {!noExpiry(f) && (
        <Field label="نبّهني قبل" hint="تنبيه داخل التطبيق + إشعار (إن سمحت) + تنبيه في التقويم عند التصدير.">
          <div className="flex gap-2 flex-wrap">{REMIND_OPTIONS.map((n) => <Chip key={n} type="button" active={f.remindDays.includes(n)} onClick={() => toggleRemind(n)}>{formatCount(n, 'day')}</Chip>)}</div>
        </Field>
      )}
      <Field label="ملاحظات"><Textarea value={f.notes} onChange={(e) => set({ notes: e.target.value })} /></Field>
    </Sheet>
  )
}

function MemberSheet({ open, onClose, onSave }) {
  const [f, setF] = useState({ name: '', relation: '', emoji: '🙂' })
  useEffect(() => { if (open) setF({ name: '', relation: '', emoji: '🙂' }) }, [open])
  return (
    <Sheet open={open} onClose={onClose} title="فرد جديد" footer={<Button className="w-full" disabled={!f.name.trim()} onClick={() => { onSave({ ...f, name: f.name.trim() }); onClose() }}>إضافة</Button>}>
      <Field label="الاسم"><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
      <Field label="الصلة"><Input value={f.relation} onChange={(e) => setF({ ...f, relation: e.target.value })} placeholder="الوالدة، العاملة، المؤسسة…" /></Field>
      <div className="flex gap-2 flex-wrap">{['🙂', '🧔', '👩', '👦', '👧', '👴', '👵', '🧑‍✈️', '🏢'].map((e) => <Chip key={e} type="button" active={f.emoji === e} onClick={() => setF({ ...f, emoji: e })}>{e}</Chip>)}</div>
    </Sheet>
  )
}

function DocCard({ d, member, onEdit, onRenew, onDelete }) {
  const left = daysLeft(d)
  const st = ST[statusOf(d)]
  const t = typeOf(d.type)
  return (
    <Card className="p-3">
      <div className="flex items-center gap-3">
        <div className={cx('shrink-0 w-16 rounded-xl text-center py-2', st.cls)}>
          {left == null ? <p className="text-xl font-extrabold">∞</p> : <p className="text-2xl font-extrabold leading-none tabular-nums">{Math.abs(left)}</p>}
          <p className="text-[10px] mt-0.5 leading-tight break-words">{left == null ? 'دائمة' : <>{unitWord(left, 'day')}<br />{left < 0 ? 'منذ الانتهاء' : 'للانتهاء'}</>}</p>
        </div>
        <button className="flex-1 min-w-0 text-start" onClick={onEdit}>
          <p className="font-extrabold truncate">{t.emoji} {d.title || t.label} <DemoBadge show={d.demo} /></p>
          <p className="text-xs text-ink/60">{member ? `${member.emoji} ${member.name}` : ''}{d.number && <> · <bdi dir="ltr">{d.number}</bdi></>}{d.type === 'iqama' && ` · ${IQAMA_TYPES.find((x) => x.id === d.iqamaType)?.label}`}</p>
          {!noExpiry(d) && d.expiry && <p className="text-[11px] text-ink/50 mt-0.5">{formatHijri(d.expiry)} · {fmtDate(d.expiry, { day: 'numeric', month: 'short', year: 'numeric' })} م</p>}
          {d.type === 'subscription' && d.price && <p className="text-[11px] font-bold text-maroon-600">{fmtMoney(d.price)} · {CYCLES.find((c) => c.id === d.cycle)?.label}</p>}
        </button>
      </div>
      <div className="flex gap-1 mt-2 justify-end items-center">
        <span className={cx('text-[11px] font-bold rounded-full px-2 py-0.5 me-auto', st.soft)}>{leftLabel(left)}</span>
        {!noExpiry(d) && <Button size="sm" variant="ghost" onClick={onRenew}><RefreshCw size={14} />جدّدت</Button>}
        <DeleteButton label="" onConfirm={onDelete} />
      </div>
    </Card>
  )
}

function RenewSheet({ doc, onClose, onSave }) {
  if (!doc) return null
  const sub = doc.type === 'subscription'
  const hijri = doc.calendar === 'hijri'
  const opts = sub ? [CYCLES.find((c) => c.id === doc.cycle)?.months || 1] : doc.type === 'iqama' && doc.iqamaType === 'regular' ? [3, 6, 9, 12] : [12, 24, 60, 120]
  return (
    <Sheet open onClose={onClose} title={`تجديد ${doc.title || typeOf(doc.type).label}`}>
      <p className="text-sm text-ink/60 mb-3">اختر مدة التجديد — نحسب تاريخ الانتهاء الجديد {hijri ? 'بالأشهر الهجرية' : 'بالأشهر الميلادية'}.</p>
      <div className="grid grid-cols-2 gap-2">
        {opts.map((m) => {
          const next = renewDate(doc, m)
          return (
            <button key={m} onClick={() => { onSave(next); onClose() }} className="rounded-2xl border border-sand-200 bg-white p-3 text-start active:scale-95">
              <p className="font-extrabold">{m >= 12 && m % 12 === 0 ? formatCount(m / 12, 'year') : formatCount(m, 'month')}</p>
              <p className="text-[11px] text-ink/55">حتى {hijri ? formatHijri(next) : fmtDate(next, { day: 'numeric', month: 'short', year: 'numeric' })}</p>
            </button>
          )
        })}
      </div>
    </Sheet>
  )
}

export default function DocumentsPage() {
  const docs = useDocs()
  const members = useMembers()
  const [newOpen, setNewOpen] = useNewParam()
  const [tab, setTab] = useState('docs')
  const [who, setWho] = useState('all')
  const [st, setSt] = useState('all')
  const [edit, setEdit] = useState(null)
  const [renew, setRenew] = useState(null)
  const [memberOpen, setMemberOpen] = useState(false)
  const [perm, setPerm] = useState(notificationPermission())
  const [toast, setToast] = useState('')
  useEffect(() => { checkAndNotify(docs.items, members.items) }, [docs.items, members.items])

  const sub = tab === 'subs'
  const list = useMemo(() => docs.items
    .filter((d) => (sub ? d.type === 'subscription' : d.type !== 'subscription'))
    .filter((d) => who === 'all' || d.memberId === who)
    .filter((d) => st === 'all' || statusOf(d) === st)
    .sort((a, b) => (daysLeft(a) ?? 1e9) - (daysLeft(b) ?? 1e9)), [docs.items, sub, who, st])
  const alerts = docs.items.filter(inAlertWindow).sort((a, b) => daysLeft(a) - daysLeft(b))
  const top = alerts[0]
  const memberOf = (id) => members.items.find((m) => m.id === id)
  const counts = { expired: 0, soon: 0, ok: 0 }
  docs.items.filter((d) => (sub ? d.type === 'subscription' : d.type !== 'subscription')).forEach((d) => counts[statusOf(d)]++)

  return (
    <Page title="وثائقي" subtitle="الإقامة، الجوازات، الرخص والاشتراكات لكل العائلة" icon={ShieldCheck} accent="#0e7490" back="/"
      actions={<IconButton label={sub ? 'اشتراك جديد' : 'وثيقة جديدة'} onClick={() => setNewOpen(true)}><Plus size={22} /></IconButton>}>
      {top && (
        <Card className={cx('p-4 mb-3 border-0 text-white', statusOf(top) === 'expired' ? 'bg-gradient-to-l from-red-700 to-red-600' : 'bg-gradient-to-l from-ember-600 to-ember-500')}>
          <div className="flex items-center gap-3">
            <div className="text-center shrink-0 min-w-14"><p className="text-4xl font-extrabold tabular-nums leading-none">{Math.abs(daysLeft(top))}</p><p className="text-[11px] opacity-90 leading-tight">{unitWord(daysLeft(top), 'day')} {daysLeft(top) < 0 ? 'منذ الانتهاء' : 'للانتهاء'}</p></div>
            <div className="flex-1 min-w-0">
              <p className="font-extrabold truncate">{typeOf(top.type).emoji} {docTitle(top, memberOf(top.memberId))}</p>
              <p className="text-xs opacity-90">{formatHijri(top.expiry)} · {fmtDate(top.expiry, { day: 'numeric', month: 'short', year: 'numeric' })}</p>
              {alerts.length > 1 && <p className="text-xs opacity-90 mt-0.5">و{alerts.length - 1 === 1 ? 'تنبيه آخر' : alerts.length - 1 === 2 ? 'تنبيهان آخران' : alerts.length - 1 <= 10 ? `${alerts.length - 1} تنبيهات أخرى` : `${alerts.length - 1} تنبيهًا آخر`}</p>}
            </div>
            <Button size="sm" className="bg-white/20 hover:bg-white/30" onClick={() => setRenew(top)}>جدّدت</Button>
          </div>
        </Card>
      )}
      <Tabs value={tab} onChange={(v) => { setTab(v); setSt('all') }} tabs={[{ id: 'docs', label: 'الوثائق', icon: FileText }, { id: 'subs', label: 'الاشتراكات', icon: CreditCard }]} />
      <div className="flex gap-3 mb-3 overflow-x-auto no-scrollbar pb-1">
        <button onClick={() => setWho('all')} className="flex flex-col items-center gap-1 shrink-0">
          <span className={cx('grid place-items-center size-12 rounded-full text-xl border-2', who === 'all' ? 'border-maroon-700 bg-maroon-50' : 'border-sand-200 bg-white')}>👨‍👩‍👦</span><span className="text-[11px] font-bold">الكل</span>
        </button>
        {members.items.map((m) => (
          <button key={m.id} onClick={() => setWho(m.id)} className="flex flex-col items-center gap-1 shrink-0">
            <span className={cx('grid place-items-center size-12 rounded-full text-xl border-2', who === m.id ? 'border-maroon-700 bg-maroon-50' : 'border-sand-200 bg-white')}>{m.emoji}</span><span className="text-[11px] font-bold">{m.name}</span>
          </button>
        ))}
        <button onClick={() => setMemberOpen(true)} className="flex flex-col items-center gap-1 shrink-0" aria-label="إضافة فرد">
          <span className="grid place-items-center size-12 rounded-full border-2 border-dashed border-sand-200 text-ink/40"><UserPlus size={20} /></span><span className="text-[11px] font-bold text-ink/50">إضافة</span>
        </button>
      </div>
      <div className="flex gap-2 mb-3 overflow-x-auto no-scrollbar">
        <Chip active={st === 'all'} onClick={() => setSt('all')}>الكل</Chip>
        <Chip active={st === 'expired'} onClick={() => setSt('expired')}>منتهية · {counts.expired}</Chip>
        <Chip active={st === 'soon'} onClick={() => setSt('soon')}>قريبة · {counts.soon}</Chip>
        <Chip active={st === 'ok'} onClick={() => setSt('ok')}>سليمة · {counts.ok}</Chip>
      </div>
      {sub && <Card className="p-3 mb-3 flex items-center justify-between"><span className="text-sm font-bold">التكلفة الشهرية التقريبية</span><span className="font-extrabold text-maroon-700">{fmtMoney(monthlyCost(docs.items))}</span></Card>}
      <div className="space-y-2">
        {list.map((d) => <DocCard key={d.id} d={d} member={memberOf(d.memberId)} onEdit={() => setEdit(d)} onRenew={() => setRenew(d)} onDelete={() => docs.remove(d.id)} />)}
      </div>
      {list.length === 0 && <Empty icon={ShieldCheck} title={sub ? 'لا توجد اشتراكات هنا' : 'لا توجد وثائق هنا'} action={<Button onClick={() => setNewOpen(true)}><Plus size={18} />إضافة</Button>} />}

      <Card className="p-4 mt-5 space-y-2">
        <p className="font-extrabold flex items-center gap-1.5"><BellRing size={18} />التنبيهات</p>
        <p className="text-xs text-ink/60 leading-relaxed">
          التنبيه داخل التطبيق يعمل دائمًا. الإشعارات تظهر عند فتح التطبيق فقط (لا يوجد خادم إشعارات)، وفي الآيفون تحتاج iOS 16.4+ وتثبيت التطبيق على الشاشة الرئيسية.
          للتذكير المضمون حتى لو التطبيق مغلق: صدّر الوثائق إلى تقويم جهازك.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="soft" disabled={!notificationsSupported() || perm === 'granted' || perm === 'denied'} onClick={async () => { const p = await enableNotifications(); setPerm(p); if (p === 'granted') { const n = await checkAndNotify(docs.items, members.items); setToast(`تم التفعيل ✓${n ? ` — أُرسل ${n} إشعار` : ''}`) } }}>
            <BellRing size={16} />{perm === 'granted' ? 'الإشعارات مفعّلة' : perm === 'denied' ? 'مرفوضة من المتصفح' : notificationsSupported() ? 'تفعيل الإشعارات' : 'غير مدعومة هنا'}
          </Button>
          <Button variant="outline" onClick={() => { downloadIcs('وثائقي', toIcsEvents(docs.items, members.items)); setToast('نزّلنا ملف التقويم — افتحه لإضافة التنبيهات ✓') }}><CalendarPlus size={16} />تصدير للتقويم</Button>
        </div>
      </Card>

      <DocSheet open={newOpen || !!edit} initial={edit} members={members.items} defaultType={sub ? 'subscription' : 'iqama'} onClose={() => { setNewOpen(false); setEdit(null) }}
        onSave={(v) => (edit ? docs.update(edit.id, v) : docs.add(v))} />
      <RenewSheet doc={renew} onClose={() => setRenew(null)} onSave={(expiry) => { docs.update(renew.id, { expiry }); setToast('تم تحديث تاريخ الانتهاء ✓') }} />
      <MemberSheet open={memberOpen} onClose={() => setMemberOpen(false)} onSave={(m) => members.add(m)} />
      <Toast message={toast} onDone={() => setToast('')} />
    </Page>
  )
}

export function DocumentsWidget() {
  const docs = useDocs()
  const members = useMembers()
  const nav = useNavigate()
  const alerts = docs.items.filter(inAlertWindow).sort((a, b) => daysLeft(a) - daysLeft(b))
  if (!alerts.length) return null
  return (
    <button className="w-full min-w-0 text-start" onClick={() => nav('/documents')}>
      <Card className="p-3 min-w-0 overflow-hidden border-red-100 bg-gradient-to-l from-red-50 to-white">
        <p className="font-extrabold flex items-center gap-1.5 mb-1.5 min-w-0"><BellRing size={18} className="text-red-600 shrink-0" /><span className="min-w-0 truncate">تنبيهات الوثائق ({alerts.length})</span></p>
        {alerts.slice(0, 3).map((d) => (
          <div key={d.id} className="flex items-center gap-2 py-1 text-sm min-w-0">
            <span className={cx('size-2 rounded-full shrink-0', statusOf(d) === 'expired' ? 'bg-red-600' : 'bg-ember-500')} />
            <span className="flex-1 min-w-0 truncate font-bold">{docTitle(d, members.items.find((m) => m.id === d.memberId))}</span>
            <span className={cx('text-[11px] font-bold shrink-0 max-w-[50%] text-end leading-tight', statusOf(d) === 'expired' ? 'text-red-600' : 'text-ember-600')}>{leftLabel(daysLeft(d))}</span>
          </div>
        ))}
      </Card>
    </button>
  )
}
