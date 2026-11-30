// مطابقة كلمات إعلان الوظيفة مع السيرة — محليًا بالكامل (بدون ذكاء اصطناعي)
const AR_STOP_RAW = ('في من على الى إلى عن مع او أو ثم ان أن إن كان كانت يكون هذا هذه ذلك التي الذي الذين لدى لدي عند كل بعض غير بين حتى قد لا ما لم لن هو هي هم نحن انت أنت مثل ايضا أيضا خلال حول يجب يفضل وظيفة الوظيفة شركة الشركة مطلوب نبحث المتقدم المرشح سنوات سنة خبرة الخبرة عمل العمل قدرة القدرة جيد جيدة ممتاز ممتازة اللغة لغة متطلبات المتطلبات متطلب شروط الشروط مهام المهام يجب لديه لديك تكون يكون اكثر أكثر اقل أقل عالية عالي'.split(' '))
const EN_STOP = new Set('the and for with you your our are will have has this that from into able ability work job role team years year experience skills skill strong good excellent knowledge required preferred must plus etc who what we they their about using use including such as of to in on at by or an be is a'.split(' '))

export function normalize(word) {
  let w = word.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  w = w.replace(/^[^\p{L}\p{N}+#]+|[^\p{L}\p{N}+#]+$/gu, '')
  if (/^[\u0600-\u06FF]/.test(w)) {
    if (w.length > 5 && /^(وال|بال|فال|كال)/.test(w)) w = w.slice(3)
    else if (w.length > 4 && w.startsWith('لل')) w = w.slice(2)
    else if (w.length >= 6 && w.startsWith('ل')) w = w.slice(1)
    else if (w.length > 4 && w.startsWith('ال')) w = w.slice(2)
    if (w.length > 5 && /(ات|ين|ون)$/.test(w)) w = w.slice(0, -2)
  } else if (w.length > 4 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1)
  return w
}

export const tokens = (text = '') => text.split(/[\s,،.;:()/\\|•\-–—"'«»!?؟]+/).map(normalize).filter((w) => w.length >= 2)
const AR_STOP = new Set(AR_STOP_RAW.map(normalize))
const isStop = (w) => AR_STOP.has(w) || EN_STOP.has(w) || /^\d+$/.test(w)

/** أهم كلمات الإعلان مرتبة بالتكرار */
export function adKeywords(ad, max = 30) {
  const freq = new Map()
  const display = new Map()
  for (const raw of ad.split(/[\s,،.;:()/\\|•\-–—"'«»!?؟]+/)) {
    const w = normalize(raw)
    if (w.length < 3 || isStop(w)) continue
    freq.set(w, (freq.get(w) || 0) + 1)
    if (!display.has(w)) display.set(w, raw.replace(/^[^\p{L}\p{N}+#]+|[^\p{L}\p{N}+#]+$/gu, ''))
  }
  const list = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, max).map(([w]) => w)
  list.display = display
  return list
}

const bi = (v) => (v && typeof v === 'object' ? `${v.ar || ''} ${v.en || ''}` : v || '')
export const cvText = (cv) => [bi(cv.title), bi(cv.about), bi(cv.skills), ...cv.experience.map((e) => `${bi(e.role)} ${bi(e.company)} ${bi(e.details)}`), ...cv.education.map((e) => `${bi(e.degree)} ${bi(e.school)}`), ...cv.certificates.map((c) => `${bi(c.name)} ${bi(c.issuer)}`)].join(' ')

export function analyze(cv, ad) {
  const kws = adKeywords(ad)
  const have = new Set(tokens(cvText(cv)))
  const matched = kws.filter((k) => have.has(k))
  const missing = kws.filter((k) => !have.has(k))
  const score = kws.length ? Math.round((matched.length / kws.length) * 100) : 0
  const show = (k) => kws.display.get(k) || k
  return { keywords: kws, matched, missing, score, matchedSet: new Set(matched), show }
}

const itemScore = (text, set) => tokens(text).filter((t) => set.has(t)).length

/** نسخة من السيرة مرتبة حسب ملاءمتها للإعلان */
export function tailor(cv, set) {
  const sortBy = (arr, f) => arr.map((x, i) => ({ x, i, s: itemScore(f(x), set) })).sort((a, b) => b.s - a.s || a.i - b.i).map((o) => ({ ...o.x, _score: o.s }))
  const skills = (lang) => (cv.skills?.[lang] || '').split(/[,،]/).map((s) => s.trim()).filter(Boolean).sort((a, b) => itemScore(b, set) - itemScore(a, set)).join('، ')
  return {
    ...cv,
    experience: sortBy(cv.experience, (e) => `${bi(e.role)} ${bi(e.details)}`),
    certificates: sortBy(cv.certificates, (c) => bi(c.name)),
    skills: { ar: skills('ar'), en: skills('en') },
  }
}
