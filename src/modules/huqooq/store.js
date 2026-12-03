import { useStore, useCollection } from '../../core/storage.js'
import { todayISO, addDaysISO, daysBetween } from '../../core/format.js'
import { formatCount } from '../../core/plural.js'

export const NS = 'huqooq'
export const ACCENT = '#7c3aed'

export const KINDS = [
  { id: 'loan', label: 'سلفة / قرض', emoji: '💵' },
  { id: 'profit', label: 'أرباح مشروع', emoji: '📈' },
  { id: 'work', label: 'مستحقات عمل', emoji: '🧰' },
  { id: 'sale', label: 'بيع / شراء بالآجل', emoji: '🧾' },
  { id: 'amanah', label: 'أمانة', emoji: '🔐' },
  { id: 'item', label: 'غرض مُعار', emoji: '📦' },
]
export const kindOf = (id) => KINDS.find((k) => k.id === id) || KINDS[0]

// أسعار تقريبية مقابل الريال — يعدّلها المستخدم يدويًا، ويمكنه تحديثها من مصدر مفتوح (انظر fx.js)
export const DEFAULT_RATES = { SAR: 1, AED: 1.02, KWD: 12.2, BHD: 9.95, QAR: 1.03, OMR: 9.74, JOD: 5.29, EGP: 0.077, USD: 3.75, EUR: 4.05 }
export const CUR_LABEL = { SAR: 'ريال', AED: 'درهم', KWD: 'دينار كويتي', BHD: 'دينار بحريني', QAR: 'ريال قطري', OMR: 'ريال عماني', JOD: 'دينار أردني', EGP: 'جنيه', USD: 'دولار', EUR: 'يورو' }

export const useRatesMeta = () => useStore(NS, 'ratesMeta', { fetchedAt: null, sourceUpdatedAt: null, auto: false })
export const usePeople = () => useCollection(NS, 'people', [])
export const useEntries = () => useCollection(NS, 'entries', [])
export const useOccasions = () => useCollection(NS, 'occasions', [])
export const useRates = () => { const [r, set] = useStore(NS, 'rates', DEFAULT_RATES); return [{ ...DEFAULT_RATES, ...r }, set] }
export const EMPTY_WILL = { sex: 'm', declaration: '', declaredAt: null, witness: '', executor: { name: '', phone: '' }, backup: { name: '', phone: '' }, advice: '', heirs: {}, assets: [], bequests: [], funeral: '' }
export const useWill = () => { const [w, set] = useStore(NS, 'will', EMPTY_WILL); return [{ ...EMPTY_WILL, ...w }, (p) => set((x) => ({ ...EMPTY_WILL, ...x, ...(typeof p === 'function' ? p({ ...EMPTY_WILL, ...x }) : p) }))] }
export const useLock = () => useStore(NS, 'lock', null)

export const paidOf = (e) => (e.payments || []).reduce((a, p) => a + (+p.amount || 0), 0)
export const remainingOf = (e) => (e.kind === 'item' ? 0 : Math.max(0, (+e.amount || 0) - paidOf(e)))

const addMonthsISO = (iso, n) => { const d = new Date(`${iso}T12:00:00`); const day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); d.setDate(Math.min(day, last)); return d.toISOString().slice(0, 10) }

/** جدول الأقساط: [{ n, due, amount, paid }] */
export function schedule(e) {
  if (!e.plan?.count) return []
  const per = +e.plan.amount || Math.round(((+e.amount || 0) / e.plan.count) * 100) / 100
  let paid = paidOf(e)
  return Array.from({ length: e.plan.count }, (_, i) => {
    const amt = i === e.plan.count - 1 ? Math.max(0, (+e.amount || 0) - per * (e.plan.count - 1)) : per
    const ok = paid >= amt - 0.001; paid = Math.max(0, paid - amt)
    return { n: i + 1, due: addMonthsISO(e.plan.start || e.date, i), amount: amt, paid: ok }
  })
}
/** الموعد القادم (قسط غير مدفوع أو تاريخ الاستحقاق) */
export function nextDue(e) {
  if (e.closed) return null
  const s = schedule(e).find((x) => !x.paid)
  if (s) return { due: s.due, amount: s.amount, label: `القسط ${s.n}` }
  if (e.kind === 'item') return e.due ? { due: e.due, amount: 0, label: 'موعد الإرجاع' } : null
  return e.due && remainingOf(e) > 0 ? { due: e.due, amount: remainingOf(e), label: 'الاستحقاق' } : null
}
export const isOverdue = (e) => { const n = nextDue(e); return !!n && n.due < todayISO() }
export const isOpen = (e) => !e.closed && (e.kind === 'item' ? !e.returnedAt : remainingOf(e) > 0)

