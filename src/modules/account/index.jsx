import { UserRound } from 'lucide-react'
import { defineModule } from '../../core/defineModule.js'
import AccountPage from './AccountPage.jsx'

export default defineModule({
  id: 'account',
  title: 'حسابي',
  icon: UserRound,
  color: '#7a1f2b',
  description: 'تسجيل الدخول ومزامنة بياناتك بين أجهزتك (اختياري)',
  core: true,
  navPlacement: 'hidden',
  routes: [{ path: 'account/*', component: AccountPage }],
  order: 998,
})
