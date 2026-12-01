// أيام الصيام المسنونة والمحرّمة بالتقويم الهجري (أم القرى عبر Intl).
// تنبيه: بداية الشهر الفعلية تتبع رؤية الهلال وقد تختلف يومًا عن التقويم.
import { toHijri, HIJRI_MONTHS } from '../../core/hijri.js'

export const FAST_TYPES = {
  ramadan: { label: 'صيام رمضان', kind: 'fard', source: 'فرض بنص القرآن: سورة البقرة ١٨٣–١٨٥' },
  monday: { label: 'صيام يوم الاثنين', kind: 'sunnah', source: 'رواه مسلم (١١٦٢) — «ذاك يوم وُلدت فيه»، ورواه الترمذي (٧٤٧) في عرض الأعمال يوم الاثنين والخميس' },
  thursday: { label: 'صيام يوم الخميس', kind: 'sunnah', source: 'رواه الترمذي (٧٤٧) — عرض الأعمال يوم الاثنين والخميس' },
  white: { label: 'الأيام البيض', kind: 'sunnah', source: 'رواه الترمذي (٧٦١) والنسائي — الثالث عشر والرابع عشر والخامس عشر' },
  arafah: { label: 'صيام يوم عرفة', kind: 'sunnah', source: 'رواه مسلم (١١٦٢) — لغير الحاج' },
  ashura: { label: 'صيام عاشوراء', kind: 'sunnah', source: 'رواه مسلم (١١٦٢)' },
  tasua: { label: 'صيام تاسوعاء', kind: 'sunnah', source: 'رواه مسلم (١١٣٤) — «لأصومنّ التاسع»' },
  shawwal: { label: 'من ستّ شوال', kind: 'sunnah', source: 'رواه مسلم (١١٦٤)' },
  eid: { label: 'يوم العيد — لا يُصام', kind: 'haram', source: 'متفق عليه: النهي عن صوم يومي الفطر والأضحى' },
  tashreeq: { label: 'أيام التشريق — لا تُصام', kind: 'haram', source: 'رواه مسلم (١١٤١) — «أيام التشريق أيام أكل وشرب»' },
}

const isoDate = (iso) => new Date(`${iso}T12:00:00`)

/** يعيد معلومات اليوم: الهجري ونوع الصيام */
export function fastingInfo(iso) {
  const h = toHijri(iso)
  const wd = isoDate(iso).getDay() // 0 الأحد
  const tags = []
  if ((h.m === 10 && h.d === 1) || (h.m === 12 && h.d === 10)) tags.push('eid')
  else if (h.m === 12 && h.d >= 11 && h.d <= 13) tags.push('tashreeq')
  else if (h.m === 9) tags.push('ramadan')
  else {
    if (h.m === 12 && h.d === 9) tags.push('arafah')
    if (h.m === 1 && h.d === 10) tags.push('ashura')
    if (h.m === 1 && h.d === 9) tags.push('tasua')
    if (h.d >= 13 && h.d <= 15) tags.push('white')
    if (h.m === 10 && h.d >= 2) tags.push('shawwal')
    if (wd === 1) tags.push('monday')
    if (wd === 4) tags.push('thursday')
  }
  return { iso, h, hLabel: `${h.d} ${HIJRI_MONTHS[h.m - 1]}`, wd, tags, haram: tags.some((t) => FAST_TYPES[t].kind === 'haram') }
}

export const addDays = (iso, n) => { const d = isoDate(iso); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }

/** الأيام القادمة المسنونة خلال N يومًا */
export function upcomingFasts(fromIso, days = 60) {
  const out = []
  for (let i = 0; i < days; i++) {
    const info = fastingInfo(addDays(fromIso, i))
    if (info.tags.length && !info.haram) out.push(info)
  }
  return out
}
