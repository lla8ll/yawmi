import { useCollection } from '../../core/storage.js'
import { todayISO, addDaysISO, daysBetween } from '../../core/format.js'

export const NS = 'vehicles'
export const ACCENT = '#0369a1'

export const TYPES = [
  { id: 'car', label: 'سيارتي', short: 'سيارة', emoji: '🚗', energy: 'fuel' },
  { id: 'moto', label: 'دراجتي النارية', short: 'دباب', emoji: '🏍️', energy: 'fuel' },
  { id: 'scooter', label: 'دراجتي الكهربائية', short: 'سكوتر', emoji: '🛴', energy: 'electric' },
]
export const typeOf = (id) => TYPES.find((t) => t.id === id) || TYPES[0]

// فترات إرشادية عامة — تختلف حسب الشركة المصنّعة والاستخدام؛ عدّلها من كتيّب مركبتك.
export const TASKS = {
  car: [
    { id: 'oil', label: 'تغيير الزيت', emoji: '🛢️', km: 5000, days: 180, primary: true },
    { id: 'oil_filter', label: 'فلتر الزيت', emoji: '🧴', km: 5000, days: 180 },
    { id: 'air_filter', label: 'فلتر الهواء', emoji: '🌬️', km: 15000, days: 365 },
    { id: 'ac_filter', label: 'فلتر المكيّف', emoji: '❄️', km: 15000, days: 365 },
    { id: 'fuel_filter', label: 'فلتر البنزين', emoji: '⛽', km: 40000, days: 730 },
    { id: 'coolant', label: 'ماء الردياتير (سائل التبريد)', emoji: '🌡️', km: 40000, days: 730 },
    { id: 'brakes', label: 'فحمات الفرامل', emoji: '🛑', km: 30000, days: 730 },
    { id: 'brake_fluid', label: 'زيت الفرامل', emoji: '💧', km: 40000, days: 730 },
    { id: 'rotation', label: 'تدوير الكفرات والترصيص', emoji: '🔄', km: 10000, days: 180 },
    { id: 'alignment', label: 'ميزان الأذرعة', emoji: '📐', km: 10000, days: 365 },
    { id: 'tires', label: 'تبديل الكفرات', emoji: '🛞', km: 50000, days: 1460 },
    { id: 'battery', label: 'البطارية', emoji: '🔋', km: null, days: 900 },
    { id: 'ac', label: 'صيانة المكيّف (فريون)', emoji: '🧊', km: null, days: 365 },
    { id: 'spark', label: 'البواجي', emoji: '⚡', km: 40000, days: 1095 },
    { id: 'gear_oil', label: 'زيت القير', emoji: '⚙️', km: 60000, days: 1460 },
  ],
  moto: [
    { id: 'chain_lube', label: 'تزييت الجنزير', emoji: '⛓️', km: 500, days: 30, primary: false },
    { id: 'chain_adjust', label: 'شدّ/ضبط الجنزير', emoji: '🔧', km: 1000, days: 60 },
    { id: 'oil', label: 'تغيير الزيت', emoji: '🛢️', km: 3000, days: 180, primary: true },
    { id: 'oil_filter', label: 'فلتر الزيت', emoji: '🧴', km: 6000, days: 365 },
    { id: 'spark', label: 'البواجي', emoji: '⚡', km: 10000, days: 365 },
    { id: 'air_filter', label: 'فلتر الهواء', emoji: '🌬️', km: 10000, days: 365 },
    { id: 'tires', label: 'الكفرات', emoji: '🛞', km: 15000, days: 1095 },
    { id: 'brakes', label: 'فحمات الفرامل', emoji: '🛑', km: 10000, days: 365 },
    { id: 'brake_fluid', label: 'زيت الفرامل', emoji: '💧', km: null, days: 730 },
    { id: 'valves', label: 'فحص وضبط الصمامات (البلوف)', emoji: '🔩', km: 15000, days: 730 },
    { id: 'coolant', label: 'سائل التبريد', emoji: '🌡️', km: 20000, days: 730 },
    { id: 'battery', label: 'البطارية', emoji: '🔋', km: null, days: 730 },
  ],
  scooter: [
    { id: 'tire_pressure', label: 'ضغط الكفرات', emoji: '🛞', km: 300, days: 14, primary: true },
    { id: 'brakes', label: 'فحص وضبط الفرامل', emoji: '🛑', km: 500, days: 60 },
    { id: 'bolts', label: 'فحص البراغي والطيّ', emoji: '🔩', km: 500, days: 30 },
    { id: 'firmware', label: 'تحديث النظام (Firmware)', emoji: '📲', km: null, days: 90 },
    { id: 'battery_check', label: 'فحص صحة البطارية', emoji: '🔋', km: null, days: 180 },
    { id: 'tires', label: 'تبديل الكفرات', emoji: '⭕', km: 3000, days: null },
    { id: 'clean', label: 'تنظيف وتجفيف', emoji: '🧽', km: null, days: 30 },
    { id: 'puncture', label: 'بنشر (إصلاح ثقب)', emoji: '🩹', km: null, days: null, log: true },
  ],
}

