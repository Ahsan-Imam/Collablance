import { notFound } from 'next/navigation'
import { getPlatformAdmin } from '@/lib/platformAdmins'

const day = (d) => (d ? new Date(d).toLocaleDateString('en-IN') : '—')
const muted = { color: 'var(--cl-text-secondary)', fontSize: '0.875rem' }
const heading = { margin: 'var(--space-xl) 0 var(--space-sm)', fontSize: '1.125rem' }

// The full record of one project, removed or not: what was agreed and done,
// what money moved, what was disputed, and the chat.
export default async function AdminProjectRecordPage({ params }) {
  const ctx = await getPlatformAdmin()
  if (!ctx) notFound()
  const { admin } = ctx
  const { id } = await params

  const { data: project } = await admin.from('projects').select('*, collectives(name)').eq('id', id).maybeSingle()
  if (!project) notFound()

  const [{ data: owner }, { data: milestones }, { data: payments }, { data: rulings }, { data: reviews }, { data: messages }] = await Promise.all([
    admin.from('profiles').select('full_name').eq('id', project.owner_id).maybeSingle(),
    admin.from('milestones').select('id, title, amount, status, funded_at, submitted_at, approved_at').eq('project_id', id).order('order_index'),
    admin.from('milestone_payments').select('id, status, total_amount, razorpay_payment_id, paid_at, released_at, milestones(title)').eq('project_id', id).order('created_at'),
    admin.from('dispute_rulings').select('id, outcome, note, created_at, milestones!inner(title, project_id)').eq('milestones.project_id', id).order('created_at'),
    admin.from('reviews').select('id, direction, rating, comment, created_at').eq('project_id', id).order('created_at'),
    // shortcut: first 1000 messages only, page it when a project's chat outgrows that
    admin.from('project_messages').select('id, display_name, content, created_at').eq('project_id', id).order('created_at').limit(1000),
  ])
  const openDisputes = (milestones || []).filter(m => m.status === 'disputed')

  return (
    <div className="container" style={{ padding: 'var(--space-2xl) var(--space-lg)' }}>
      <h1>{project.title}</h1>
      <p style={muted}>
        {project.status.replace('_', ' ')} · Client: {owner?.full_name || project.owner_id} · Team: {project.collectives?.name || 'none'}
        {' · '}Posted {day(project.created_at)} · Accepted {day(project.accepted_at)}
      </p>
      {project.removed_at && (
        <div className="alert alert--error" style={{ marginTop: 'var(--space-md)' }}>
          Removed {day(project.removed_at)}. Reason: {project.removed_reason}
        </div>
      )}
      <p style={{ marginTop: 'var(--space-md)', whiteSpace: 'pre-wrap' }}>{project.description}</p>

      <h2 style={heading}>What was done — milestones</h2>
      {!milestones?.length ? <p>None.</p> : (
        <ul>
          {milestones.map(m => (
            <li key={m.id}>
              <strong>{m.title}</strong> — ₹{Number(m.amount).toLocaleString('en-IN')} — {m.status}
              <span style={muted}> · funded {day(m.funded_at)} · submitted {day(m.submitted_at)} · approved {day(m.approved_at)}</span>
            </li>
          ))}
        </ul>
      )}

      <h2 style={heading}>Payments</h2>
      {!payments?.length ? <p>None.</p> : (
        <ul>
          {payments.map(p => (
            <li key={p.id}>
              {p.milestones?.title}: ₹{(p.total_amount / 100).toLocaleString('en-IN')} — {p.status}
              <span style={muted}> · paid {day(p.paid_at)} · released {day(p.released_at)} · {p.razorpay_payment_id || 'no payment id'}</span>
            </li>
          ))}
        </ul>
      )}

      <h2 style={heading}>Complaints — disputes and rulings</h2>
      {!openDisputes.length && !rulings?.length && <p>None.</p>}
      <ul>
        {openDisputes.map(m => <li key={m.id}><strong>{m.title}</strong>: in dispute, not ruled yet</li>)}
        {(rulings || []).map(r => (
          <li key={r.id}>{day(r.created_at)} — <strong>{r.milestones?.title}</strong>: {r.outcome.replaceAll('_', ' ')}. {r.note}</li>
        ))}
      </ul>

      <h2 style={heading}>Reviews</h2>
      {!reviews?.length ? <p>None.</p> : (
        <ul>
          {reviews.map(r => (
            <li key={r.id}>{day(r.created_at)} — {r.direction === 'client_to_team' ? 'Client about the team' : 'Team about the client'}: {r.rating}/5. {r.comment}</li>
          ))}
        </ul>
      )}

      <h2 style={heading}>Project chat ({messages?.length || 0} messages)</h2>
      {!messages?.length ? <p>None.</p> : (
        <div className="card" style={{ padding: 'var(--space-lg)', maxHeight: '32rem', overflowY: 'auto' }} tabIndex={0}>
          {messages.map(m => (
            <p key={m.id} style={{ marginBottom: 'var(--space-sm)', whiteSpace: 'pre-wrap' }}>
              <strong>{m.display_name || 'Unknown'}</strong> <span style={muted}>{new Date(m.created_at).toLocaleString('en-IN')}</span><br />
              {m.content}
            </p>
          ))}
        </div>
      )}
    </div>
  )
}
