import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'

// GET /api/account — download a copy of your data (DPDPA right of access).
// Read with the user's own client, so it's exactly what they're allowed to see.
export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const mine = (table, col = 'user_id', select = '*') =>
    supabase.from(table).select(select).eq(col, user.id).limit(5000).then(({ data }) => data || [])

  const [profile, teams, projects, proposals, messages, reviewsGiven, reviewsReceived, contracts, ndas, payments, notifications, contextCards] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle().then(({ data }) => data),
    mine('collective_members', 'user_id', 'role, joined_at, collectives(id, name)'),
    mine('projects', 'owner_id'),
    mine('project_applications', 'applied_by'),
    mine('project_messages'),
    mine('reviews', 'reviewer_id'),
    mine('reviews', 'rated_user_id'),
    mine('contract_signatures'),
    mine('nda_signatures'),
    mine('milestone_payments', 'payer_id', 'id, project_id, milestone_id, milestone_amount, client_fee, total_amount, status, created_at, paid_at'),
    mine('notifications'),
    mine('team_context'),
  ])

  const body = JSON.stringify({
    exported_at: new Date().toISOString(),
    account: { id: user.id, email: user.email, created_at: user.created_at, last_sign_in_at: user.last_sign_in_at },
    profile, teams, projects, proposals, messages,
    reviews: { given: reviewsGiven, received: reviewsReceived },
    contract_signatures: contracts, nda_signatures: ndas, payments, notifications, team_context: contextCards,
  }, null, 2)

  return new Response(body, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="collablance-data-${new Date().toISOString().slice(0, 10)}.json"`,
      'Cache-Control': 'no-store',
    },
  })
}

// DELETE /api/account — { confirm: 'DELETE' }. Refuses while you're in active
// work, so nobody is left mid-project. Otherwise anonymises your profile, leaves
// your teams and soft-deletes the login: your email is removed and you can't
// sign in, while shared records (projects, signed contracts, payments) stay
// for the other side and for the retention period in the privacy policy.
export async function DELETE(request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { confirm } = await request.json().catch(() => ({}))
  if (confirm !== 'DELETE') return NextResponse.json({ error: 'Type DELETE to confirm' }, { status: 400 })

  const admin = createAdminClient()
  const { data: isAdmin } = await admin.from('platform_admins').select('user_id').eq('user_id', user.id).maybeSingle()
  if (isAdmin) return NextResponse.json({ error: 'Remove this account from platform admins first' }, { status: 409 })

  const [{ data: activeOwned }, { data: memberships }, { data: ownedTeams }] = await Promise.all([
    admin.from('projects').select('title').eq('owner_id', user.id).in('status', ['open', 'in_progress']).is('removed_at', null).limit(1),
    admin.from('collective_members').select('collective_id').eq('user_id', user.id),
    admin.from('collectives').select('id, name, collective_members(user_id)').eq('owner_id', user.id),
  ])
  if (activeOwned?.length) {
    return NextResponse.json({ error: `Finish or cancel your open projects first (for example “${activeOwned[0].title}”).` }, { status: 409 })
  }
  const teamIds = (memberships || []).map((m) => m.collective_id)
  if (teamIds.length) {
    const { data: activeTeamWork } = await admin.from('projects').select('title').in('collective_id', teamIds).eq('status', 'in_progress').limit(1)
    if (activeTeamWork?.length) {
      return NextResponse.json({ error: `Your team is still working on “${activeTeamWork[0].title}”. Finish it first.` }, { status: 409 })
    }
  }
  const sharedTeam = (ownedTeams || []).find((t) => t.collective_members.some((m) => m.user_id !== user.id))
  if (sharedTeam) {
    return NextResponse.json({ error: `You own “${sharedTeam.name}”, which has other members. Remove them or ask support to transfer it first.` }, { status: 409 })
  }

  // Remove personal data first: if the login step then fails, nothing personal is left
  const now = new Date().toISOString()
  const steps = await Promise.all([
    admin.from('profiles').update({
      full_name: 'Deleted user', bio: null, avatar_url: null, location: null, portfolio_url: null,
      hourly_rate: null, experience_years: null, skills: [], is_available: false, deleted_at: now,
    }).eq('id', user.id),
    admin.from('collective_members').delete().eq('user_id', user.id),
    admin.from('collectives').update({ is_public: false }).eq('owner_id', user.id),
    admin.from('team_invites').delete().eq('invited_user_id', user.id).eq('status', 'pending'),
    admin.from('notifications').delete().eq('user_id', user.id),
  ])
  const failed = steps.find((s) => s.error)
  if (failed) {
    console.error('[account] delete step failed for user', user.id, failed.error.message)
    return NextResponse.json({ error: 'Couldn’t delete your account. Please try again.' }, { status: 500 })
  }

  const { error } = await admin.auth.admin.deleteUser(user.id, true) // soft delete: keeps the row so shared records survive
  if (error) {
    console.error('[account] auth delete failed for user', user.id, error.message)
    return NextResponse.json({ error: 'Couldn’t finish deleting your login. Please try again.' }, { status: 500 })
  }
  await supabase.auth.signOut().catch(() => {})
  return NextResponse.json({ ok: true })
}
