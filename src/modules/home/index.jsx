import { House } from 'lucide-react'
import { defineModule } from '../../core/defineModule.js'
import HomePage from './HomePage.jsx'

export default defineModule({
  id: 'home',
  title: 'الرئيسية',
  icon: House,
  core: true,
  navPlacement: 'bottom',
  navItems: [{ path: '/', label: 'الرئيسية', icon: House, order: 1 }],
  routes: [{ path: '/', component: HomePage }],
  order: 0,
})
