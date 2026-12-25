import { notFound } from 'next/navigation'
import { getPlatformAdmin } from '@/lib/platformAdmins'
import ActionButton from '../ActionButton'

const isBlocked = (u) => !!u.banned_until && new Date(u.banned_until) > new Date()

export default async function AdminUsersPage({ searchParams }) {
  const ctx = await getPlatformAdmin()
  if (!ctx) notFound()
  const { admin } = ctx

  const { q } = await searchParams
  const needle = q?.trim().toLowerCase()

  // shortcut: reads the first 1000 accounts and filters here, page through listUsers when there are more
  const [{ data: list, error }, { data: nameHits }, { data: admins }] = await Promise.all([
    admin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
    needle ? admin.from('profiles').select('id').ilike('full_name', `%${needle}%`).limit(50) : { data: [] },
    admin.from('platform_admins').select('user_id'),
  ])
  const byName = new Set((nameHits || []).map(p => p.id))
  const adminIds = new Set((admins || []).map(a => a.user_id))
  const users = (list?.users || [])
    .filter(u => isBlocked(u) || (needle && (u.email?.toLowerCase().includes(needle) || byName.has(u.id))))
    .sort((a, b) => isBlocked(b) - isBlocked(a))
    .slice(0, 60)

  const { data: profiles } = users.length
    ? await admin.from('profiles').select('id, full_name, is_client, is_freelancer').in('id', users.map(u => u.id))
    : { data: [] }
  const profileFor = Object.fromEntries((profiles || []).map(p => [p.id, p]))

  return (
    <div className="container" style={{ padding: 'var(--space-2xl) var(--space-lg)' }}>
      <h1 style={{ marginBottom: 'var(--space-sm)' }}>Users</h1>
      <p style={{ color: 'var(--cl-text-secondary)', marginBottom: 'var(--space-lg)' }}>
        A blocked person can&apos;t sign in. If they are signed in right now, they are cut off when their session next renews (within about an hour). Their projects and history stay. Blocked accounts are always listed; search to find anyone else.
      </p>

      <form style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-xl)' }}>
        <label htmlFor="q" className="sr-only">Search users by name or email</label>
        <input id="q" name="q" className="input" placeholder="Search by name or email" defaultValue={q || ''} />
        <button className="btn btn--secondary">Search</button>
      </form>

      {error && <div className="alert alert--error">{error.message}</div>}
      {!users.length && <p>{needle ? 'No one matches.' : 'No blocked accounts.'}</p>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
        {users.map(u => {
          const p = profileFor[u.id]
          const roles = [p?.is_client && 'client', p?.is_freelancer && 'freelancer', adminIds.has(u.id) && 'platform admin'].filter(Boolean).join(', ')
          return (
            <div key={u.id} className="card" style={{ padding: 'var(--space-lg)' }}>
              <strong>{p?.full_name || 'No name'}</strong> — {u.email}
              <p style={{ color: 'var(--cl-text-secondary)', fontSize: '0.875rem', margin: '4px 0 var(--space-md)' }}>
                {roles || 'no role'} · Joined {new Date(u.created_at).toLocaleDateString('en-IN')}
                {isBlocked(u) && <>{' · '}<strong>Blocked</strong>: {u.app_metadata?.blocked_reason || 'no reason recorded'}</>}
              </p>
              {isBlocked(u)
                ? <ActionButton url={`/api/admin/users/${u.id}/block`} label="Unblock" body={{ unblock: true }}
                    confirmText="Let this person sign in again?" />
                : !adminIds.has(u.id) && <ActionButton url={`/api/admin/users/${u.id}/block`} label="Block" askReason
                    confirmText="Why are you blocking this account? Kept for your records (at least 10 characters)." />}
            </div>
          )
        })}
      </div>
    </div>
  )
}
