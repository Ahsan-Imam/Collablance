import Icon from '@/components/Icon/Icon'

const LABELS = {
  email_verified: { text: 'Email verified', title: 'Confirmed their email address' },
  payouts_ready: { text: 'Payouts set up', title: 'Has a Razorpay payout account for getting paid' },
  payment_verified: { text: 'Payment verified', title: 'Has paid for at least one milestone on CollabLance' },
}

// Small verified badges. Server or client. `badges` comes from lib/trust.js.
export default function TrustBadges({ badges, size = 'md' }) {
  const on = Object.keys(LABELS).filter((k) => badges?.[k])
  if (!on.length) return null
  return (
    <span style={{ display: 'inline-flex', flexWrap: 'wrap', gap: 6 }}>
      {on.map((k) => (
        <span key={k} className="badge badge--success" title={LABELS[k].title}
          style={size === 'sm' ? { fontSize: '0.7rem' } : undefined}>
          <Icon name="shield" size={size === 'sm' ? 11 : 13} /> {LABELS[k].text}
        </span>
      ))}
    </span>
  )
}
