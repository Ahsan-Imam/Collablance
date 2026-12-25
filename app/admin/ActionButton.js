'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

// askReason: prompt for a written reason (sent as { reason }) instead of a yes/no confirm
export default function ActionButton({ url, label, confirmText, askReason = false, body = {} }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const run = async () => {
    let reason
    if (askReason) {
      reason = prompt(confirmText)
      if (!reason?.trim()) return
    } else if (!confirm(confirmText)) return
    setBusy(true)
    setError('')
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...body, reason }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      router.refresh()
    } catch (err) {
      setError(err.message || 'Failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button type="button" className="btn btn--secondary btn--sm" disabled={busy} onClick={run}>{label}</button>
      {error && <span role="alert" style={{ color: 'var(--cl-error)', fontSize: '0.8125rem' }}>{error}</span>}
    </>
  )
}
