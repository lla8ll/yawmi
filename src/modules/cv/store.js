import { useStore, useCollection } from '../../core/storage.js'

export const NS = 'cv'
export const L = {
  ar: { about: 'نبذة عني', experience: 'الخبرات', education: 'التعليم', certificates: 'الشهادات والدورات', skills: 'المهارات', present: 'حتى الآن', contact: 'التواصل' },
  en: { about: 'Profile', experience: 'Experience', education: 'Education', certificates: 'Certificates & Courses', skills: 'Skills', present: 'Present', contact: 'Contact' },
}
export const STATUSES = [
  { id: 'saved', label: 'محفوظة', cls: 'bg-sand-100 text-ink/70' },
  { id: 'applied', label: 'تم التقديم', cls: 'bg-indigo-50 text-indigo-700' },
  { id: 'interview', label: 'مقابلة', cls: 'bg-ember-50 text-ember-600' },
  { id: 'offer', label: 'عرض وظيفي', cls: 'bg-emerald-50 text-emerald-700' },
  { id: 'rejected', label: 'لم يُقبل', cls: 'bg-red-50 text-red-700' },
]
export const bl = () => ({ ar: '', en: '' })
export const emptyCv = () => ({ name: bl(), title: bl(), city: bl(), email: '', phone: '', linkedin: '', about: bl(), skills: bl(), experience: [], education: [], certificates: [] })
export const useCv = () => useStore(NS, 'profile', emptyCv())
export const useApplications = () => useCollection(NS, 'applications', [])

/** النص باللغة المطلوبة مع الرجوع للغة الأخرى إن كان فارغًا */
export const t = (v, lang) => (v && typeof v === 'object' ? v[lang] || v[lang === 'ar' ? 'en' : 'ar'] || '' : v || '')

export function progress(cv) {
  const checks = [t(cv.name, 'ar'), t(cv.title, 'ar'), cv.email || cv.phone, t(cv.about, 'ar'), cv.experience.length, cv.education.length, cv.certificates.length, t(cv.skills, 'ar')]
  return Math.round((checks.filter(Boolean).length / checks.length) * 100)
}

export function seedCv(api) {
  const id = api.uid
  api.set('profile', {
    demo: true,
    name: { ar: 'هيل (سيرة تجريبية)', en: 'Hail (demo CV)' },
    title: { ar: 'مدير منتجات رقمية', en: 'Digital Product Manager' },
    city: { ar: 'الرياض، السعودية', en: 'Riyadh, Saudi Arabia' },
    email: 'name@example.com', phone: '+966 5X XXX XXXX', linkedin: 'linkedin.com/in/username',
    about: { ar: 'مدير منتجات بخبرة ٧ سنوات في تطبيقات الجوال والتجارة الإلكترونية. أقود فرقًا متعددة التخصصات لإطلاق منتجات يحبها المستخدمون، وأعتمد على البيانات وتجربة المستخدم في اتخاذ القرار.', en: 'Product manager with 7 years in mobile apps and e-commerce. I lead cross-functional teams to ship products users love, driven by data and user experience.' },
    skills: { ar: 'إدارة المنتجات، تحليل البيانات، تجربة المستخدم، Agile، Scrum، SQL، Figma، القيادة', en: 'Product management, Data analysis, UX, Agile, Scrum, SQL, Figma, Leadership' },
    experience: [
      { id: id(), role: { ar: 'مدير منتج أول', en: 'Senior Product Manager' }, company: { ar: 'شركة تقنية مالية', en: 'Fintech company' }, start: '2022-01', end: '', current: true,
        details: { ar: 'قيادة تطبيق المدفوعات لأكثر من مليون مستخدم\nرفع معدل الاحتفاظ ١٨٪ عبر تحسين تجربة المستخدم\nإدارة فريق Agile من ٩ مهندسين ومصممين', en: 'Led the payments app for 1M+ users\nIncreased retention by 18% through UX improvements\nManaged an Agile team of 9 engineers and designers' } },
      { id: id(), role: { ar: 'محلل أعمال', en: 'Business Analyst' }, company: { ar: 'متجر إلكتروني', en: 'E-commerce retailer' }, start: '2018-06', end: '2021-12', current: false,
        details: { ar: 'تحليل بيانات المبيعات باستخدام SQL\nإعداد لوحات مؤشرات الأداء للإدارة', en: 'Analyzed sales data with SQL\nBuilt KPI dashboards for management' } },
    ],
    education: [{ id: id(), degree: { ar: 'بكالوريوس نظم المعلومات', en: 'B.Sc. Information Systems' }, school: { ar: 'جامعة الملك سعود', en: 'King Saud University' }, year: '2018' }],
    certificates: [
      { id: id(), name: { ar: 'شهادة مدير منتج معتمد', en: 'Certified Product Manager' }, issuer: { ar: 'AIPMM', en: 'AIPMM' }, year: '2021' },
      { id: id(), name: { ar: 'Scrum Master معتمد', en: 'Professional Scrum Master I' }, issuer: { ar: 'Scrum.org', en: 'Scrum.org' }, year: '2020' },
    ],
  })
  api.set('applications', [
    { id: id(), demo: true, company: 'شركة اتصالات', role: 'مدير منتج', status: 'interview', date: new Date().toISOString().slice(0, 10), link: '', notes: 'مقابلة ثانية الأحد', jobAd: '', createdAt: new Date().toISOString() },
    { id: id(), demo: true, company: 'بنك رقمي', role: 'Product Owner', status: 'applied', date: new Date().toISOString().slice(0, 10), link: '', notes: '', jobAd: '', createdAt: new Date().toISOString() },
  ])
}
