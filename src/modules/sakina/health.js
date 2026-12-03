// متابعة صحية يدوية خفيفة: النوم والخطوات والوزن. تُخزَّن محليًا وتدخل في النسخة الاحتياطية.
// (المتصفح لا يقرأ «صحة آيفون» تلقائيًا، لذا الإدخال يدوي.)
import { addDays } from './fasting.js'

export const LIMITS = { sleep: [0, 24], steps: [0, 200000], weight: [20, 400], height: [80, 250] }
export const DEFAULT_GOALS = { steps: 8000, sleep: 7 }

const num = (v) => (v === '' || v == null ? null : Number(v))

/** يتحقق من قيمة حقل ويقرّبها؛ يعيد { ok, value|null, error } — القيمة الفارغة تعني «حذف» */
export function parseField(field, raw) {
  const v = num(raw)
  if (v === null) return { ok: true, value: null }
  if (!Number.isFinite(v)) return { ok: false, error: 'أدخل رقمًا صحيحًا' }
  const [lo, hi] = LIMITS[field]
  if (v < lo || v > hi) return { ok: false, error: `القيمة خارج النطاق المعقول (${lo}–${hi})` }
  if (field === 'steps') return { ok: true, value: Math.round(v) }
  return { ok: true, value: Math.round(v * 10) / 10 }
}

/** عدد الساعات بين وقتين HH:MM (يدعم العبور فوق منتصف الليل) */
export function hoursBetween(from, to) {
  const m = (t) => { const [h, mi] = String(t).split(':').map(Number); return h * 60 + mi }
  if (![from, to].every((t) => /^\d{1,2}:\d{2}$/.test(String(t)))) return null
  let d = m(to) - m(from)
  if (d <= 0) d += 1440
  return Math.round((d / 60) * 10) / 10
}

/** سلسلة آخر n يومًا (الأقدم أولًا): [{ iso, v }] */
export const series = (entries, field, endIso, n) => Array.from({ length: n }, (_, i) => { const iso = addDays(endIso, i - (n - 1)); const v = entries[iso]?.[field]; return { iso, v: Number.isFinite(v) ? v : null } })

export function average(points) {
  const vs = points.map((p) => p.v).filter((v) => v != null)
  return vs.length ? Math.round((vs.reduce((a, b) => a + b, 0) / vs.length) * 10) / 10 : null
}

/** تغيّر الوزن ضمن آخر n يومًا: بين أول وآخر قياس */
export function weightChange(entries, endIso, n = 30) {
  const pts = series(entries, 'weight', endIso, n).filter((p) => p.v != null)
  if (pts.length < 2) return null
  const first = pts[0]; const last = pts.at(-1)
  return { first: first.v, last: last.v, delta: Math.round((last.v - first.v) * 10) / 10, days: pts.length }
}

/** مؤشر كتلة الجسم + تصنيف منظمة الصحة العالمية (إرشادي وليس تشخيصًا) */
export function bmi(weightKg, heightCm) {
  if (!(weightKg > 0) || !(heightCm > 0)) return null
  const v = Math.round((weightKg / (heightCm / 100) ** 2) * 10) / 10
  const label = v < 18.5 ? 'أقل من الطبيعي' : v < 25 ? 'طبيعي' : v < 30 ? 'زيادة وزن' : 'سمنة'
  return { value: v, label }
}

/** آخر قيمة مسجّلة لحقل (حتى endIso) */
export function latest(entries, field, endIso, n = 120) {
  const p = series(entries, field, endIso, n).filter((x) => x.v != null)
  return p.length ? p.at(-1) : null
}
