import { createClient } from '@/lib/supabase/server'
import { notify } from '@/lib/notify'
import { platformAdminIds } from '@/lib/platformAdmins'
import { REPORT_REASONS } from '@/lib/reports'
import { NextResponse, after } from 'next/server'

const TARGETS = { user: 'profiles', team: 'collectives', project: 'projects' }
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// POST /api/reports — report a user, team or project to the CollabLance admins
export async function POST(request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Log in to report' }, { status: 401 })

  const body = await request.json().catch(() => ({}))
  const { target_type, target_id, reason } = body
  const details = typeof body.details === 'string' ? body.details.trim().slice(0, 1000) : ''
  if (!Object.hasOwn(TARGETS, String(target_type)) || !UUID.test(String(target_id))) return NextResponse.json({ error: 'Invalid report' }, { status: 400 })
  if (!Object.hasOwn(REPORT_REASONS, reason)) return NextResponse.json({ error: 'Choose a reason' }, { status: 400 })
  if (reason === 'other' && !details) return NextResponse.json({ error: 'Tell us what’s wrong' }, { status: 400 })
  if (target_type === 'user' && target_id === user.id) return NextResponse.json({ error: 'You can’t report yourself' }, { status: 400 })

  // The target must exist and be visible to the reporter
  const { data: target } = await supabase.from(TARGETS[target_type]).select('id').eq('id', target_id).maybeSingle()
  if (!target) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const { error } = await supabase.from('reports').insert({
    reporter_id: user.id, target_type, target_id, reason, details: details || null,
  })
  if (error?.code === '23505') return NextResponse.json({ error: 'You’ve already reported this. We’re looking into it.' }, { status: 409 })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  after(async () => notify([...(await platformAdminIds())], `New report: ${target_type} (${reason})`, 'Someone filed a report. Review it in the admin panel.', '/admin/reports'))
  return NextResponse.json({ ok: true }, { status: 201 })
}
