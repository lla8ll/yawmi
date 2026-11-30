/**
 * عقد الوحدة (Module contract)
 * كل قسم في التطبيق وحدة مستقلة داخل src/modules/<id>/index.jsx وتصدّر defineModule({...})
 *
 * الحقول:
 *  id            معرّف فريد (حروف إنجليزية صغيرة) — يُستخدم في الرابط ومساحة التخزين
 *  title         الاسم بالعربي
 *  icon          مكوّن أيقونة (lucide-react)
 *  color         لون القسم (hex)
 *  description   وصف قصير يظهر في الإعدادات والرئيسية
 *  storage       مساحة التخزين (namespace) — افتراضيًا = id
 *  navPlacement  'bottom' (شريط سفلي) | 'home' (بطاقة في الرئيسية) | 'hidden'
 *  navItems      [{ path, label, icon, order }] عناصر الشريط السفلي (اختياري؛ لـ 'bottom')
 *  routes        [{ path, component }] المسارات (path بدون / في البداية، مثل 'kitchen/*')
 *  homeWidget    مكوّن يظهر في لوحة الرئيسية (اختياري)
 *  quickAdd      [{ label, icon, to }] اختصارات زر + (اختياري)
 *  seed          (api) => void يملأ بيانات تجريبية عند أول تشغيل (اختياري)
 *  defaultEnabled  true/false (افتراضي true)
 *  core          true = لا يمكن تعطيله (الرئيسية والإعدادات)
 *  order         ترتيب الظهور
 */
export function defineModule(m) {
  if (!m?.id || !/^[a-z_][a-z0-9_-]*$/.test(m.id)) throw new Error(`Module id غير صالح: ${m?.id}`)
  return {
    storage: m.id,
    navPlacement: 'home',
    routes: [],
    quickAdd: [],
    navItems: [],
    defaultEnabled: true,
    core: false,
    order: 100,
    color: '#7a1f2b',
    ...m,
  }
}
