import { FileUser, Briefcase } from 'lucide-react'
import { defineModule } from '../../core/defineModule.js'
import { CvHub, CvWizard, CvPreview, CvTailor, CvApplications, CvWidget } from './pages.jsx'
import { seedCv } from './store.js'

export default defineModule({
  id: 'cv',
  title: 'سيرتي',
  icon: FileUser,
  color: '#2563eb',
  description: 'سيرة ذاتية بالعربي والإنجليزي في ٥ دقائق، مفصّلة لكل وظيفة، تصدير PDF، ومتابعة التقديمات.',
  storage: 'cv',
  navPlacement: 'home',
  routes: [
    { path: 'cv', component: CvHub },
    { path: 'cv/wizard', component: CvWizard },
    { path: 'cv/preview', component: CvPreview },
    { path: 'cv/tailor', component: CvTailor },
    { path: 'cv/applications', component: CvApplications },
  ],
  homeWidget: CvWidget,
  widgetSize: 'half',
  quickAdd: [{ label: 'تقديم وظيفة', icon: Briefcase, to: '/cv/applications?new=1' }],
  seed: seedCv,
  order: 55,
})
