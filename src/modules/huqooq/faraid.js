// حاسبة المواريث (الفرائض) للحالات الشائعة — إرشادية فقط، وليست فتوى ولا حكمًا قضائيًا.
// تتبع قول جمهور الفقهاء في الحالات المدعومة، وتوقف الحساب وتنبّه في المسائل الخلافية
// (الجد مع الإخوة، المشتركة) أو في ورثة غير مدعومين (الأعمام وأبناء الإخوة...).
// كل الحسابات بالكسور الدقيقة (بدون تقريب).

const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1 }
export class Fr {
  constructor(n, d = 1) { if (d < 0) { n = -n; d = -d } const g = gcd(n, d); this.n = n / g; this.d = d / g }
  add(o) { return new Fr(this.n * o.d + o.n * this.d, this.d * o.d) }
  sub(o) { return new Fr(this.n * o.d - o.n * this.d, this.d * o.d) }
  mul(o) { return typeof o === 'number' ? new Fr(this.n * o, this.d) : new Fr(this.n * o.n, this.d * o.d) }
  div(o) { return typeof o === 'number' ? new Fr(this.n, this.d * o) : new Fr(this.n * o.d, this.d * o.n) }
  cmp(o) { return this.n * o.d - o.n * this.d }
  isZero() { return this.n === 0 }
  value() { return this.n / this.d }
  toString() { return this.d === 1 ? `${this.n}` : `${this.n}/${this.d}` }
}
const F = (n, d) => new Fr(n, d)
const ZERO = F(0, 1)

/** أنواع الورثة المدعومة (بالنسبة لصاحب الوصية/المتوفى) */
export const HEIR_TYPES = [
  { id: 'husband', label: 'الزوج', max: 1, sex: 'f' },      // يظهر إذا كان صاحب الوصية أنثى
  { id: 'wife', label: 'الزوجة / الزوجات', max: 4, sex: 'm' }, // يظهر إذا كان ذكرًا
  { id: 'father', label: 'الأب', max: 1 },
  { id: 'mother', label: 'الأم', max: 1 },
  { id: 'grandfather', label: 'الجد (أبو الأب)', max: 1 },
  { id: 'grandmotherM', label: 'الجدة (أم الأم)', max: 1 },
  { id: 'grandmotherF', label: 'الجدة (أم الأب)', max: 1 },
  { id: 'son', label: 'الأبناء', max: 30 },
  { id: 'daughter', label: 'البنات', max: 30 },
  { id: 'sonsSon', label: 'أبناء الابن', max: 30 },
  { id: 'sonsDaughter', label: 'بنات الابن', max: 30 },
  { id: 'fullBrother', label: 'الإخوة الأشقاء', max: 30 },
  { id: 'fullSister', label: 'الأخوات الشقيقات', max: 30 },
  { id: 'patBrother', label: 'الإخوة لأب', max: 30 },
  { id: 'patSister', label: 'الأخوات لأب', max: 30 },
  { id: 'matSibling', label: 'الإخوة/الأخوات لأم', max: 30 },
]
export const heirLabel = (id) => HEIR_TYPES.find((h) => h.id === id)?.label || id

/**
 * h: { husband, wife, father, mother, grandfather, grandmotherM, grandmotherF, son, daughter, sonsSon, sonsDaughter,
 *      fullBrother, fullSister, patBrother, patSister, matSibling } أعداد
 * يعيد { ok, shares: [{ id, count, share: Fr (للمجموعة), each: Fr, basis, blockedBy? }], awl, radd, notes, unresolved: Fr, error? }
 */