/** صافي شخص بكل عملة: موجب = له عندي... نعرضه من منظور المستخدم: + لي، − علي */
export function netByCurrency(entries) {
  const out = {}
  for (const e of entries) {
    if (!isOpen(e) || e.kind === 'item') continue
    const v = remainingOf(e) * (e.dir === 'lend' ? 1 : -1)
    out[e.currency || 'SAR'] = (out[e.currency || 'SAR'] || 0) + v
  }
  return out
}
export const toSAR = (byCur, rates) => Object.entries(byCur).reduce((a, [c, v]) => a + v * (rates[c] || 0), 0)

export function monthBudget(entries) {
  const m = todayISO().slice(0, 7)
  let mine = 0, owed = 0
  for (const e of entries) {
    if (!isOpen(e) || e.kind === 'item') continue
    const items = schedule(e).filter((s) => !s.paid && s.due.slice(0, 7) <= m)
    const amt = items.length ? items.reduce((a, s) => a + s.amount, 0) : (e.due && e.due.slice(0, 7) <= m ? remainingOf(e) : 0)
    if (e.dir === 'borrow') mine += amt; else owed += amt
  }
  return { mine, owed }
}

export const FILTERS = [
  { id: 'open', label: 'المفتوح', test: isOpen },
  { id: 'overdue', label: 'متأخر', test: isOverdue },
  { id: 'week', label: 'هذا الأسبوع', test: (e) => { const n = nextDue(e); return !!n && n.due >= todayISO() && n.due <= addDaysISO(7) } },
  { id: 'lend', label: 'لي', test: (e) => isOpen(e) && e.dir === 'lend' },
  { id: 'borrow', label: 'عليّ', test: (e) => isOpen(e) && e.dir === 'borrow' },
  { id: 'items', label: 'أغراض', test: (e) => e.kind === 'item' },
  { id: 'closed', label: 'المغلق', test: (e) => !isOpen(e) },
  { id: 'all', label: 'الكل', test: () => true },
]
export const dueLabel = (iso) => { const d = daysBetween(todayISO(), iso); return d < 0 ? `متأخر ${formatCount(-d, 'day', { oblique: true })}` : d === 0 ? 'اليوم' : `بعد ${formatCount(d, 'day', { oblique: true })}` }

// قفل محلي بالرمز (PBKDF2) — يمنع الفتح العابر فقط، وليس تشفيرًا ولا حماية قانونية
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
export async function hashPin(pin, salt = hex(crypto.getRandomValues(new Uint8Array(16)))) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode(salt), iterations: 120000, hash: 'SHA-256' }, key, 256)
  return { salt, hash: hex(bits) }
}
export const verifyPin = async (pin, lock) => (await hashPin(pin, lock.salt)).hash === lock.hash

export function seedHuqooq(api) {
  const t = todayISO()
  const p = [{ id: api.uid(), demo: true, name: 'أحمد (تجريبي)', phone: '' }, { id: api.uid(), demo: true, name: 'خالد (تجريبي)', phone: '' }, { id: api.uid(), demo: true, name: 'الجيران (تجريبي)', phone: '' }]
  api.set('people', p)
  api.set('entries', [
    { id: api.uid(), demo: true, dir: 'lend', kind: 'loan', personId: p[0].id, amount: 1500, currency: 'SAR', date: addDaysISO(-40), due: addDaysISO(-3), note: 'سلفة مصاريف سيارة (تجريبي)', payments: [{ id: api.uid(), date: addDaysISO(-10), amount: 500 }], createdAt: t },
    { id: api.uid(), demo: true, dir: 'borrow', kind: 'sale', personId: p[1].id, amount: 3000, currency: 'SAR', date: addDaysISO(-20), note: 'جوال بالأقساط (تجريبي)', plan: { count: 6, start: addDaysISO(10) }, payments: [], createdAt: t },
    { id: api.uid(), demo: true, dir: 'lend', kind: 'item', personId: p[2].id, amount: 0, currency: 'SAR', date: addDaysISO(-5), due: addDaysISO(4), note: 'سلّم ألومنيوم (تجريبي)', payments: [], createdAt: t },
    { id: api.uid(), demo: true, dir: 'lend', kind: 'loan', personId: p[0].id, amount: 4500, currency: 'EGP', date: addDaysISO(-2), due: addDaysISO(13), note: 'تحويل لمصر (تجريبي)', payments: [], createdAt: t },
  ])
  api.set('occasions', [{ id: api.uid(), demo: true, dir: 'given', person: 'زواج سعد (تجريبي)', occasion: 'زواج', what: 'مبلغ', amount: 500, date: addDaysISO(-60) }])
}
