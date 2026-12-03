// استيراد الأقارب من جهات الاتصال — بلا خادم: منتقي الجهات (Contact Picker) حيث يتوفر، وإلا ملف vCard (.vcf)
// الذي يصدّره آيفون وأندرويد من تطبيق جهات الاتصال. كل شيء يُعالَج على الجهاز ولا يُرفع أي شيء.

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'
const toLatinDigits = (s) => String(s).replace(/[٠-٩]/g, (d) => ARABIC_DIGITS.indexOf(d))

/** ينظّف رقم الجوال: أرقام لاتينية، دون فواصل، مع الإبقاء على + البادئة */
export function normalizePhone(raw) {
  if (!raw) return ''
  const s = toLatinDigits(raw).trim()
  const plus = s.startsWith('+') || s.startsWith('00')
  const digits = s.replace(/\D/g, '').replace(/^00/, '')
  if (digits.length < 5) return ''
  return plus ? `+${digits}` : digits
}

/** مفتاح مقارنة للتكرار: آخر ٩ أرقام (يتجاهل الصفر البادئ ورمز الدولة) */
export const phoneKey = (p) => normalizePhone(p).replace(/\D/g, '').slice(-9)
const nameKey = (n) => String(n || '').replace(/\s+/g, ' ').trim().toLowerCase()

function decodeQP(value) {
  try {
    const bytes = []
    const s = value.replace(/=\r?\n/g, '')
    for (let i = 0; i < s.length; i++) {
      if (s[i] === '=' && /^[0-9A-Fa-f]{2}$/.test(s.slice(i + 1, i + 3))) { bytes.push(parseInt(s.slice(i + 1, i + 3), 16)); i += 2 } else bytes.push(...new TextEncoder().encode(s[i]))
    }
    return new TextDecoder('utf-8').decode(new Uint8Array(bytes))
  } catch { return value }
}
const unescapeV = (s) => s.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1')

/** يقرأ نص vCard (2.1/3.0/4.0) ويعيد [{ name, phone }] — بدون أسماء فارغة */
export function parseVCards(text) {
  if (!text || typeof text !== 'string') return []
  // فكّ الأسطر المطوية (سطر يبدأ بمسافة/تبويب يكمل ما قبله) وأسطر QP المنتهية بـ =
  const raw = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n')
  const lines = []
  for (const l of raw) {
    if (/^[ \t]/.test(l) && lines.length) lines[lines.length - 1] += l.slice(1)
    else if (lines.length && /QUOTED-PRINTABLE/i.test(lines[lines.length - 1]) && /=$/.test(lines[lines.length - 1])) lines[lines.length - 1] = lines[lines.length - 1].slice(0, -1) + l
    else lines.push(l)
  }
  const out = []
  let cur = null
  for (const line of lines) {
    const up = line.trim().toUpperCase()
    if (up === 'BEGIN:VCARD') { cur = { fn: '', n: '', tels: [] }; continue }
    if (up === 'END:VCARD') {
      if (cur) {
        const name = (cur.fn || cur.n).replace(/\s+/g, ' ').trim()
        const tel = cur.tels.find((t) => t.cell) || cur.tels[0]
        if (name) out.push({ name, phone: tel ? tel.value : '' })
      }
      cur = null; continue
    }
    if (!cur) continue
    const idx = line.indexOf(':')
    if (idx < 0) continue
    const head = line.slice(0, idx)
    let value = line.slice(idx + 1)
    const params = head.split(';')
    const prop = params[0].split('.').pop().toUpperCase() // item1.TEL من آيفون
    if (/ENCODING=QUOTED-PRINTABLE/i.test(head)) value = decodeQP(value)
    if (prop === 'FN') cur.fn = unescapeV(value)
    else if (prop === 'N') { const [fam = '', giv = '', add = ''] = value.split(';'); cur.n = [giv, add, fam].map(unescapeV).filter(Boolean).join(' ') }
    else if (prop === 'TEL') { const v = normalizePhone(value.replace(/^tel:/i, '')); if (v) cur.tels.push({ value: v, cell: /CELL|MOBILE/i.test(head) }) }
  }
  return out
}

/** يستبعد المكرَّر داخل القائمة الواردة ومقابل الموجود (بالجوال، وإلا بالاسم) */
export function dedupeContacts(incoming, existing = []) {
  const seenP = new Set(existing.map((e) => phoneKey(e.phone)).filter(Boolean))
  const seenN = new Set(existing.map((e) => nameKey(e.name)))
  const fresh = []
  let skipped = 0
  for (const c of incoming) {
    const pk = phoneKey(c.phone)
    const nk = nameKey(c.name)
    if ((pk && seenP.has(pk)) || (!pk && seenN.has(nk))) { skipped++; continue }
    if (pk) seenP.add(pk)
    seenN.add(nk)
    fresh.push(c)
  }
  return { fresh, skipped }
}

export const contactPickerSupported = () => typeof navigator !== 'undefined' && 'contacts' in navigator && typeof navigator.contacts?.select === 'function'

/** منتقي جهات الاتصال (أندرويد/كروم) — يعيد [{ name, phone }] */
export async function pickContacts() {
  const res = await navigator.contacts.select(['name', 'tel'], { multiple: true })
  return res.map((r) => ({ name: (r.name?.[0] || '').replace(/\s+/g, ' ').trim(), phone: normalizePhone(r.tel?.[0] || '') })).filter((c) => c.name)
}