export const PAPERS = {
  car: [{ id: 'istimara', label: 'الاستمارة', emoji: '📄' }, { id: 'insurance', label: 'التأمين', emoji: '🛡️' }, { id: 'fahs', label: 'الفحص الدوري', emoji: '🔍' }, { id: 'license', label: 'رخصة القيادة', emoji: '🪪' }, { id: 'other', label: 'أخرى', emoji: '📁' }],
  moto: [{ id: 'istimara', label: 'الاستمارة', emoji: '📄' }, { id: 'insurance', label: 'التأمين', emoji: '🛡️' }, { id: 'fahs', label: 'الفحص الدوري', emoji: '🔍' }, { id: 'license', label: 'رخصة الدراجة', emoji: '🪪' }, { id: 'other', label: 'أخرى', emoji: '📁' }],
  scooter: [{ id: 'warranty', label: 'الضمان', emoji: '🧾' }, { id: 'insurance', label: 'التأمين', emoji: '🛡️' }, { id: 'other', label: 'أخرى', emoji: '📁' }],
}

export const useVehicles = () => useCollection(NS, 'list', [])
export const useServices = () => useCollection(NS, 'services', [])
export const useFuel = () => useCollection(NS, 'fuel', [])
export const useCharges = () => useCollection(NS, 'charges', [])
export const useTrips = () => useCollection(NS, 'trips', [])
export const usePapers = () => useCollection(NS, 'papers', [])
export const useVNotes = () => useCollection(NS, 'notes', [])

export const tasksFor = (v) => (TASKS[v.type] || TASKS.car).map((t) => ({ ...t, ...(v.intervals?.[t.id] || {}) }))

/** حالة مهمة صيانة: كم كيلو/يوم باقي، والأقرب يحدد الحالة */
export function taskStatus(v, task, services) {
  const last = services.filter((s) => s.vehicleId === v.id && s.taskId === task.id).sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.odo || 0) - (a.odo || 0))[0]
  if (task.log) return { last, status: 'log' }
  const baseOdo = last?.odo ?? v.baseOdo ?? v.odometer ?? 0
  const baseDate = last?.date ?? v.baseDate ?? todayISO()
  const kmLeft = task.km ? baseOdo + task.km - (v.odometer || 0) : null
  const dueDate = task.days ? addDaysISO(task.days, new Date(`${baseDate}T12:00:00`)) : null
  const daysLeft = dueDate ? daysBetween(todayISO(), dueDate) : null
  const ratios = [task.km ? kmLeft / task.km : null, task.days ? daysLeft / task.days : null].filter((x) => x != null)
  const r = ratios.length ? Math.min(...ratios) : 1
  const status = r < 0 ? 'late' : r < 0.15 ? 'soon' : 'ok'
  return { last, kmLeft, daysLeft, dueDate, ratio: r, status, assumed: !last }
}

/** استهلاك الوقود بين التعبئات الكاملة: لتر/100كم */
export function fuelStats(fills) {
  const f = [...fills].filter((x) => x.odo).sort((a, b) => a.odo - b.odo)
  const legs = []
  for (let i = 1; i < f.length; i++) {
    if (!f[i].full || !f[i - 1].full) continue
    const km = f[i].odo - f[i - 1].odo
    if (km > 0 && f[i].liters > 0) legs.push({ km, liters: +f[i].liters, l100: (f[i].liters / km) * 100, kmpl: km / f[i].liters, cost: +f[i].cost || 0, date: f[i].date })
  }
  const km = legs.reduce((a, l) => a + l.km, 0)
  const liters = legs.reduce((a, l) => a + l.liters, 0)
  const cost = legs.reduce((a, l) => a + l.cost, 0)
  const distance = f.length > 1 ? f.at(-1).odo - f[0].odo : 0
  const allCost = f.slice(1).reduce((a, x) => a + (+x.cost || 0), 0)
  const kmplList = legs.map((l) => l.kmpl)
  return {
    legs, avgL100: km ? (liters / km) * 100 : null, avgKmpl: liters ? km / liters : null,
    best: kmplList.length ? Math.max(...kmplList) : null, worst: kmplList.length ? Math.min(...kmplList) : null,
    costPerKm: distance ? allCost / distance : null, distance, last: legs.at(-1) || null,
    worse: legs.length >= 3 && legs.at(-1).l100 > (liters / km) * 100 * 1.15, cost,
  }
}

export function monthlySpend(rows, months = 6) {
  const out = []
  const d = new Date()
  for (let i = months - 1; i >= 0; i--) {
    const m = new Date(d.getFullYear(), d.getMonth() - i, 1)
    const key = `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, '0')}`
    out.push({ key, label: String(m.getMonth() + 1), total: rows.filter((r) => r.date?.startsWith(key)).reduce((a, r) => a + (+r.cost || 0), 0) })
  }
  return out
}

