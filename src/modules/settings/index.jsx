import { Settings } from 'lucide-react'
import { defineModule } from '../../core/defineModule.js'
import SettingsPage from './SettingsPage.jsx'

export default defineModule({
  id: 'settings',
  title: 'الإعدادات',
  icon: Settings,
  core: true,
  navPlacement: 'hidden',
  routes: [{ path: 'settings', component: SettingsPage }],
  order: 999,
})
