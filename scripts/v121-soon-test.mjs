// v1.2.1 — يتأكد أن كل ميزة «قريباً» ظاهرة، معطّلة، والضغط عليها يعرض «هذه الميزة قيد التطوير» بدون أخطاء.
// BASE=https://yawmi-3bot-ai.vercel.app PREFIX=live-v1.2.1 node scripts/v121-soon-test.mjs
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const BASE = process.env.BASE || 'http://localhost:4173'
const PREFIX = process.env.PREFIX || 'v1.2.1'
const SHOTS = process.env.SHOTS !== '0'
mkdirSync('previews', { recursive: true })
let fails = 0
const ok = (c, m) => { if (!c) { fails++; console.log('✗', m) } else console.log('✓', m) }
const errors = []
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const ctx = await browser.newContext({ locale: 'ar-SA', timezoneId: 'Asia/Riyadh', geolocation: { latitude: 24.7136, longitude: 46.6753 }, permissions: ['geolocation'], serviceWorkers: 'block', viewport: { width: 414, height: 896 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' })
const page = await ctx.newPage()
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`${m.type()}: ${m.text()}`) })
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
const go = async (p) => { await page.evaluate(() => { const t = document.getElementById('soon-toast'); if (t) t.hidden = true }).catch(() => {}); await page.goto(BASE + p, { waitUntil: 'networkidle' }); await page.waitForTimeout(700) }
const shot = async (name) => { if (SHOTS) await page.screenshot({ path: `previews/${PREFIX}-${name}.png` }) }
const seen = []
const soon = async (title, shotName) => {
  const el = page.locator(`[data-soon="${title}"]`).first()
  const vis = (await el.count()) && await el.isVisible().catch(() => false)
  if (!vis) { ok(false, `soon: ${title} (not visible, count ${await el.count()})`); return }
  await el.evaluate((e) => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(150)
  const badge = (await el.innerText()).includes('قريباً') && (await el.getAttribute('aria-disabled')) === 'true'
  if (shotName && !shotName.endsWith('toast')) { await page.evaluate(() => { const t = document.getElementById('soon-toast'); if (t) t.hidden = true }); await shot(shotName) }
  await el.click({ force: true }); await page.waitForTimeout(250)
  const toast = await page.locator('#soon-toast').isVisible() && (await page.locator('#soon-toast').innerText()) === 'هذه الميزة قيد التطوير'
  ok(badge && toast, `soon: ${title}`)
  seen.push(title)
  if (shotName?.endsWith('toast')) { await page.waitForTimeout(150); await shot(shotName) }
  await page.waitForTimeout(100)
}
const openMore = async (label) => { await go('/sakina?tab=more'); await page.getByRole('button', { name: label }).first().click(); await page.waitForTimeout(500) }

// الرئيسية — الأقسام الجديدة
await go('/')
for (const t of ['سكينة', 'حقوقي', 'مركباتي']) ok(await page.getByRole('link', { name: t }).first().isVisible(), `home tile: ${t}`)
await shot('home')

// سكينة
await go('/sakina?tab=adhkar&cat=sabah'); await soon('استمع للذكر بصوت قارئ', 'sakina-adhkar-audio')
await go('/sakina?tab=adhkar'); await soon('أضف ذكرًا بالصوت أو استورده من ملف')
await go('/sakina?tab=fasting'); await soon('وضع رمضان الكامل (التراويح، العشر الأواخر، ليلة القدر)')
await go('/sakina?tab=wird'); await soon('المصحف للقراءة داخل التطبيق + التدبّر'); await soon('تلاوات القرّاء والاستماع', 'sakina-wird-mushaf')
await go('/sakina?tab=more')
for (const t of ['أدلة فقهية مصوّرة (صفة الصلاة والوضوء…)', 'قيام الليل — تذكير ومتابعة', 'قسم خاص بالنساء', 'تحدّي العائلة بالكود']) await soon(t)
await soon('الصحة: النوم والخطوات والوزن', 'sakina-more-toast')
await openMore('صلة الرحم'); await soon('استيراد الأقارب من جهات الاتصال')
await openMore('إعدادات القسم'); await soon('تنبيهات والتطبيق مقفل (Push)')

// حقوقي
await go('/dues?new=1'); await soon('تعبئة المبلغ والتاريخ تلقائيًا من صورة الإيصال', 'dues-receipt')
await go('/dues'); await page.getByText('أسعار الصرف (تقديرية').click(); await page.waitForTimeout(400); await soon('أسعار الصرف المباشرة (تحديث تلقائي)', 'dues-rates')
await go('/dues?tab=ledger'); await page.getByRole('button', { name: /أحمد/ }).first().click(); await page.waitForTimeout(500)
await soon('رابط كشف يتحدّث تلقائيًا')
await go('/dues?tab=will'); await soon('فتح الوصية للوصي عند طلبه — مع تنبيهات لك ومهلة رفض', 'dues-will-executor'); await soon('رمز سري خاص بالوصي')

// مركباتي
await go('/vehicles'); await page.getByText('لاندكروزر (تجريبي)').click(); await page.waitForTimeout(600)
const carUrl = page.url().replace(BASE, '').split('?')[0]
await soon('دليل لمبات الطبلون وأكواد الأعطال', 'vehicles-car-soon'); await soon('قراءة العداد والفواتير من الصور بالذكاء الاصطناعي')
await page.getByTestId('odometer').click(); await page.waitForTimeout(400); await soon('قراءة رقم العداد من الصورة تلقائيًا', 'vehicles-odometer')
await go(carUrl + '?tab=service'); await page.getByRole('button', { name: 'تم ✓' }).first().click(); await page.waitForTimeout(400); await soon('تعبئة الصيانة من صورة فاتورة الورشة')
await go(carUrl + '?tab=energy'); await soon('تعبئة من صورة فاتورة المحطة', 'vehicles-fuel')
await go(carUrl + '?tab=papers'); await soon('قراءة التواريخ من صورة الاستمارة أو أبشر')
await go('/vehicles'); await page.getByText('السكوتر (تجريبي)').click(); await page.waitForTimeout(600); await soon('رموز أعطال السكوتر ومعانيها')

// الإعدادات
await go('/settings'); await soon('نسخة احتياطية مشفّرة بكلمة مرور'); await soon('تنبيهات تصلك والتطبيق مقفل (Push)'); await soon('الواجهة باللغة الإنجليزية', 'settings')

const real = errors.filter((e) => !/Download the React DevTools|Service Worker registration blocked by Playwright/.test(e))
ok(!real.length, `no console errors/warnings${real.length ? ': ' + real.join(' | ') : ''}`)
console.log(`${seen.length} coming-soon entries verified`)
await browser.close()
console.log(fails ? `${fails} FAILED` : 'ALL PASSED')
process.exit(fails ? 1 : 0)
