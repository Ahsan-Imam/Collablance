import { getPlatformAdmin } from '@/lib/platformAdmins'
import { NextResponse } from 'next/server'

// POST /api/admin/users/[id]/block — a platform admin blocks an account
// ({ reason }) or unblocks it ({ unblock: true }). Uses Supabase Auth's ban:
// a blocked user can't sign in or renew their session.
export async function POST(request, { params }) {
  const ctx = await getPlatformAdmin()
  if (!ctx) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const { id } = await params
  const { reason, unblock } = await request.json()
  if (!unblock) {
    if ((reason?.trim().length || 0) < 10) return NextResponse.json({ error: 'Give a reason of at least 10 characters' }, { status: 400 })
    const { data: targetIsAdmin } = await ctx.admin.from('platform_admins').select('user_id').eq('user_id', id).maybeSingle()
    if (id === ctx.user.id || targetIsAdmin) return NextResponse.json({ error: 'A platform admin can’t be blocked' }, { status: 400 })
  }

  const { error } = await ctx.admin.auth.admin.updateUserById(id, unblock
    ? { ban_duration: 'none', app_metadata: { blocked_reason: null, blocked_at: null, blocked_by: null } }
    : { ban_duration: '876000h', app_metadata: { blocked_reason: reason.trim(), blocked_at: new Date().toISOString(), blocked_by: ctx.user.id } })
  if (error) return NextResponse.json({ error: error.message }, { status: error.status === 404 ? 404 : 500 })

  // A blocked freelancer shouldn't keep being suggested to teams
  if (!unblock) await ctx.admin.from('profiles').update({ is_available: false }).eq('id', id)
  return NextResponse.json({ ok: true })
}
