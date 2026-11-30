import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getPosition } from './geo.js'

/** يفتح نموذج الإضافة عندما يحتوي الرابط على ?new=1 (يستخدمه زر +) */
export function useNewParam() {
  const [params, setParams] = useSearchParams()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (params.get('new')) {
      setOpen(true)
      const p = new URLSearchParams(params); p.delete('new'); setParams(p, { replace: true })
    }
  }, [params, setParams])
  return [open, setOpen, params]
}

/** الموقع الحالي مع إعادة المحاولة */
export function usePosition(auto = true) {
  const [pos, setPos] = useState(null)
  const [loading, setLoading] = useState(false)
  const locate = useCallback(async () => {
    setLoading(true)
    const p = await getPosition()
    setPos(p); setLoading(false)
    return p
  }, [])
  useEffect(() => { if (auto) locate() }, [auto, locate])
  return { pos, loading, locate }
}
