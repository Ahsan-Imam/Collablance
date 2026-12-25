import { getPlatformAdmin } from '@/lib/platformAdmins'
import { NextResponse } from 'next/server'

// POST /api/admin/reports/[id] — a platform admin closes a report:
// { status: 'resolved' } (action taken) or { status: 'dismissed' } (no problem found)
export async function POST(request, { params }) {
  const ctx = await getPlatformAdmin()
  if (!ctx) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const { id } = await params
  const { status } = await request.json().catch(() => ({}))
  if (!['resolved', 'dismissed'].includes(status)) return NextResponse.json({ error: 'Invalid status' }, { status: 400 })

  const { data, error } = await ctx.admin.from('reports')
    .update({ status, resolved_by: ctx.user.id, resolved_at: new Date().toISOString() })
    .eq('id', id).eq('status', 'open')
    .select('id').maybeSingle()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  if (!data) return NextResponse.json({ error: 'Report not found or already closed' }, { status: 409 })
  return NextResponse.json({ ok: true })
}
