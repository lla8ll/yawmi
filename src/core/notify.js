// إشعارات محلية عامة (تعمل والتطبيق مفتوح فقط — لا يوجد خادم Push).
// iOS: من 16.4+ وبعد إضافة التطبيق للشاشة الرئيسية فقط.
import { readJSON, writeJSON } from './storage.js'
import { todayISO } from './format.js'

export const canNotify = () => typeof window !== 'undefined' && 'Notification' in window
export const permission = () => (canNotify() ? Notification.permission : 'unsupported')
export const askPermission = async () => (canNotify() ? Notification.requestPermission() : 'unsupported')

/** يرسل إشعارًا مرة واحدة يوميًا لكل tag. يعيد true إذا أُرسل */
export async function notifyOnce(ns, tag, title, body) {
  if (permission() !== 'granted') return false
  const sent = readJSON(ns, 'notified', {})
  const key = `${todayISO()}:${tag}`
  if (sent[key]) return false
  try {
    const reg = await navigator.serviceWorker?.getRegistration?.()
    if (reg) await reg.showNotification(title, { body, tag, icon: '/icons/icon-192.png', lang: 'ar', dir: 'rtl' })
    else new Notification(title, { body, icon: '/icons/icon-192.png' })
  } catch { return false }
  const today = todayISO()
  const kept = Object.fromEntries(Object.entries(sent).filter(([k]) => k.startsWith(today)))
  kept[key] = true
  writeJSON(ns, 'notified', kept)
  return true
}
export const sentToday = (ns) => Object.keys(readJSON(ns, 'notified', {})).filter((k) => k.startsWith(todayISO())).length
