// استيراد الأذكار الخاصة من ملف نصي/JSON/CSV. التنسيقات المقبولة (سطر لكل ذكر):
//   نص الذكر | 33          نص الذكر × 33          نص الذكر x33          «نص الذكر»,33 (CSV)
//   أو ملف JSON: [{ "text": "...", "count": 33 }, ...] أو ["نص", "نص"]
// العدد الافتراضي ١ — الحد الأقصى ١٠٬٠٠٠ للعدّاد و٢٬٠٠٠ حرف للنص و٢٠٠ ذكر في الاستيراد الواحد.
export const MAX_TEXT = 2000
export const MAX_COUNT = 10000
export const MAX_ITEMS = 200

const toLatin = (s) => String(s).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
const clampCount = (n) => Math.min(MAX_COUNT, Math.max(1, Math.round(Number(n)) || 1))

function parseLine(line) {
  let l = line.trim().replace(/^[-•*]\s+/, '') // نقاط القوائم فقط (لا تُزال أرقام العدّ)
  if (!l) return null
  let count = 1
  const m = l.match(/^(.*\S)\s*(?:\||×|[xX]|\*|,|،|;|؛)\s*([0-9٠-٩]{1,5})\s*$/i)
  if (m) { l = m[1].trim(); count = clampCount(toLatin(m[2])) }
  l = l.replace(/^["«“]+|["»”]+$/g, '').trim()
  return l ? { text: l, count } : null
}

/** يحلل محتوى الملف → { items, rejected, truncated }: rejected = إدخالات مهملة (نص طويل جدًا أو غير صالح) */
export function parseDhikrFile(content) {
  const src = String(content || '').replace(/^\uFEFF/, '').trim()
  if (!src) return { items: [], rejected: 0, truncated: 0 }
  let entries // كل عنصر: { text, count } أو null (غير صالح)
  const lineMode = () => src.split(/\r?\n/).filter((l) => l.trim()).map(parseLine)
  if (src.startsWith('[') || src.startsWith('{')) {
    try {
      const j = JSON.parse(src)
      const arr = Array.isArray(j) ? j : Array.isArray(j?.items) ? j.items : [j]
      entries = arr.map((x) => (typeof x === 'string' ? parseLine(x) : x && typeof x.text === 'string' && x.text.trim() ? { text: x.text.trim(), count: clampCount(x.count) } : null))
    } catch { entries = lineMode() }
  } else entries = lineMode()
  let rejected = 0
  const seen = new Set()
  const items = []
  for (const e of entries) {
    if (!e || e.text.length > MAX_TEXT) { rejected++; continue }
    if (seen.has(e.text)) continue
    seen.add(e.text)
    items.push(e)
  }
  return { items: items.slice(0, MAX_ITEMS), rejected, truncated: Math.max(0, items.length - MAX_ITEMS) }
}

/** يزيل ما يوجد عندك مسبقًا (نفس النص) */
export const excludeExisting = (items, existing = []) => {
  const have = new Set(existing.map((e) => String(e.text).trim()))
  const fresh = items.filter((i) => !have.has(i.text))
  return { fresh, duplicates: items.length - fresh.length }
}
