import 'server-only'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

// The signed-in platform admin plus a service-role client, or null for everyone else.
export async function getPlatformAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data: me } = await supabase.from('platform_admins').select('user_id').eq('user_id', user.id).maybeSingle()
  return me ? { user, admin: createAdminClient() } : null
}

// Users can't read platform_admins, so this needs the service role.
export async function platformAdminIds() {
  try {
    const { data } = await createAdminClient().from('platform_admins').select('user_id')
    return new Set((data || []).map((r) => r.user_id))
  } catch {
    return new Set() // no service-role key (local dev): nothing to hide
  }
}
