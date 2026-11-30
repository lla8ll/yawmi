import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Dices, Navigation, RefreshCw } from 'lucide-react'
import { Sheet, Button, Chip, Stars, BlobImage, Empty } from '../../components/ui.jsx'
import { usePlaces, pickPlace, catOf } from './store.js'
import { getPosition, formatKm, directionsLink } from '../../core/geo.js'
import { TIME_LABELS, timeOfDay } from '../../core/format.js'

const RANGES = [{ v: 5, l: '٥ كم' }, { v: 15, l: '١٥ كم' }, { v: 60, l: '٦٠ كم' }, { v: Infinity, l: 'أي مسافة' }]

export default function PickForMe({ open, onClose }) {
  const { items } = usePlaces()
  const [here, setHere] = useState(null)
  const [maxKm, setMaxKm] = useState(15)
  const [status, setStatus] = useState('any')
  const [result, setResult] = useState(null)
  const [seen, setSeen] = useState([])
  const [busy, setBusy] = useState(false)

  const run = async (reroll = false) => {
    setBusy(true)
    const h = here || (await getPosition())
    setHere(h)
    const exclude = reroll && result ? [...seen, result.place.id] : []
    let r = pickPlace(items, h, { maxKm, status, exclude })
    if (!r && reroll) { r = pickPlace(items, h, { maxKm, status }); setSeen([]) } else setSeen(exclude)
    setResult(r || 'none')
    setBusy(false)
  }
  const tod = TIME_LABELS[timeOfDay()]

  return (
    <Sheet open={open} onClose={() => { onClose(); setResult(null); setSeen([]) }} title="عندي وقت الحين؟ اقترح مكان">
      <p className="text-sm text-ink/60 mb-3">نختار لك من أماكنك المحفوظة حسب الوقت الحالي (<b>{tod}</b>) وقربك منها.</p>
      <div className="mb-2 text-xs font-bold text-ink/60">المسافة</div>
      <div className="flex gap-2 mb-3 flex-wrap">{RANGES.map((r) => <Chip key={r.l} active={maxKm === r.v} onClick={() => setMaxKm(r.v)}>{r.l}</Chip>)}</div>
      <div className="mb-2 text-xs font-bold text-ink/60">من</div>
      <div className="flex gap-2 mb-4 flex-wrap">
        <Chip active={status === 'any'} onClick={() => setStatus('any')}>الكل</Chip>
        <Chip active={status === 'wish'} onClick={() => setStatus('wish')}>أريد زيارته</Chip>
        <Chip active={status === 'visited'} onClick={() => setStatus('visited')}>زرته وأحبه</Chip>
      </div>
      {!result && <Button className="w-full" size="lg" variant="ember" onClick={() => run()} disabled={busy}><Dices size={20} />{busy ? 'نفكّر…' : 'اختر لي!'}</Button>}
      {result === 'none' && <Empty icon={Dices} title="ما لقينا مكان مناسب" text="جرّب توسيع المسافة أو أضف أماكن أكثر." action={<Button variant="soft" onClick={() => setResult(null)}>تعديل الخيارات</Button>} />}
      {result && result !== 'none' && (
        <div className="rounded-2xl overflow-hidden border border-sand-200 bg-white fade-in">
          <div className="h-36 bg-gradient-to-br from-ember-200 to-maroon-200 grid place-items-center text-5xl">
            <BlobImage id={result.place.photoId} className="size-full object-cover" fallback={<span>{catOf(result.place.category).emoji}</span>} />
          </div>
          <div className="p-4">
            <p className="text-xl font-extrabold">{result.place.name}</p>
            <p className="text-sm text-ink/60">{catOf(result.place.category).label}{result.km != null && ` · ${formatKm(result.km)}`}{here?.fallback && ' (من وسط الرياض)'}</p>
            {result.place.rating > 0 && <div className="mt-1"><Stars value={result.place.rating} size={16} /></div>}
            <div className="flex flex-wrap gap-1.5 mt-2">{result.reasons.map((r) => <span key={r} className="text-[11px] font-bold rounded-full bg-maroon-50 text-maroon-700 px-2 py-0.5">{r}</span>)}</div>
            {here?.fallback && <p className="text-xs text-ember-600 mt-2">{here.reason}، فحسبنا المسافة من وسط الرياض.</p>}
            <div className="grid grid-cols-2 gap-2 mt-4">
              <a href={directionsLink(result.place.lat, result.place.lng)} target="_blank" rel="noreferrer"><Button className="w-full"><Navigation size={17} />خذني له</Button></a>
              <Button variant="soft" onClick={() => run(true)} disabled={busy}><RefreshCw size={17} />غيره</Button>
            </div>
            <Link to={`/places/${result.place.id}`} onClick={onClose} className="block text-center text-sm font-bold text-maroon-600 mt-3">تفاصيل المكان</Link>
          </div>
        </div>
      )}
    </Sheet>
  )
}
