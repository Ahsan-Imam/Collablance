import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPlatformAdmin } from '@/lib/platformAdmins'
import { REPORT_REASONS } from '@/lib/reports'
import ActionButton from '../ActionButton'

export const dynamic = 'force-dynamic'

const TARGET_TABLE = { user: 'profiles', team: 'collectives', project: 'projects' }
const targetHref = (r, label) => r.target_type === 'user' ? `/admin/users?q=${encodeURIComponent(label || '')}`
  : r.target_type === 'team' ? `/teams/${r.target_id}` : `/admin/projects/${r.target_id}`

function Row({ r, name }) {
  return (
    <tr style={{ borderTop: '1px solid var(--cl-border)', verticalAlign: 'top' }}>
      <td style={{ padding: 'var(--space-sm)' }}>{new Date(r.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
      <td style={{ padding: 'var(--space-sm)' }}>
        <span className="badge badge--neutral">{r.target_type}</span>{' '}
        <Link href={targetHref(r, name[r.target_id])}>{name[r.target_id] || 'Deleted or hidden'}</Link>
      </td>
      <td style={{ padding: 'var(--space-sm)' }}>
        <strong>{REPORT_REASONS[r.reason] || r.reason}</strong>
        {r.details && <div style={{ color: 'var(--cl-text-secondary)', whiteSpace: 'pre-wrap' }}>{r.details}</div>}
      </td>
      <td style={{ padding: 'var(--space-sm)' }}>{name[r.reporter_id] || 'Unknown'}</td>
      <td style={{ padding: 'var(--space-sm)' }}>
        {r.status === 'open' ? (
          <div style={{ display: 'flex', gap: 'var(--space-xs)', flexWrap: 'wrap' }}>
            <ActionButton url={`/api/admin/reports/${r.id}`} label="Resolved" body={{ status: 'resolved' }}
              confirmText="Mark resolved? Use this after you've acted (removed, blocked or warned)." />
            <ActionButton url={`/api/admin/reports/${r.id}`} label="Dismiss" body={{ status: 'dismissed' }}
              confirmText="Dismiss this report? Use this when nothing was wrong." />
          </div>
        ) : (
          <span className={`badge ${r.status === 'resolved' ? 'badge--success' : 'badge--neutral'}`}>{r.status}</span>
        )}
      </td>
    </tr>
  )
}

function Table({ rows, name }) {
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 'var(--space-2xl)' }}>
      <thead>
        <tr style={{ textAlign: 'left' }}>
          {['Filed', 'Reported', 'Reason', 'Reported by', 'Action'].map(h => (
            <th key={h} scope="col" style={{ padding: 'var(--space-sm)' }}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>{rows.map(r => <Row key={r.id} r={r} name={name} />)}</tbody>
    </table>
  )
}

// Reports filed by users. Open ones first (oldest first), then the last 20 closed.
export default async function ReportsPage() {
  const ctx = await getPlatformAdmin()
  if (!ctx) notFound()
  const { admin } = ctx

  const [{ data: open, error }, { data: closed }] = await Promise.all([
    admin.from('reports').select('*').eq('status', 'open').order('created_at', { ascending: true }).limit(200),
    admin.from('reports').select('*').neq('status', 'open').order('resolved_at', { ascending: false }).limit(20),
  ])
  const all = [...(open || []), ...(closed || [])]

  // Names for reporters and targets, one query per table
  const ids = (type) => [...new Set(all.filter(r => r.target_type === type).map(r => r.target_id))]
  const reporterIds = [...new Set(all.map(r => r.reporter_id))]
  const [{ data: people }, { data: teams }, { data: projects }] = await Promise.all([
    admin.from(TARGET_TABLE.user).select('id, full_name').in('id', [...reporterIds, ...ids('user')]),
    admin.from(TARGET_TABLE.team).select('id, name').in('id', ids('team')),
    admin.from(TARGET_TABLE.project).select('id, title').in('id', ids('project')),
  ])
  const name = Object.fromEntries([
    ...(people || []).map(p => [p.id, p.full_name || 'Unnamed user']),
    ...(teams || []).map(t => [t.id, t.name]),
    ...(projects || []).map(p => [p.id, p.title]),
  ])

  return (
    <div className="container" style={{ padding: 'var(--space-2xl) var(--space-lg)' }}>
      <h1 style={{ marginBottom: 'var(--space-sm)' }}>Reports</h1>
      <p style={{ color: 'var(--cl-text-secondary)', marginBottom: 'var(--space-xl)' }}>
        Oldest first. Open the reported item, act (remove a project, block a user) if needed, then close the report. The reporter&apos;s identity is never shown to the person reported.
      </p>
      {error && <div className="alert alert--error">{error.message}</div>}
      {!open?.length ? <p style={{ marginBottom: 'var(--space-2xl)' }}>No open reports.</p> : <Table rows={open} name={name} />}
      {closed?.length > 0 && (
        <>
          <h2 style={{ fontSize: '1.125rem', marginBottom: 'var(--space-sm)' }}>Recently closed</h2>
          <Table rows={closed} name={name} />
        </>
      )}
    </div>
  )
}
