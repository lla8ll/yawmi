// إعادة الصياغة بالذكاء الاصطناعي — اختيارية وتحتاج مفتاح API.
// ⚠️ أي مفتاح يوضع هنا يظهر داخل كود الموقع للجميع. للاستخدام الحقيقي ضعه خلف دالة خادم (مثل Vercel Function).
export const AI_API_KEY = 'YOUR_API_KEY_HERE'
export const AI_ENDPOINT = 'https://api.openai.com/v1/chat/completions' // أي خدمة متوافقة مع OpenAI
export const AI_MODEL = 'gpt-4o-mini'

export const aiEnabled = () => AI_API_KEY && AI_API_KEY !== 'YOUR_API_KEY_HERE'

export async function rewriteAbout(about, jobAd, lang = 'ar') {
  if (!aiEnabled()) throw new Error('ميزة الذكاء الاصطناعي تحتاج مفتاح API في src/modules/cv/ai.js')
  const res = await fetch(AI_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${AI_API_KEY}` },
    body: JSON.stringify({
      model: AI_MODEL,
      messages: [
        { role: 'system', content: `Rewrite the CV summary to fit the job ad. Reply in ${lang === 'ar' ? 'Arabic' : 'English'}, max 4 sentences, no invented facts.` },
        { role: 'user', content: `Summary:\n${about}\n\nJob ad:\n${jobAd}` },
      ],
    }),
  })
  if (!res.ok) throw new Error(`AI error ${res.status}`)
  return (await res.json()).choices?.[0]?.message?.content?.trim() || about
}
