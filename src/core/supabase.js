// عميل Supabase (اختياري): إذا ما فيه VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY يشتغل التطبيق كضيف فقط
import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const cloudEnabled = Boolean(url && anonKey)

export const supabase = cloudEnabled
  ? createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'implicit', // الرابط السحري/الاستعادة يشتغل حتى لو انفتح في متصفح ثاني
        storageKey: 'yawmi-auth',
      },
    })
  : null
