import { Link } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { Card, Stars, BlobImage, DemoBadge } from '../../components/ui.jsx'
import { catOf, linkSource } from './store.js'
import { formatKm } from '../../core/geo.js'

export default function PlaceCard({ place, km }) {
  const c = catOf(place.category)
  return (
    <Link to={`/places/${place.id}`} className="block">
      <Card className="flex items-center gap-3 p-3 active:scale-[.99] transition">
        <div className="size-16 shrink-0 rounded-xl overflow-hidden bg-sand-100 grid place-items-center text-2xl">
          <BlobImage id={place.photoId} className="size-full object-cover" fallback={<span>{c.emoji}</span>} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-extrabold truncate">{place.name} <DemoBadge show={place.demo} />{place.link && <span className="ms-1 text-xs" title={linkSource(place.link)?.label}>{linkSource(place.link)?.emoji}</span>}</p>
          <p className="text-xs text-ink/55 mt-0.5">{c.label}{km != null && <> · <span className="font-bold text-maroon-600">{formatKm(km)}</span></>}</p>
          {place.status === 'visited'
            ? <div className="mt-1"><Stars value={place.rating} size={14} /></div>
            : <span className="inline-block mt-1 text-[11px] font-bold text-ember-600 bg-ember-50 rounded-full px-2">أريد زيارته</span>}
        </div>
        {/* سهم «التالي» يشير لليسار في RTL */}
        <ChevronLeft size={18} className="text-ink/30" />
      </Card>
    </Link>
  )
}
