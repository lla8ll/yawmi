// تنبيهات محلية: تعمل عند فتح التطبيق فقط (لا يوجد خادم Push).
// iOS: الإشعارات متاحة فقط من iOS 16.4+ وبعد تثبيت التطبيق على الشاشة الرئيسية.
import { readJSON, writeJSON } from '../../core/storage.js'
import { todayISO } from '../../core/format.js'
import { daysLeft, inAlertWindow, typeOf } from './store.js'
import { formatCount } from '../../core/plural.js'

export const notificationsSupported = () => typeof window !== 'undefined' && 'Notification' in window
export const notificationPermission = () => (notificationsSupported() ? Notification.permission : 'unsupported')

export async function enableNotifications() {
  if (!notificationsSupported()) return 'unsupported'
  return Notification.requestPermission()
}

export const docTitle = (d, member) => `${d.title || typeOf(d.type).label}${member ? ` — ${member.name}` : ''}`
export const leftLabel = (left) => (left == null ? 'بدون انتهاء' : left < 0 ? `منتهية منذ ${formatCount(-left, 'day', { oblique: true })}` : left === 0 ? 'تنتهي اليوم' : `باقي ${formatCount(left, 'day')}`)

/** يرسل إشعارًا واحدًا يوميًا لكل وثيقة داخل نافذة التنبيه */
export async function checkAndNotify(docs, members) {
  if (notificationPermission() !== 'granted') return 0
  const sent = readJSON('documents', 'notified', {})
  const today = todayISO()
  let n = 0
  for (const d of docs.filter(inAlertWindow)) {
    if (sent[d.id] === today) continue
    const body = leftLabel(daysLeft(d))
    const title = docTitle(d, members.find((m) => m.id === d.memberId))
    try {
      const reg = await navigator.serviceWorker?.getRegistration?.()
      if (reg) await reg.showNotification(title, { body, tag: `doc-${d.id}`, icon: '/icons/icon-192.png', lang: 'ar', dir: 'rtl' })
      else new Notification(title, { body, icon: '/icons/icon-192.png' })
      sent[d.id] = today; n++
    } catch { /* ignore */ }
  }
  writeJSON('documents', 'notified', sent)
  return n
}
