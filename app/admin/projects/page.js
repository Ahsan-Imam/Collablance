import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPlatformAdmin } from '@/lib/platformAdmins'
import ActionButton from '../ActionButton'

export default async function AdminProjectsPage({ searchParams }) {
  const ctx = await getPlatformAdmin()
  if (!ctx) notFound()

  const { q } = await searchParams
  let query = ctx.admin
    .from('projects')
    .select('id, title, status, created_at, removed_at, removed_reason, collectives(name)')
    .order('removed_at', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })
    .limit(50)
  if (q) query = query.ilike('title', `%${q}%`)
  const { data: projects, error } = await query

  return (
    <div className="container" style={{ padding: 'var(--space-2xl) var(--space-lg)' }}>
      <h1 style={{ marginBottom: 'var(--space-sm)' }}>Projects</h1>
      <p style={{ color: 'var(--cl-text-secondary)', marginBottom: 'var(--space-lg)' }}>
        Removing a project hides it from everyone and emails the client and team your reason. Nothing is erased: open a project to see its full record. Removed projects are listed first.
      </p>

      <form style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-xl)' }}>
        <label htmlFor="q" className="sr-only">Search projects by title</label>
        <input id="q" name="q" className="input" placeholder="Search by title" defaultValue={q || ''} />
        <button className="btn btn--secondary">Search</button>
      </form>

      {error && <div className="alert alert--error">{error.message}</div>}
      {!projects?.length && <p>No projects found.</p>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
        {(projects || []).map(p => (
          <div key={p.id} className="card" style={{ padding: 'var(--space-lg)' }}>
            <Link href={`/admin/projects/${p.id}`} style={{ fontWeight: 600 }}>{p.title}</Link>
            <p style={{ color: 'var(--cl-text-secondary)', fontSize: '0.875rem', margin: '4px 0 var(--space-md)' }}>
              {p.status.replace('_', ' ')}
              {' · '}Team: {p.collectives?.name || 'none'}
              {' · '}Posted {new Date(p.created_at).toLocaleDateString('en-IN')}
              {p.removed_at && <>{' · '}<strong>Removed {new Date(p.removed_at).toLocaleDateString('en-IN')}</strong>: {p.removed_reason}</>}
            </p>
            {p.removed_at
              ? <ActionButton url={`/api/admin/projects/${p.id}/remove`} label="Restore" body={{ restore: true }}
                  confirmText="Make this project visible again?" />
              : <ActionButton url={`/api/admin/projects/${p.id}/remove`} label="Remove project" askReason
                  confirmText="Why are you removing this project? The client and team will see this (at least 10 characters)." />}
          </div>
        ))}
      </div>
    </div>
  )
}
