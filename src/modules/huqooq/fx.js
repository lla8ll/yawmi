// أسعار الصرف الحيّة — مصدر مفتوح بلا مفتاح (ExchangeRate-API: الواجهة المفتوحة، تُحدَّث مرة يوميًا).
// يُطلب الجلب بضغطة المستخدم (أو يوميًا إن فعّل ذلك)، وتُحفظ آخر قيم ناجحة للعمل دون اتصال.
export const FX_URL = 'https://open.er-api.com/v6/latest/SAR'
export const FX_SOURCE = { name: 'ExchangeRate-API', url: 'https://www.exchangerate-api.com' }
const DAY_MS = 24 * 3600 * 1000

/**
 * يحوّل استجابة المصدر (كم وحدة أجنبية لكل ١ ريال) إلى «كم ريالًا لكل وحدة».
 * يتجاهل أي عملة ناقصة/غير صالحة ويبقيها على قيمتها الحالية؛ يرمي خطأً إن لم تصلح الاستجابة إطلاقًا.
 */
export function parseRates(json, codes) {
  if (!json || json.result !== 'success' || !json.rates || typeof json.rates !== 'object') throw new Error('استجابة غير صالحة من مصدر الأسعار')
  const rates = {}
  for (const c of codes) {
    if (c === 'SAR') continue
    const perSar = Number(json.rates[c])
    if (Number.isFinite(perSar) && perSar > 0) rates[c] = Math.round((1 / perSar) * 10000) / 10000
  }
  if (!Object.keys(rates).length) throw new Error('لم تصل أسعار للعملات المطلوبة')
  const ts = Number(json.time_last_update_unix)
  return { rates, sourceUpdatedAt: Number.isFinite(ts) && ts > 0 ? new Date(ts * 1000).toISOString() : null }
}

/** يجلب الأسعار؛ fetchImpl للاختبار. الأخطاء تُترجم لرسائل عربية واضحة. */
export async function fetchRates(codes, fetchImpl = globalThis.fetch, signal) {
  let res
  try { res = await fetchImpl(FX_URL, { signal, cache: 'no-store' }) } catch { throw new Error('تعذّر الاتصال بالإنترنت — تبقى الأسعار المحفوظة كما هي.') }
  if (!res.ok) throw new Error('مصدر الأسعار لا يستجيب الآن، حاول لاحقًا.')
  let json
  try { json = await res.json() } catch { throw new Error('استجابة غير مفهومة من مصدر الأسعار.') }
  return parseRates(json, codes)
}

/** هل مرّ أكثر من ٢٤ ساعة على آخر تحديث ناجح؟ */
export const isStale = (meta, now = Date.now()) => !meta?.fetchedAt || !(now - new Date(meta.fetchedAt).getTime() < DAY_MS)
