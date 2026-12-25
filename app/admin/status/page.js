import { notFound } from 'next/navigation'
import { getPlatformAdmin } from '@/lib/platformAdmins'
import { paymentsEnabled } from '@/lib/payments/razorpay'
import { vectorsEnabled } from '@/lib/ai/vectors'

export const dynamic = 'force-dynamic'

const set = (name) => !!process.env[name]

// Which features this deployment has switched on. Shows on/off only, never values.
export default async function StatusPage() {
  if (!(await getPlatformAdmin())) notFound()

  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || ''
  const mode = keyId.startsWith('rzp_live_') ? 'live' : keyId.startsWith('rzp_test_') ? 'test' : null

  const checks = [
    {
      name: 'Payments',
      on: paymentsEnabled(),
      detail: paymentsEnabled()
        ? `Razorpay ${mode || 'unknown'} mode${mode === 'test' ? ': no real money moves' : ''}`
        : 'Off: milestones can be approved without funding',
      fix: 'Set PAYMENTS_ENABLED=true, NEXT_PUBLIC_RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET and SUPABASE_SERVICE_ROLE_KEY',
    },
    {
      name: 'Payment webhook',
      on: set('RAZORPAY_WEBHOOK_SECRET'),
      detail: set('RAZORPAY_WEBHOOK_SECRET') ? 'Razorpay can confirm payments if the tab is closed' : 'Missing: Razorpay webhooks are rejected',
      fix: 'Razorpay Dashboard → Webhooks → add /api/payments/webhook (event order.paid), then set RAZORPAY_WEBHOOK_SECRET',
    },
    {
      name: 'Email notifications',
      on: set('RESEND_API_KEY') && set('EMAIL_FROM') && set('SUPABASE_SERVICE_ROLE_KEY'),
      detail: set('EMAIL_FROM') ? `From ${process.env.EMAIL_FROM}` : 'Off: no emails are sent',
      fix: 'Set RESEND_API_KEY and EMAIL_FROM (an address on a domain verified in Resend)',
    },
    {
      name: 'AI features',
      on: set('AI_GATEWAY_API_KEY') || set('GEMINI_API_KEY'),
      detail: set('AI_GATEWAY_API_KEY') ? 'Claude via Vercel AI Gateway' : set('GEMINI_API_KEY') ? 'Gemini' : 'Off: assistant, pitch builder and split suggestions are disabled',
      fix: 'Set GEMINI_API_KEY (free tier) or AI_GATEWAY_API_KEY',
    },
    {
      name: 'AI search (vectors)',
      on: vectorsEnabled(),
      detail: vectorsEnabled() ? 'Chroma connected' : 'Off: team matching falls back to plain filters',
      fix: 'Set GEMINI_API_KEY plus CHROMA_API_KEY (or CHROMA_URL), CHROMA_TENANT, CHROMA_DATABASE',
    },
    {
      // Can't be read from env: Web Analytics is switched on in the Vercel dashboard
      name: 'Analytics',
      on: !!process.env.VERCEL,
      detail: process.env.VERCEL
        ? 'Vercel Web Analytics, after "Accept All". Check it is enabled in Vercel → Project → Analytics'
        : 'Off when not running on Vercel',
      fix: 'Deploy on Vercel and enable Web Analytics in the project dashboard',
    },
  ]

  return (
    <div className="container" style={{ padding: 'var(--space-2xl) var(--space-lg)' }}>
      <h1 style={{ marginBottom: 'var(--space-sm)' }}>Go-live status</h1>
      <p style={{ color: 'var(--cl-text-secondary)', marginBottom: 'var(--space-xl)' }}>
        What this deployment ({process.env.VERCEL_ENV || 'local'}) has switched on. Settings live in Vercel → Project → Settings → Environment Variables; redeploy after changing them.
      </p>
      <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ textAlign: 'left' }}>
            <th scope="col" style={{ padding: 'var(--space-sm)' }}>Feature</th>
            <th scope="col" style={{ padding: 'var(--space-sm)' }}>Status</th>
            <th scope="col" style={{ padding: 'var(--space-sm)' }}>Details</th>
          </tr>
        </thead>
        <tbody>
          {checks.map(c => (
            <tr key={c.name} style={{ borderTop: '1px solid var(--cl-border)', verticalAlign: 'top' }}>
              <td style={{ padding: 'var(--space-sm)', fontWeight: 600 }}>{c.name}</td>
              <td style={{ padding: 'var(--space-sm)' }}>
                <span className={`badge ${c.on ? 'badge--success' : 'badge--warning'}`}>{c.on ? 'On' : 'Off'}</span>
              </td>
              <td style={{ padding: 'var(--space-sm)' }}>
                {c.detail}
                {!c.on && <div style={{ color: 'var(--cl-text-secondary)', fontSize: '0.875rem', marginTop: 4 }}>To turn on: {c.fix}</div>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
