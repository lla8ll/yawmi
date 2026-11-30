import { useCollection } from '../../core/storage.js'
import { daysBetween, todayISO, addDaysISO } from '../../core/format.js'
import { addHijriMonths, fromHijri, toHijri } from '../../core/hijri.js'

export const NS = 'documents'
export const DOC_TYPES = [
  { id: 'iqama', label: 'الإقامة (هوية مقيم)', emoji: '🪪', calendar: 'hijri' },
  { id: 'national_id', label: 'الهوية الوطنية', emoji: '🆔', calendar: 'hijri' },
  { id: 'passport', label: 'جواز السفر', emoji: '🛂', calendar: 'greg' },
  { id: 'license', label: 'رخصة القيادة', emoji: '🚗', calendar: 'hijri' },
  { id: 'istimara', label: 'استمارة السيارة', emoji: '📄', calendar: 'hijri' },
  { id: 'insurance', label: 'التأمين', emoji: '🛡️', calendar: 'greg' },
  { id: 'visa', label: 'تأشيرة', emoji: '✈️', calendar: 'greg' },
  { id: 'subscription', label: 'اشتراك', emoji: '🔁', calendar: 'greg' },
  { id: 'other', label: 'أخرى', emoji: '📁', calendar: 'greg' },
]
export const typeOf = (id) => DOC_TYPES.find((t) => t.id === id) || DOC_TYPES.at(-1)

export const IQAMA_TYPES = [
  { id: 'regular', label: 'إقامة عادية', hint: 'تُجدَّد بالأشهر الهجرية (٣، ٦، ٩، ١٢ شهرًا).' },
  { id: 'premium_limited', label: 'إقامة مميزة (محددة المدة)', hint: 'تُجدَّد سنويًا حسب الاشتراك.' },
  { id: 'premium_unlimited', label: 'إقامة مميزة (غير محددة المدة)', hint: 'لا تنتهي — لا نحتاج تنبيه تجديد.' },
]
export const CYCLES = [{ id: 'monthly', label: 'شهري', months: 1 }, { id: 'quarterly', label: 'كل ٣ أشهر', months: 3 }, { id: 'yearly', label: 'سنوي', months: 12 }]
export const REMIND_OPTIONS = [90, 60, 30, 14, 7, 3, 1]

export const noExpiry = (d) => d.type === 'iqama' && d.iqamaType === 'premium_unlimited'
export const daysLeft = (d) => (noExpiry(d) || !d.expiry ? null : daysBetween(todayISO(), d.expiry))
export function statusOf(d) {
  const left = daysLeft(d)
  if (left == null) return 'ok'
  if (left < 0) return 'expired'
  if (left <= Math.max(30, ...(d.remindDays || [30]))) return 'soon'
  return 'ok'
}
export const inAlertWindow = (d) => { const l = daysLeft(d); return l != null && (l < 0 || l <= Math.max(...(d.remindDays?.length ? d.remindDays : [30]))) }

export function addGregMonths(iso, n) {
  const d = new Date(`${iso}T12:00:00`); d.setMonth(d.getMonth() + n)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
/** تاريخ التجديد التالي: الإقامة العادية بالهجري، والبقية بالميلادي */
export function renewDate(d, months) {
  const from = d.expiry && d.expiry > todayISO() ? d.expiry : todayISO()
  return d.calendar === 'hijri' ? addHijriMonths(from, months) : addGregMonths(from, months)
}

export const useMembers = () => useCollection(NS, 'members', [])
export const useDocs = () => useCollection(NS, 'docs', [])

export function monthlyCost(docs) {
  return docs.filter((d) => d.type === 'subscription' && d.price).reduce((s, d) => s + Number(d.price) / (CYCLES.find((c) => c.id === d.cycle)?.months || 1), 0)
}

export function seedDocuments(api) {
  const me = api.uid(), wife = api.uid(), son = api.uid(), driver = api.uid()
  api.set('members', [
    { id: me, name: 'هيل', relation: 'أنا', emoji: '🧔', demo: true },
    { id: wife, name: 'أم سلمان', relation: 'الزوجة', emoji: '👩', demo: true },
    { id: son, name: 'سلمان', relation: 'الابن', emoji: '👦', demo: true },
    { id: driver, name: 'رحيم', relation: 'السائق', emoji: '🧑‍✈️', demo: true },
  ])
  const h = toHijri(todayISO())
  const hijriIn = (months, day = h.d) => { let m = h.m - 1 + months; const y = h.y + Math.floor(m / 12); m = (m % 12) + 1; return fromHijri(y, m, Math.min(day, 29)) }
  const d = (o) => ({ id: api.uid(), demo: true, number: '', notes: '', remindDays: [30, 7, 1], createdAt: new Date().toISOString(), ...o })
  api.set('docs', [
    d({ memberId: driver, type: 'iqama', iqamaType: 'regular', calendar: 'hijri', expiry: hijriIn(0, Math.min(h.d + 12, 29)), number: '•••• 4471', notes: 'تجديد عبر أبشر أعمال (بيانات تجريبية)' }),
    d({ memberId: me, type: 'passport', calendar: 'greg', expiry: addDaysISO(-5), number: '•••• 9012' }),
    d({ memberId: me, type: 'national_id', calendar: 'hijri', expiry: hijriIn(30) }),
    d({ memberId: me, type: 'license', calendar: 'hijri', expiry: hijriIn(2) }),
    d({ memberId: wife, type: 'passport', calendar: 'greg', expiry: addDaysISO(410) }),
    d({ memberId: son, type: 'passport', calendar: 'greg', expiry: addDaysISO(48), remindDays: [60, 30, 7] }),
    d({ memberId: me, type: 'insurance', calendar: 'greg', expiry: addDaysISO(22), title: 'تأمين السيارة', price: '1450' }),
    d({ memberId: me, type: 'subscription', calendar: 'greg', expiry: addDaysISO(6), title: 'نتفليكس', price: '45', cycle: 'monthly', remindDays: [3, 1] }),
    d({ memberId: me, type: 'subscription', calendar: 'greg', expiry: addDaysISO(140), title: 'iCloud 200GB', price: '149', cycle: 'yearly', remindDays: [7] }),
    d({ memberId: wife, type: 'subscription', calendar: 'greg', expiry: addDaysISO(17), title: 'النادي الرياضي', price: '350', cycle: 'monthly', remindDays: [7, 1] }),
  ])
}
