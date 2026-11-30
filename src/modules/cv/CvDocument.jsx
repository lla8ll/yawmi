import { Mail, Phone, MapPin, Globe } from 'lucide-react'
import { L, t } from './store.js'
import { normalize } from './match.js'

function Hi({ text, set }) {
  if (!set?.size || !text) return text || null
  return text.split(/(\s+|[,،.;:()])/).map((part, i) => (set.has(normalize(part)) ? <mark key={i} className="bg-ember-100 text-inherit rounded px-0.5">{part}</mark> : part))
}
const ym = (s, lang) => {
  if (!s) return ''
  const [y, m] = s.split('-')
  return m ? new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { month: 'short', year: 'numeric' }).format(new Date(+y, +m - 1, 1)) : y
}

/** قالب السيرة — نفس المكوّن للعرض والطباعة (PDF) */
export default function CvDocument({ cv, lang = 'ar', highlight }) {
  const l = L[lang]
  const H = ({ v }) => <Hi text={t(v, lang)} set={highlight} />
  const skills = t(cv.skills, lang).split(/[,،]/).map((s) => s.trim()).filter(Boolean)
  const Section = ({ title, children }) => (
    <section className="mt-5">
      <h3 className="text-[13px] font-extrabold tracking-wide text-maroon-700 border-b-2 border-maroon-100 pb-1 mb-2 uppercase">{title}</h3>
      {children}
    </section>
  )
  return (
    <article dir={lang === 'ar' ? 'rtl' : 'ltr'} lang={lang} className="cv-sheet bg-white rounded-2xl border border-sand-200 shadow-sm p-6 text-[13px] leading-relaxed text-ink" style={{ fontFamily: 'Tajawal, system-ui, sans-serif' }}>
      <header className="flex items-start justify-between gap-4 border-b border-sand-200 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink leading-tight">{t(cv.name, lang) || (lang === 'ar' ? 'اسمك' : 'Your name')}</h1>
          <p className="text-base font-bold text-ember-600 mt-0.5"><H v={cv.title} /></p>
        </div>
        <div className="text-[11px] text-ink/70 space-y-0.5 shrink-0" style={{ textAlign: lang === 'ar' ? 'left' : 'right' }}>
          {cv.email && <p className="flex items-center gap-1 justify-end" dir="ltr"><Mail size={11} />{cv.email}</p>}
          {cv.phone && <p className="flex items-center gap-1 justify-end" dir="ltr"><Phone size={11} />{cv.phone}</p>}
          {t(cv.city, lang) && <p className="flex items-center gap-1 justify-end"><MapPin size={11} />{t(cv.city, lang)}</p>}
          {cv.linkedin && <p className="flex items-center gap-1 justify-end" dir="ltr"><Globe size={11} />{cv.linkedin}</p>}
        </div>
      </header>
      {t(cv.about, lang) && <Section title={l.about}><p className="text-ink/85"><H v={cv.about} /></p></Section>}
      {cv.experience.length > 0 && (
        <Section title={l.experience}>
          <div className="space-y-3">
            {cv.experience.map((e) => (
              <div key={e.id}>
                <div className="flex justify-between gap-2 items-baseline">
                  <p className="font-extrabold"><H v={e.role} /> <span className="font-bold text-ink/60">· <H v={e.company} /></span></p>
                  <p className="text-[11px] text-ink/55 shrink-0">{ym(e.start, lang)} – {e.current ? l.present : ym(e.end, lang)}</p>
                </div>
                <ul className="list-disc ps-5 mt-1 text-ink/85 space-y-0.5">
                  {t(e.details, lang).split('\n').filter((x) => x.trim()).map((d, i) => <li key={i}><Hi text={d} set={highlight} /></li>)}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      )}
      {cv.education.length > 0 && (
        <Section title={l.education}>
          {cv.education.map((e) => (
            <div key={e.id} className="flex justify-between gap-2"><p><span className="font-extrabold"><H v={e.degree} /></span> · <H v={e.school} /></p><p className="text-[11px] text-ink/55">{e.year}</p></div>
          ))}
        </Section>
      )}
      {cv.certificates.length > 0 && (
        <Section title={l.certificates}>
          {cv.certificates.map((c) => (
            <div key={c.id} className="flex justify-between gap-2"><p><span className="font-bold"><H v={c.name} /></span>{t(c.issuer, lang) && <> · {t(c.issuer, lang)}</>}</p><p className="text-[11px] text-ink/55">{c.year}</p></div>
          ))}
        </Section>
      )}
      {skills.length > 0 && (
        <Section title={l.skills}>
          <div className="flex flex-wrap gap-1.5">{skills.map((s) => <span key={s} className="rounded-full bg-sand-100 border border-sand-200 px-2 py-0.5 text-[12px] font-bold"><Hi text={s} set={highlight} /></span>)}</div>
        </Section>
      )}
    </article>
  )
}
