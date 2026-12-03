// مطابقة العدد والمعدود في العربية (مساعد مشترك لكل الأقسام).
//   ١ → «يوم واحد» · ٢ → «يومان» (أو «يومين» في حالة الجر والنصب) · ٣–١٠ → «٣ أيام» · ١١ فأكثر → «١١ يومًا»
// الأرقام تُعرض لاتينية (0-9) كبقية التطبيق.

const UNITS = {
  day:    { one: 'يوم واحد',   two: 'يومان',   twoObl: 'يومين',   few: 'أيام',   many: 'يومًا',  singular: 'يوم' },
  hour:   { one: 'ساعة واحدة', two: 'ساعتان',  twoObl: 'ساعتين',  few: 'ساعات',  many: 'ساعة',   singular: 'ساعة' },
  minute: { one: 'دقيقة واحدة', two: 'دقيقتان', twoObl: 'دقيقتين', few: 'دقائق',  many: 'دقيقة',  singular: 'دقيقة' },
  week:   { one: 'أسبوع واحد', two: 'أسبوعان', twoObl: 'أسبوعين', few: 'أسابيع', many: 'أسبوعًا', singular: 'أسبوع' },
  month:  { one: 'شهر واحد',   two: 'شهران',   twoObl: 'شهرين',   few: 'أشهر',   many: 'شهرًا',  singular: 'شهر' },
  year:   { one: 'سنة واحدة',  two: 'سنتان',   twoObl: 'سنتين',   few: 'سنوات',  many: 'سنة',    singular: 'سنة' },
  page:   { one: 'صفحة واحدة', two: 'صفحتان',  twoObl: 'صفحتين',  few: 'صفحات',  many: 'صفحة',   singular: 'صفحة' },
  time:   { one: 'مرة واحدة',  two: 'مرتان',   twoObl: 'مرتين',   few: 'مرات',   many: 'مرة',    singular: 'مرة' },
  record: { one: 'سجل واحد',   two: 'سجلان',   twoObl: 'سجلين',   few: 'سجلات',  many: 'سجلًّا', singular: 'سجل' },
  file:   { one: 'ملف واحد',   two: 'ملفان',   twoObl: 'ملفين',   few: 'ملفات',  many: 'ملفًّا', singular: 'ملف' },
  contact: { one: 'جهة اتصال واحدة', two: 'جهتا اتصال', twoObl: 'جهتي اتصال', few: 'جهات اتصال', many: 'جهة اتصال', singular: 'جهة اتصال' },
  night:  { one: 'ليلة واحدة', two: 'ليلتان',  twoObl: 'ليلتين',  few: 'ليالٍ',  many: 'ليلة',   singular: 'ليلة' },
  rakah:  { one: 'ركعة واحدة', two: 'ركعتان',  twoObl: 'ركعتين',  few: 'ركعات',  many: 'ركعة',   singular: 'ركعة' },
  step:   { one: 'خطوة واحدة', two: 'خطوتان',  twoObl: 'خطوتين',  few: 'خطوات',  many: 'خطوة',   singular: 'خطوة' },
  dhikr:  { one: 'ذكر واحد',   two: 'ذكران',   twoObl: 'ذكرين',   few: 'أذكار',  many: 'ذكرًا',  singular: 'ذكر' },
}

export const PLURAL_UNITS = Object.keys(UNITS)

const fmtNum = (n) => (n >= 1000 ? n.toLocaleString('en-US') : String(n))

function unitOf(unit) {
  const u = UNITS[unit]
  if (!u) throw new Error(`وحدة غير معروفة: ${unit}`)
  return u
}

/**
 * الكلمة المناسبة للعدد وحدها (بدون الرقم) — تصلح حين يُعرض الرقم منفصلًا بخط كبير.
 * 1 → «يوم» · 2 → «يومان» · 3–10 → «أيام» · 11+ → «يومًا»
 */
export function unitWord(n, unit, { oblique = false } = {}) {
  const u = unitOf(unit)
  const a = Math.abs(Math.trunc(Number(n) || 0))
  if (a === 1) return u.singular
  if (a === 2) return oblique ? u.twoObl : u.two
  if (a >= 3 && a <= 10) return u.few
  if (a === 0) return u.few
  return u.many
}

/**
 * العدد مع المعدود بصيغته الصحيحة.
 * @param {number} n العدد (يُؤخذ مطلقه)
 * @param {'day'|'hour'|'minute'|'week'|'month'|'year'|'page'|'time'|'dhikr'|'record'|'file'|'contact'|'night'|'rakah'|'step'} unit
 * @param {{oblique?: boolean}} [opts] oblique = حالة الجر/النصب (بعد «منذ» و«بعد» و«كل»…): «يومين» بدل «يومان»
 */
export function formatCount(n, unit, { oblique = false } = {}) {
  const u = unitOf(unit)
  const raw = Number(n)
  const v = Number.isFinite(raw) ? Math.abs(raw) : 0
  if (Number.isInteger(v)) {
    if (v === 1) return u.one
    if (v === 2) return oblique ? u.twoObl : u.two
    if (v === 0) return `0 ${u.few}`
    if (v <= 10) return `${v} ${u.few}`
  }
  return `${fmtNum(v)} ${u.many}`
}

export const formatDays = (n, opts) => formatCount(n, 'day', opts)
