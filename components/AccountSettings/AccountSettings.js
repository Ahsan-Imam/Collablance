'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import '@/components/ReportButton/ReportButton.css'

// Profile page card: download your data, delete your account (DPDPA rights).
export default function AccountSettings() {
  const ref = useRef(null)
  const router = useRouter()
  const [typed, setTyped] = useState('')
  const [state, setState] = useState({ busy: false, error: '' })

  const remove = async (e) => {
    e.preventDefault()
    setState({ busy: true, error: '' })
    try {
      const res = await fetch('/api/account', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirm: typed }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      await createClient().auth.signOut().catch(() => {})
      router.push('/')
      router.refresh()
    } catch (err) {
      setState({ busy: false, error: err.message || 'Couldn’t delete your account' })
    }
  }

  return (
    <div className="card" style={{ padding: 'var(--space-lg)', marginTop: 'var(--space-xl)' }} id="account-settings">
      <h2 style={{ fontSize: '1.125rem', marginBottom: 'var(--space-xs)' }}>Your data and account</h2>
      <p style={{ color: 'var(--cl-text-secondary)', fontSize: '0.875rem', marginBottom: 'var(--space-md)' }}>
        Download a copy of everything CollabLance holds about you, or delete your account.
      </p>
      <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
        <a href="/api/account" className="btn btn--secondary" download id="account-download">Download my data</a>
        <button type="button" className="btn btn--danger" onClick={() => { setTyped(''); setState({ busy: false, error: '' }); ref.current.showModal() }} id="account-delete">
          Delete account
        </button>
      </div>

      <dialog ref={ref} className="report-dialog" aria-labelledby="delete-account-title"
        onClick={(e) => { if (e.target === e.currentTarget && !state.busy) ref.current.close() }}>
        <form className="report-dialog__body" onSubmit={remove}>
          <h2 id="delete-account-title" className="report-dialog__title">Delete your account?</h2>
          <ul style={{ paddingLeft: '1.25rem', fontSize: '0.9375rem', display: 'grid', gap: 4 }}>
            <li>Your profile is wiped and you leave all your teams.</li>
            <li>You can&apos;t log in again with this email.</li>
            <li>Projects, signed contracts and payments you were part of stay on record for the other side, as our privacy policy explains, under &ldquo;Deleted user&rdquo;.</li>
          </ul>
          <p className="report-dialog__note">You can&apos;t delete while you have open projects or your team is mid-project.</p>
          <label className="report-dialog__label" htmlFor="delete-confirm">Type DELETE to confirm</label>
          <input id="delete-confirm" className="input" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
          {state.error && <p className="report-dialog__error" role="alert">{state.error}</p>}
          <div className="report-dialog__actions">
            <button type="button" className="btn btn--secondary" onClick={() => ref.current.close()} disabled={state.busy}>Keep my account</button>
            <button type="submit" className="btn btn--danger" disabled={state.busy || typed !== 'DELETE'}>
              {state.busy ? 'Deleting…' : 'Delete account'}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  )
}
