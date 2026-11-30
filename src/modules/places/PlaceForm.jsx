import { useEffect, useState } from 'react'
import { LocateFixed, Link2, ClipboardPaste, Plus } from 'lucide-react'
import { Sheet, Field, Input, Textarea, Select, Button, Stars, PhotoPicker, Chip } from '../../components/ui.jsx'
import { CATEGORIES, parseMapLink, linkSource, isShortMapsLink, useLists } from './store.js'
import { TIME_LABELS } from '../../core/format.js'
import { getPosition } from '../../core/geo.js'
import { saveBlob, deleteBlob, compressImage, uid } from '../../core/storage.js'
import PlaceMap from './PlaceMap.jsx'

const empty = { name: '', category: 'cafe', status: 'visited', lat: null, lng: null, rating: 0, photoId: null, note: '', link: '', times: [], listIds: [] }

const nameFromLink = (url) => { const m = url.match(/\/maps\/place\/([^/@]+)/); return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : '' }

export default function PlaceForm({ open, onClose, onSave, initial, defaultStatus = 'visited' }) {
  const [f, setF] = useState(empty)
  const [msg, setMsg] = useState('')
  const { lists, addList } = useLists()
  const [newList, setNewList] = useState('')
  useEffect(() => { if (open) { setF(initial ? { ...empty, ...initial } : { ...empty, status: defaultStatus }); setMsg('') } }, [open, initial, defaultStatus])
  const set = (patch) => setF((x) => ({ ...x, ...patch }))

  const useMyLocation = async () => {
    setMsg('جارٍ تحديد موقعك…')
    const p = await getPosition()
    set({ lat: +p.lat.toFixed(6), lng: +p.lng.toFixed(6) })
    setMsg(p.fallback ? `${p.reason} — وُضع الدبوس على الرياض، حرّكه بالضغط على الخريطة.` : 'تم تحديد موقعك الحالي ✓')
  }
  const onLink = (raw) => {
    const v = raw.trim()
    const url = (v.match(/https?:\/\/\S+/) || [v])[0]
    set({ link: url })
    const c = parseMapLink(url)
    const n = nameFromLink(url)
    if (n) setF((x) => (x.name ? x : { ...x, name: n }))
    if (c) { set({ lat: c.lat, lng: c.lng }); setMsg('استخرجنا الموقع من الرابط ✓') }
    else if (isShortMapsLink(url)) setMsg('روابط Google المختصرة (maps.app.goo.gl) لا يمكن قراءتها من المتصفح — افتح الرابط وانسخ الرابط الكامل، أو حدّد المكان على الخريطة.')
    else if (url && linkSource(url)?.id !== 'gmaps') setMsg(`حفظنا رابط ${linkSource(url).label} — حدّد موقع المكان على الخريطة.`)
  }
  const paste = async () => {
    try { const txt = await navigator.clipboard.readText(); if (txt) onLink(txt) } catch { setMsg('لم نتمكن من قراءة الحافظة — الصق الرابط يدويًا في الحقل.') }
  }
  const toggleList = (id) => set({ listIds: f.listIds.includes(id) ? f.listIds.filter((x) => x !== id) : [...f.listIds, id] })
  const onPhoto = async (file) => {
    const blob = await compressImage(file)
    const id = `photo-${uid()}`
    await saveBlob(id, blob)
    if (f.photoId && f.photoId !== initial?.photoId) deleteBlob(f.photoId)
    set({ photoId: id })
  }
  const toggleTime = (t) => set({ times: f.times.includes(t) ? f.times.filter((x) => x !== t) : [...f.times, t] })
  const valid = f.name.trim() && f.lat != null
  const submit = (e) => { e.preventDefault(); if (!valid) return; onSave({ ...f, name: f.name.trim(), demo: false }); onClose() }

  return (
    <Sheet open={open} onClose={onClose} title={initial ? 'تعديل المكان' : 'مكان جديد'}
      footer={<Button className="w-full" form="place-form" type="submit" disabled={!valid}>{initial ? 'حفظ التعديلات' : 'حفظ المكان'}</Button>}>
      <form id="place-form" onSubmit={submit}>
        <div className="flex gap-2 mb-3">
          <Chip type="button" active={f.status === 'visited'} onClick={() => set({ status: 'visited' })}>زرته ✓</Chip>
          <Chip type="button" active={f.status === 'wish'} onClick={() => set({ status: 'wish' })}>أريد زيارته ★</Chip>
        </div>
        <Field label="رابط المكان (تيك توك، إنستقرام، خرائط Google…)" hint="من روابط خرائط Google الكاملة نستخرج الموقع والاسم تلقائيًا.">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Link2 size={16} className="absolute top-3.5 start-3 text-ink/40" />
              <Input className="ps-9" dir="ltr" inputMode="url" value={f.link} onChange={(e) => onLink(e.target.value)} placeholder="https://" />
            </div>
            <Button type="button" variant="soft" className="shrink-0" onClick={paste}><ClipboardPaste size={17} />لصق</Button>
          </div>
          {f.link && linkSource(f.link) && <span className="inline-block mt-1 text-[11px] font-bold rounded-full bg-sand-100 px-2 py-0.5">{linkSource(f.link).emoji} {linkSource(f.link).label}</span>}
        </Field>
        <Field label="اسم المكان"><Input value={f.name} onChange={(e) => set({ name: e.target.value })} placeholder="مثال: مقهى على الكورنيش" required /></Field>
        <Field label="التصنيف">
          <Select value={f.category} onChange={(e) => set({ category: e.target.value })}>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
          </Select>
        </Field>
        <Field label="الموقع" hint="اضغط على الخريطة لوضع الدبوس، أو استخدم موقعك، أو الصق رابط خرائط فيه إحداثيات.">
          <PlaceMap className="h-44" onPick={(c) => { set(c); setMsg('') }} picked={f.lat != null ? { lat: f.lat, lng: f.lng } : null} />
          <div className="flex gap-2 mt-2">
            <Button type="button" variant="soft" size="sm" onClick={useMyLocation}><LocateFixed size={16} />موقعي الحالي</Button>
            {f.lat != null && <span className="text-xs text-ink/50 self-center" dir="ltr">{f.lat.toFixed(4)}, {f.lng.toFixed(4)}</span>}
          </div>
          {msg && <p className="text-xs text-maroon-600 mt-1">{msg}</p>}
        </Field>

        <Field label="القوائم">
          <div className="flex flex-wrap gap-2">
            {lists.map((l) => <Chip type="button" key={l.id} active={f.listIds.includes(l.id)} onClick={() => toggleList(l.id)}>{l.emoji} {l.name}</Chip>)}
          </div>
          <div className="flex gap-2 mt-2">
            <Input value={newList} onChange={(e) => setNewList(e.target.value)} placeholder="قائمة جديدة… (مثال: فطور الويكند)" aria-label="اسم قائمة جديدة" />
            <Button type="button" variant="outline" className="shrink-0" disabled={!newList.trim()} onClick={() => { const l = addList(newList.trim()); set({ listIds: [...f.listIds, l.id] }); setNewList('') }}><Plus size={16} />إنشاء</Button>
          </div>
        </Field>
        {f.status === 'visited' && (
          <Field label="تقييمك"><Stars value={f.rating} onChange={(rating) => set({ rating })} size={28} /></Field>
        )}
        <Field label="صورة"><PhotoPicker photoId={f.photoId} onPick={onPhoto} onClear={() => set({ photoId: null })} /></Field>
        <Field label="أنسب وقت للزيارة" hint="يُستخدم في «اختر لي مكان الآن». اتركه فارغًا ليُقدَّر حسب التصنيف.">
          <div className="flex flex-wrap gap-2">
            {Object.entries(TIME_LABELS).map(([k, v]) => <Chip type="button" key={k} active={f.times.includes(k)} onClick={() => toggleTime(k)}>{v}</Chip>)}
          </div>
        </Field>
        <Field label="ملاحظات / مراجعة"><Textarea value={f.note} onChange={(e) => set({ note: e.target.value })} placeholder="وش عجبك؟ وش تطلب؟" /></Field>
      </form>
    </Sheet>
  )
}