/** السكوتر: دورات الشحن والمدى الفعلي */
export function chargeStats(charges, v) {
  const c = [...charges].sort((a, b) => (a.date || '').localeCompare(b.date || '') || (a.odo || 0) - (b.odo || 0))
  const cycles = c.reduce((a, x) => a + Math.max(0, (+x.toPct || 0) - (+x.fromPct || 0)) / 100, 0)
  const ranges = []
  for (let i = 1; i < c.length; i++) {
    const km = (c[i].odo || 0) - (c[i - 1].odo || 0)
    const used = (+c[i - 1].toPct || 0) - (+c[i].fromPct || 0)
    if (km > 0 && used > 5) ranges.push((km / used) * 100)
  }
  const kwh = c.reduce((a, x) => a + (+x.kwh || 0), 0)
  const dist = c.length > 1 ? (c.at(-1).odo || 0) - (c[0].odo || 0) : 0
  const avgRange = ranges.length ? ranges.reduce((a, x) => a + x, 0) / ranges.length : null
  return { cycles, avgRange, lastRange: ranges.at(-1) ?? null, rated: +v.ratedRange || null, whPerKm: kwh && dist ? (kwh * 1000) / dist : null, cost: c.reduce((a, x) => a + (+x.cost || 0), 0), count: c.length }
}

export function seedVehicles(api) {
  const car = { id: api.uid(), demo: true, type: 'car', name: 'لاندكروزر (تجريبي)', make: 'Toyota', model: 'Land Cruiser', year: 2021, plate: 'أ ب ج 1234', odometer: 55783, baseOdo: 50000, baseDate: addDaysISO(-150), fuelType: '91', createdAt: todayISO() }
  const moto = { id: api.uid(), demo: true, type: 'moto', name: 'دبابي (تجريبي)', make: 'Honda', model: 'CB500X', year: 2022, odometer: 12400, baseOdo: 12000, baseDate: addDaysISO(-40), createdAt: todayISO() }
  const sc = { id: api.uid(), demo: true, type: 'scooter', name: 'السكوتر (تجريبي)', make: 'Xiaomi', model: 'Pro 2', year: 2023, odometer: 840, baseOdo: 600, baseDate: addDaysISO(-30), ratedRange: 45, batteryWh: 474, batteryHealth: 92, createdAt: todayISO() }
  api.set('list', [car, moto, sc])
  api.set('services', [
    { id: api.uid(), demo: true, vehicleId: car.id, taskId: 'oil', date: addDaysISO(-150), odo: 51083, cost: 220, shop: 'ورشة الأمانة' },
    { id: api.uid(), demo: true, vehicleId: car.id, taskId: 'oil_filter', date: addDaysISO(-150), odo: 51083, cost: 45 },
    { id: api.uid(), demo: true, vehicleId: car.id, taskId: 'battery', date: addDaysISO(-700), odo: 30100, cost: 450, warrantyMonths: 18 },
    { id: api.uid(), demo: true, vehicleId: moto.id, taskId: 'chain_lube', date: addDaysISO(-20), odo: 12000, cost: 0 },
  ])
  const f = (d, odo, l, c) => ({ id: api.uid(), demo: true, vehicleId: car.id, date: addDaysISO(d), odo, liters: l, cost: c, full: true, station: 'محطة' })
  api.set('fuel', [f(-60, 54100, 80, 175), f(-45, 54720, 78, 171), f(-30, 55120, 64.3, 140), f(-14, 55391, 66.7, 146), f(-3, 55783, 58, 127)])
  api.set('charges', [
    { id: api.uid(), demo: true, vehicleId: sc.id, date: addDaysISO(-9), odo: 760, fromPct: 20, toPct: 100, kwh: 0.42, cost: 0.08 },
    { id: api.uid(), demo: true, vehicleId: sc.id, date: addDaysISO(-4), odo: 800, fromPct: 15, toPct: 100, kwh: 0.45, cost: 0.08 },
    { id: api.uid(), demo: true, vehicleId: sc.id, date: addDaysISO(-1), odo: 840, fromPct: 10, toPct: 95, kwh: 0.44, cost: 0.08 },
  ])
  api.set('papers', [
    { id: api.uid(), demo: true, vehicleId: car.id, type: 'fahs', expiry: addDaysISO(-5), calendar: 'greg' },
    { id: api.uid(), demo: true, vehicleId: car.id, type: 'insurance', expiry: addDaysISO(21), calendar: 'greg' },
    { id: api.uid(), demo: true, vehicleId: car.id, type: 'istimara', expiry: addDaysISO(200), calendar: 'hijri' },
  ])
  api.set('trips', [{ id: api.uid(), demo: true, vehicleId: car.id, date: addDaysISO(-14), startOdo: 55100, endOdo: 55391, purpose: 'الرياض ← القصيم' }])
}
