import { getPlatformAdmin } from '@/lib/platformAdmins'
import { notify, teamMemberIds } from '@/lib/notify'
import { NextResponse, after } from 'next/server'

// POST /api/admin/projects/[id]/remove — a platform admin removes a project
// from the site ({ reason }) or puts it back ({ restore: true }). Nothing is
// erased: the project is hidden and its whole record is kept.
export async function POST(request, { params }) {
  const ctx = await getPlatformAdmin()
  if (!ctx) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const { id } = await params
  const { reason, restore } = await request.json()
  if (!restore && (reason?.trim().length || 0) < 10) {
    return NextResponse.json({ error: 'Give a reason of at least 10 characters' }, { status: 400 })
  }

  const { data: project, error } = await ctx.admin
    .from('projects')
    .update(restore
      ? { removed_at: null, removed_by: null, removed_reason: null }
      : { removed_at: new Date().toISOString(), removed_by: ctx.user.id, removed_reason: reason.trim() })
    .eq('id', id)
    .select('id, title, owner_id, collective_id')
    .maybeSingle()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 })

  after(async () => {
    const team = project.collective_id ? await teamMemberIds(ctx.admin, project.collective_id) : []
    if (restore) await notify([project.owner_id, ...team], `Project restored: ${project.title}`, 'CollabLance restored this project. It is visible again.', `/projects/${id}`)
    else await notify([project.owner_id, ...team], `Project removed: ${project.title}`, `CollabLance removed this project from the platform.\n\nReason: ${reason.trim()}\n\nReply to this email if you think this is a mistake.`, '/')
  })
  return NextResponse.json({ ok: true })
}