export function computeInheritance(input) {
  const h = Object.fromEntries(HEIR_TYPES.map((t) => [t.id, Math.max(0, Math.min(t.max, Number(input[t.id]) || 0))]))
  const notes = []
  if (h.husband && h.wife) return { ok: false, error: 'لا يجتمع زوج وزوجة في مسألة واحدة.' }
  const hasMaleDesc = h.son + h.sonsSon > 0
  const hasDesc = hasMaleDesc || h.daughter + h.sonsDaughter > 0
  const siblings = h.fullBrother + h.fullSister + h.patBrother + h.patSister + h.matSibling
  const blocked = []
  const block = (id, by) => { if (h[id]) blocked.push({ id, count: h[id], blockedBy: by }); h[id] = 0 }

  // الحجب
  if (h.father) block('grandfather', 'الأب')
  if (h.mother) { block('grandmotherM', 'الأم'); block('grandmotherF', 'الأم') }
  if (h.father && h.grandmotherF) { block('grandmotherF', 'الأب'); notes.push('حجب الجدة لأب بالأب قول الجمهور، وعند الحنابلة ترث مع الأب.') }
  if (h.son) { block('sonsSon', 'الابن'); block('sonsDaughter', 'الابن') }
  if (h.daughter >= 2 && !h.sonsSon) block('sonsDaughter', 'البنتين فأكثر (ولا معصّب)')
  const maleLine = h.son || h.sonsSon || h.father
  if (maleLine) {
    const by = h.son ? 'الابن' : h.sonsSon ? 'ابن الابن' : 'الأب'
    for (const id of ['fullBrother', 'fullSister', 'patBrother', 'patSister']) block(id, by)
  }
  if (hasDesc || h.father || h.grandfather) block('matSibling', hasDesc ? 'الفرع الوارث' : h.father ? 'الأب' : 'الجد')

  // مسائل خلافية — لا نحسبها
  if (h.grandfather && (h.fullBrother + h.fullSister + h.patBrother + h.patSister) > 0)
    return { ok: false, contested: true, error: 'اجتماع الجد مع الإخوة الأشقاء أو لأب مسألة خلافية بين المذاهب (ومنها الأكدرية). راجع مختصًا أو المحكمة.' }
  if (h.husband && (h.mother || h.grandmotherM || h.grandmotherF) && h.matSibling >= 2 && h.fullBrother > 0 && !hasDesc && !h.father && !h.grandfather)
    return { ok: false, contested: true, error: 'هذه «المسألة المشتركة (الحِماريّة)» وفيها خلاف مشهور بين المذاهب. راجع مختصًا أو المحكمة.' }

  const fs = h.fullSister, ps = h.patSister
  const femDesc = h.daughter + h.sonsDaughter > 0
  // الأخت الشقيقة عصبة مع الغير (مع البنات) ⇒ تحجب الإخوة والأخوات لأب
  const fullSisterWithOthers = fs > 0 && !h.fullBrother && femDesc
  if (h.fullBrother) { block('patBrother', 'الأخ الشقيق'); block('patSister', 'الأخ الشقيق') }
  if (fullSisterWithOthers) { block('patBrother', 'الأخت الشقيقة (عصبة مع الغير)'); block('patSister', 'الأخت الشقيقة (عصبة مع الغير)') }
  if (fs >= 2 && !h.patBrother && !femDesc) block('patSister', 'الشقيقتين فأكثر (ولا معصّب)')

  const fixed = [] // { id, count, share, basis }
  const fx = (id, share, basis) => fixed.push({ id, count: h[id], share, basis })

  // الزوجان
  if (h.husband) fx('husband', hasDesc ? F(1, 4) : F(1, 2), hasDesc ? 'الربع لوجود الفرع الوارث' : 'النصف لعدم الفرع الوارث')
  if (h.wife) fx('wife', hasDesc ? F(1, 8) : F(1, 4), hasDesc ? 'الثمن لوجود الفرع الوارث' : 'الربع لعدم الفرع الوارث')
  const spouseShare = fixed.length ? fixed[0].share : ZERO

  // الأب / الجد
  const paternal = h.father ? 'father' : h.grandfather ? 'grandfather' : null
  if (paternal && hasDesc) fx(paternal, F(1, 6), hasMaleDesc ? 'السدس فرضًا لوجود الفرع الوارث المذكر' : 'السدس فرضًا + الباقي تعصيبًا (لوجود فرع وارث مؤنث فقط)')

  // الأم
  if (h.mother) {
    if (hasDesc || siblings >= 2) fx('mother', F(1, 6), hasDesc ? 'السدس لوجود الفرع الوارث' : 'السدس لوجود جمع من الإخوة')
    else if (h.father && spouseShare.n) { fx('mother', F(1, 1).sub(spouseShare).div(3), 'ثلث الباقي بعد فرض الزوج/الزوجة (العُمَريّتان)'); notes.push('هذه إحدى «العُمَريّتين»: للأم ثلث الباقي.') }
    else fx('mother', F(1, 3), 'الثلث لعدم الفرع الوارث وعدم جمع الإخوة')
  }
  // الجدات: السدس يشتركن فيه
  const gm = (h.grandmotherM ? 1 : 0) + (h.grandmotherF ? 1 : 0)
  if (gm) {
    const each = F(1, 6).div(gm)
    if (h.grandmotherM) fixed.push({ id: 'grandmotherM', count: 1, share: each, basis: gm > 1 ? 'تشترك الجدتان في السدس' : 'السدس' })
    if (h.grandmotherF) fixed.push({ id: 'grandmotherF', count: 1, share: each, basis: gm > 1 ? 'تشترك الجدتان في السدس' : 'السدس' })
  }
  // البنات
  if (h.daughter && !h.son) fx('daughter', h.daughter === 1 ? F(1, 2) : F(2, 3), h.daughter === 1 ? 'النصف للبنت الواحدة' : 'الثلثان للبنتين فأكثر')
  // بنات الابن
  if (h.sonsDaughter && !h.sonsSon) {
    if (!h.daughter) fx('sonsDaughter', h.sonsDaughter === 1 ? F(1, 2) : F(2, 3), h.sonsDaughter === 1 ? 'النصف' : 'الثلثان')
    else if (h.daughter === 1) fx('sonsDaughter', F(1, 6), 'السدس تكملة الثلثين مع البنت')
  }
  // الأخوات الشقيقات (بالفرض)
  if (fs && !h.fullBrother && !femDesc) fx('fullSister', fs === 1 ? F(1, 2) : F(2, 3), fs === 1 ? 'النصف' : 'الثلثان')
  // الأخوات لأب (بالفرض)
  if (h.patSister && !h.patBrother && !femDesc && !fullSisterWithOthers) {
    if (!fs) fx('patSister', h.patSister === 1 ? F(1, 2) : F(2, 3), h.patSister === 1 ? 'النصف' : 'الثلثان')
    else if (fs === 1) fx('patSister', F(1, 6), 'السدس تكملة الثلثين مع الشقيقة')
  }
  // الإخوة لأم
  if (h.matSibling) fx('matSibling', h.matSibling === 1 ? F(1, 6) : F(1, 3), h.matSibling === 1 ? 'السدس' : 'الثلث يقتسمونه بالتساوي (الذكر كالأنثى)')

  // العصبة (الأقرب فالأقرب)
  let asaba = null
  if (h.son) asaba = { groups: [['son', 2], ['daughter', 1]], basis: 'الباقي تعصيبًا للذكر مثل حظ الأنثيين' }
  else if (h.sonsSon) asaba = { groups: [['sonsSon', 2], ['sonsDaughter', 1]], basis: 'الباقي تعصيبًا للذكر مثل حظ الأنثيين' }
  else if (paternal) asaba = { groups: [[paternal, 1]], basis: 'الباقي تعصيبًا' }
  else if (h.fullBrother) asaba = { groups: [['fullBrother', 2], ['fullSister', 1]], basis: 'الباقي تعصيبًا للذكر مثل حظ الأنثيين' }
  else if (fullSisterWithOthers) asaba = { groups: [['fullSister', 1]], basis: 'الباقي عصبةً مع الغير (مع البنات)' }
  else if (h.patBrother) asaba = { groups: [['patBrother', 2], ['patSister', 1]], basis: 'الباقي تعصيبًا للذكر مثل حظ الأنثيين' }
  else if (h.patSister && femDesc) asaba = { groups: [['patSister', 1]], basis: 'الباقي عصبةً مع الغير (مع البنات)' }

  let total = fixed.reduce((s, x) => s.add(x.share), ZERO)
  let awl = false, radd = false
  let unresolved = ZERO
  const result = new Map() // id -> { share, basis }
  const put = (id, count, share, basis) => {
    const cur = result.get(id)
    if (cur) { cur.share = cur.share.add(share); cur.basis += ` + ${basis}` } else result.set(id, { id, count, share, basis })
  }

  if (total.cmp(F(1, 1)) > 0) {
    awl = true
    notes.push(`عَوْل: مجموع الفروض ${total} أكبر من التركة، فتُنقص الأنصبة بالنسبة.`)
    for (const x of fixed) put(x.id, x.count, x.share.div(total), x.basis + ' (بعد العَوْل)')
    total = F(1, 1)
  } else {
    for (const x of fixed) put(x.id, x.count, x.share, x.basis)
    const rest = F(1, 1).sub(total)
    if (!rest.isZero()) {
      if (asaba) {
        const units = asaba.groups.reduce((s, [id, w]) => s + h[id] * w, 0)
        for (const [id, w] of asaba.groups) if (h[id]) put(id, h[id], rest.mul(h[id] * w).div(units), asaba.basis)
      } else {
        const raddable = fixed.filter((x) => x.id !== 'husband' && x.id !== 'wife')
        const base = raddable.reduce((s, x) => s.add(x.share), ZERO)
        if (raddable.length) {
          radd = true
          notes.push('رَدّ: لا يوجد عاصب، فيُرد الباقي على أصحاب الفروض (عدا الزوجين) بنسبة فروضهم.')
          for (const x of raddable) { const r = result.get(x.id); r.share = r.share.add(rest.mul(x.share).div(base)); r.basis += ' + الرد' }
        } else {
          unresolved = rest
          notes.push('الباقي بلا وارث مدعوم هنا: قد يكون لعاصب أبعد (عم، ابن أخ…) أو يُرد على الزوج/الزوجة أو لبيت المال حسب الحال — راجع مختصًا.')
        }
      }
    }
  }
  const shares = [...result.values()].filter((x) => x.count > 0).map((x) => ({ ...x, each: x.share.div(x.count) }))
  if (!shares.length && unresolved.isZero()) return { ok: false, error: 'أضف وارثًا واحدًا على الأقل.' }
  return { ok: true, shares, blocked, awl, radd, notes, unresolved }
}

/** توزيع مبلغ التركة: الصافي = الأصول − التجهيز − الديون − الوصية (بحد أقصى الثلث) */
export function estatePlan({ assets = 0, funeral = 0, debts = 0, bequests = 0 }) {
  const afterDebts = Math.max(0, assets - funeral - debts)
  const third = afterDebts / 3
  const bequestAllowed = Math.min(bequests, third)
  return { assets, funeral, debts, afterDebts, third, bequests, bequestAllowed, bequestExceeds: bequests > third, net: afterDebts - bequestAllowed }
}
