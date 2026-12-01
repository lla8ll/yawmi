<div dir="rtl" align="center">

<img src="public/icons/icon-192.png" width="96" alt="أيقونة يومي">

# يومي — نظّم حياتك

**منظّم حياة شخصي عربي (RTL) يعمل كتطبيق ويب PWA على الجوال، يجمع أفكار عدة تطبيقات في تطبيق واحد — وبياناتك تبقى على جهازك.**

🌐 **جرّبه الآن:** [yawmi-iota.vercel.app](https://yawmi-iota.vercel.app)

</div>

<div dir="rtl">

## نبذة

«يومي» تطبيق ويب تقدّمي (PWA) قابل للتثبيت على الشاشة الرئيسية، يعمل بدون إنترنت، ومصمَّم للجوال (مُحسَّن لمقاس iPhone XS Max). لا يحتاج حسابًا ولا خادمًا: كل شيء محفوظ محليًا في المتصفح. التطبيق مبني على **نظام وحدات (أقسام)**، فكل قسم مستقل ويمكن تفعيله أو تعطيله، وتقدر تضيف أقسامك الخاصة بسهولة.

## الأقسام والمزايا

### 🏠 الرئيسية
- ترحيب مع تاريخ اليوم بالهجري والميلادي.
- «أقسامي»: بطاقة لكل قسم مفعّل.
- «ملخّص يومك»: ملخصات سريعة من الأقسام.
- زر **+** للإضافة السريعة (ملاحظة صوتية، مهمة، موعد، رحلة، وثيقة، مكان…).

### 📍 أماكني · ❤️ أريد زيارته · 🧭 حولي
- خريطة OpenStreetMap لأماكنك المحفوظة.
- حفظ مكان من رابط تيك توك أو إنستقرام أو خرائط Google (استخراج الإحداثيات والاسم من الرابط).
- قوائم جاهزة (مطاعم، كافيهات، حدائق وترفيه، لوكيشنات تصوير) مع قوائم خاصة تضيفها بنفسك.
- حالة «زرته» أو «أريد زيارته»، تقييم بالنجوم، وصورة للمكان.
- «عندي وقت الحين؟ اقترح مكان»: اقتراح حسب الوقت والمسافة.
- «حولي»: الأماكن مرتبة حسب قربها من موقعك.

### 🎙️ أجندتي
- تسجيل ملاحظات صوتية (MediaRecorder) مع تفريغ نصي اختياري (Web Speech API).
- «اسمعني»: قراءة الملاحظة بصوت عالٍ.
- ملاحظات نصية، ومهام بأولوية وتاريخ استحقاق.

### 🍳 المطبخ
- قائمة مشتريات مرتبة تلقائيًا حسب أقسام السوبرماركت.
- المخزن مع تواريخ الانتهاء.
- وصفات بالصور، وإضافة مكوناتها إلى المشتريات.
- خطة وجبات الأسبوع.

### 📅 المواعيد
- مواعيد بتصنيفات (صحة، عمل، سيارة…)، مقسّمة إلى قادمة وسابقة.
- إضافة الموعد لتقويم الجهاز بملف `.ics` مع تذكير.

### ✈️ السفر
- رحلات بتواريخ ومسافرين.
- شنطة لكل مسافر تُجهَّز حسب نوع الطقس الذي تختاره للرحلة.
- قائمة الأوراق المطلوبة، وبرنامج يومًا بيوم.
- مصاريف بعدة عملات (SAR، USD، EUR، AED، TRY، GBP، EGP) مع مجموع لكل عملة.

### 🗂️ وثائقي
- وثائق واشتراكات لكل فرد في العائلة مع عدّاد للأيام المتبقية على الانتهاء.
- إدخال التاريخ بالهجري (أم القرى) أو الميلادي.
- أنواع الإقامة: عادية (بالأشهر الهجرية) / مميزة محددة المدة / مميزة دائمة.
- تجديد سريع، وتكلفة الاشتراكات الشهرية.
- تنبيهات داخل التطبيق وإشعارات المتصفح (Notification API)، وتصدير `.ics` مع تنبيه (VALARM).

### 📄 سيرتي
- معالج من ٥ خطوات لبناء السيرة الذاتية بالعربي والإنجليزي.
- سيرة مفصّلة لكل وظيفة: مطابقة كلمات الإعلان محليًا، وترتيب الأقسام، وإبراز المهارات المطلوبة.
- متابعة التقديمات على الوظائف بحالاتها.
- حفظ PDF عبر الطباعة (A4 مع اتجاه RTL سليم) — أمثلة: [عربي](previews/cv-sample-ar.pdf) · [English](previews/cv-sample-en.pdf).
- إعادة صياغة النبذة بالذكاء الاصطناعي (اختيارية، تحتاج مفتاح API — انظر «حدود معروفة»).

### ⚙️ الإعدادات
- تفعيل أو تعطيل الأقسام.
- مسح البيانات التجريبية أو إعادتها.
- نسخ احتياطي واستعادة بملف JSON (يشمل الصور والتسجيلات الصوتية).
- تعليمات التثبيت على الآيفون.

## لقطات الشاشة

</div>

<table>
  <tr>
    <td align="center"><img src="previews/iphone-xsmax-home.png" width="220" alt="الرئيسية"><br><sub>الرئيسية</sub></td>
    <td align="center"><img src="previews/iphone-xsmax-places-map.png" width="220" alt="أماكني"><br><sub>أماكني</sub></td>
    <td align="center"><img src="previews/iphone-xsmax-wishlist.png" width="220" alt="أريد زيارته"><br><sub>أريد زيارته</sub></td>
    <td align="center"><img src="previews/iphone-xsmax-nearby.png" width="220" alt="حولي"><br><sub>حولي</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="previews/iphone-xsmax-place-from-link.png" width="220" alt="حفظ مكان من رابط"><br><sub>حفظ مكان من رابط</sub></td>
    <td align="center"><img src="previews/iphone-xsmax-pick-for-me.png" width="220" alt="اقترح مكان"><br><sub>اقترح مكان</sub></td>
    <td align="center"><img src="previews/iphone-xsmax-quickadd.png" width="220" alt="الإضافة السريعة"><br><sub>الإضافة السريعة</sub></td>
    <td align="center"><img src="previews/iphone-xsmax-agenda.png" width="220" alt="أجندتي"><br><sub>أجندتي</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="previews/iphone-xsmax-kitchen.png" width="220" alt="المطبخ"><br><sub>المطبخ</sub></td>
    <td align="center"><img src="previews/iphone-xsmax-appointments.png" width="220" alt="المواعيد"><br><sub>المواعيد</sub></td>
    <td align="center"><img src="previews/iphone-xsmax-travel.png" width="220" alt="السفر"><br><sub>السفر</sub></td>
    <td align="center"><img src="previews/iphone-xsmax-trip.png" width="220" alt="تفاصيل رحلة"><br><sub>تفاصيل رحلة</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="previews/iphone-xsmax-documents.png" width="220" alt="وثائقي"><br><sub>وثائقي</sub></td>
    <td align="center"><img src="previews/iphone-xsmax-documents-add-hijri.png" width="220" alt="إضافة وثيقة بالهجري"><br><sub>إضافة وثيقة بالهجري</sub></td>
    <td align="center"><img src="previews/iphone-xsmax-documents-renew.png" width="220" alt="تجديد وثيقة"><br><sub>تجديد وثيقة</sub></td>
    <td align="center"><img src="previews/iphone-xsmax-cv-hub.png" width="220" alt="سيرتي"><br><sub>سيرتي</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="previews/iphone-xsmax-cv-wizard.png" width="220" alt="معالج السيرة"><br><sub>معالج السيرة</sub></td>
    <td align="center"><img src="previews/iphone-xsmax-cv-tailor.png" width="220" alt="سيرة لوظيفة"><br><sub>سيرة لوظيفة</sub></td>
    <td align="center"><img src="previews/iphone-xsmax-cv-tailored-preview.png" width="220" alt="معاينة السيرة المفصّلة"><br><sub>معاينة السيرة المفصّلة</sub></td>
    <td align="center"><img src="previews/iphone-xsmax-cv-preview-en.png" width="220" alt="السيرة بالإنجليزي"><br><sub>السيرة بالإنجليزي</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="previews/iphone-xsmax-cv-applications.png" width="220" alt="التقديمات"><br><sub>التقديمات</sub></td>
    <td align="center"><img src="previews/iphone-xsmax-settings.png" width="220" alt="الإعدادات"><br><sub>الإعدادات</sub></td>
    <td></td>
    <td></td>
  </tr>
</table>

<div dir="rtl">

## التقنية

| المجال | الأداة |
|---|---|
| الواجهة | React 19 + React Router 7 |
| البناء | Vite 8 (`@vitejs/plugin-react`) |
| التنسيق | Tailwind CSS 4 (`@tailwindcss/vite`) |
| PWA | `vite-plugin-pwa` (Workbox، تحديث تلقائي، تخزين مؤقت لبلاطات الخريطة) |
| الخرائط | Leaflet + react-leaflet (OpenStreetMap) |
| التخزين | `localStorage` + IndexedDB عبر `idb-keyval` |
| الأيقونات والخط | `lucide-react` + خط Tajawal (`@fontsource/tajawal`، مضمّن محليًا) |
| أدوات التطوير | Playwright (لقطات الشاشة) + sharp (توليد الأيقونات) |

## التشغيل محليًا

يحتاج Node.js و npm.

</div>

```bash
git clone https://github.com/lla8ll/yawmi.git
cd yawmi
npm install
npm run dev       # خادم التطوير
npm run build     # بناء نسخة الإنتاج في dist/
npm run preview   # معاينة نسخة الإنتاج محليًا
```

<div dir="rtl">

سكربتات إضافية:

</div>

```bash
npm run icons     # توليد أيقونات التطبيق (scripts/make-icons.mjs)
npm run shots     # لقطات شاشة بمقاس iPhone XS Max في previews/ (scripts/screenshots.mjs)
                  # يحتاج أولًا: npm run build && npx vite preview --port 4173
```

<div dir="rtl">

## النشر

التطبيق منشور على **Vercel** كملفات ثابتة. ملف [`vercel.json`](vercel.json) يحدد:
- الإطار `vite`، وأمر البناء `npm run build`، ومجلد الناتج `dist`.
- إعادة توجيه كل المسارات إلى `index.html` (تطبيق صفحة واحدة SPA).
- منع تخزين `sw.js` مؤقتًا حتى تصل التحديثات فورًا.

للنشر: اربط المستودع بمشروع على Vercel (يُكتشف الإعداد تلقائيًا من `vercel.json`)، أو من سطر الأوامر:

</div>

```bash
npx vercel          # نسخة معاينة
npx vercel --prod   # نسخة الإنتاج
```

<div dir="rtl">

## إضافة قسم جديد

كل قسم وحدة مستقلة داخل `src/modules/<id>/`، وكل الأقسام مسجّلة في ملف واحد: [`src/modules/registry.js`](src/modules/registry.js). باختصار:

1. انسخ القالب الفارغ [`src/modules/_example`](src/modules/_example) إلى مجلد جديد.
2. عدّل تعريف القسم في `index.jsx` عبر `defineModule` (المعرّف، الاسم، الأيقونة، المسارات، مكانه في التنقل، اختصارات زر +).
3. سجّله في `registry.js`.
4. شغّل `npm run dev` — يظهر القسم في «أقسامي» وفي الإعدادات.

📘 الدليل الكامل بالأدوات الجاهزة (التخزين، الصور، الموقع، التقويم، التاريخ الهجري) في **[README.ar.md](README.ar.md)**.

## الخصوصية

بياناتك **تبقى على جهازك**: لا يوجد حساب ولا خادم ولا مزامنة سحابية.
- النصوص والقوائم تُحفظ في `localStorage` تحت مفاتيح `yawmi:<القسم>:<المفتاح>`.
- الصور والتسجيلات الصوتية تُحفظ في IndexedDB (قاعدة `yawmi-files`).
- النسخ الاحتياطي ملف JSON تنزّله وتحتفظ به بنفسك، ومسح كل البيانات متاح من الإعدادات.
- الطلبات الخارجية الوحيدة: بلاطات خريطة OpenStreetMap، وخدمة الذكاء الاصطناعي فقط إذا فعّلتها بمفتاحك.

## حدود معروفة

- **إعادة صياغة السيرة بالذكاء الاصطناعي** تحتاج مفتاح API في [`src/modules/cv/ai.js`](src/modules/cv/ai.js) (أي خدمة متوافقة مع OpenAI). أي مفتاح يوضع هناك يظهر في كود الموقع، لذا يُفضّل وضعه خلف دالة خادم.
- **الإشعارات تعمل فقط والتطبيق مفتوح** (لا يوجد خادم Push). البديل المضمون: تصدير التذكير للتقويم بملف `.ics`.
- **روابط Google المختصرة** (`maps.app.goo.gl`) لا يمكن قراءتها من المتصفح — افتح الرابط وانسخ الرابط الكامل، أو حدّد المكان على الخريطة.
- **لم يُجرَّب بعد على آيفون حقيقي**؛ الاختبار تم بمحاكاة مقاس iPhone XS Max.

</div>
