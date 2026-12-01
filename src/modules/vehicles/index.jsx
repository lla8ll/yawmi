import { CarFront, Fuel } from 'lucide-react'
import { defineModule } from '../../core/defineModule.js'
import VehiclesPage, { VehicleDetail, VehiclesWidget } from './VehiclesPage.jsx'
import { seedVehicles } from './store.js'

// «مركباتي» — سيارتي، دراجتي النارية (دباب)، دراجتي الكهربائية (سكوتر): صيانة بالكيلو والوقت، وقود/شحن، رحلات، أوراق وتجديدات
export default defineModule({
  id: 'vehicles',
  title: 'مركباتي',
  icon: CarFront,
  color: '#0369a1',
  description: 'سيارتك ودبابك وسكوترك: عدّاد الزيت، جدول صيانة بالكيلو والوقت، استهلاك الوقود أو الشحن، الرحلات، والاستمارة والتأمين والفحص.',
  storage: 'vehicles',
  navPlacement: 'home',
  routes: [{ path: 'vehicles', component: VehiclesPage }, { path: 'vehicles/:id', component: VehicleDetail }],
  homeWidget: VehiclesWidget,
  widgetOrder: 3,
  quickAdd: [{ label: 'مركبة', icon: CarFront, to: '/vehicles?new=1' }, { label: 'تعبئة وقود', icon: Fuel, to: '/vehicles' }],
  seed: seedVehicles,
  order: 65,
})
