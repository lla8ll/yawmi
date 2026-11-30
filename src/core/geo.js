// أدوات الموقع والمسافة
export const DEFAULT_CENTER = { lat: 24.7136, lng: 46.6753, label: 'الرياض (افتراضي)' }

export function distanceKm(a, b) {
  if (!a || !b) return null
  const R = 6371
  const toRad = (d) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(s))
}

export function formatKm(km) {
  if (km == null) return ''
  if (km < 1) return `${Math.round(km * 1000)} م`
  if (km < 10) return `${km.toFixed(1)} كم`
  return `${Math.round(km)} كم`
}

/** يطلب الموقع الحالي؛ عند الرفض أو عدم الدعم يعيد الرياض مع علامة fallback */
export function getPosition({ timeout = 8000 } = {}) {
  return new Promise((resolve) => {
    if (!('geolocation' in navigator)) return resolve({ ...DEFAULT_CENTER, fallback: true, reason: 'المتصفح لا يدعم تحديد الموقع' })
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy, fallback: false }),
      (err) => resolve({ ...DEFAULT_CENTER, fallback: true, reason: err.code === 1 ? 'لم يُسمح بالوصول للموقع' : 'تعذّر تحديد الموقع' }),
      { enableHighAccuracy: true, timeout, maximumAge: 60000 },
    )
  })
}

export const mapsLink = (lat, lng) => `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`
export const directionsLink = (lat, lng) => `https://maps.apple.com/?daddr=${lat},${lng}`
