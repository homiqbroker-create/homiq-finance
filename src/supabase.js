import { createClient } from '@supabase/supabase-js'

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '')
const supabaseKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim()

export const connectionProblem = (() => {
  if (!supabaseUrl || !supabaseKey) {
    return 'بيانات الاتصال غير مكتملة. راجع VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY في إعدادات Cloudflare ثم أعد النشر.'
  }
  try {
    const parsed = new URL(supabaseUrl)
    if (parsed.protocol !== 'https:' || !parsed.hostname.endsWith('.supabase.co')) {
      return 'رابط Supabase غير صحيح. يجب أن يكون بالشكل https://project-ref.supabase.co'
    }
  } catch {
    return 'رابط Supabase غير صالح. راجع قيمة VITE_SUPABASE_URL.'
  }
  if (!supabaseKey.startsWith('sb_publishable_') && !supabaseKey.startsWith('eyJ')) {
    return 'المفتاح المستخدم ليس Publishable/anon key. لا تستخدم sb_secret داخل الموقع.'
  }
  return null
})()

export const supabase = connectionProblem
  ? null
  : createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    })