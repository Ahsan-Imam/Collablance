'use client'

import { useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Icon from '@/components/Icon/Icon'
import { REPORT_REASONS } from '@/lib/reports'
import './ReportButton.css'

// "Report" link + dialog. targetType: 'user' | 'team' | 'project'.
// Logged-out visitors are sent to log in first.
export default function ReportButton({ targetType, targetId, loggedIn = true }) {
  const ref = useRef(null)
  const router = useRouter()
  const pathname = usePathname()
  const [reason, setReason] = useState('')
  const [details, setDetails] = useState('')
  const [state, setState] = useState({ busy: false, error: '', done: false })

  const openDialog = () => {
    if (!loggedIn) { router.push(`/auth/login?redirect=${encodeURIComponent(pathname)}`); return }
    setState({ busy: false, error: '', done: false })
    ref.current.showModal()
  }
  const close = () => ref.current.close()

  const submit = async (e) => {
    e.preventDefault()
    setState({ busy: true, error: '', done: false })
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target_type: targetType, target_id: targetId, reason, details }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      setState({ busy: false, error: '', done: true })
      setReason(''); setDetails('')
    } catch (err) {
      setState({ busy: false, error: err.message || 'Couldn’t send the report', done: false })
    }
  }

  return (
    <>
      <button type="button" className="report-link" onClick={openDialog}>
        <Icon name="flag" size={14} /> Report
      </button>
      <dialog ref={ref} className="report-dialog" aria-labelledby={`report-title-${targetId}`}
        onClick={(e) => { if (e.target === e.currentTarget) close() }}>
        <div className="report-dialog__body">
          {state.done ? (
            <>
              <h2 id={`report-title-${targetId}`} className="report-dialog__title">Thanks, we got your report</h2>
              <p className="report-dialog__note">The CollabLance team will review it. We don’t tell the person who reported them.</p>
              <button type="button" className="btn btn--primary" onClick={close}>Close</button>
            </>
          ) : (
            <form onSubmit={submit}>
              <h2 id={`report-title-${targetId}`} className="report-dialog__title">Report this {targetType === 'user' ? 'person' : targetType}</h2>
              <p className="report-dialog__note">Only CollabLance admins see reports.</p>
              <fieldset className="report-dialog__reasons">
                <legend className="sr-only">Reason</legend>
                {Object.entries(REPORT_REASONS).map(([key, label]) => (
                  <label key={key} className="report-dialog__reason">
                    <input type="radio" name="reason" value={key} checked={reason === key} onChange={() => setReason(key)} required />
                    {label}
                  </label>
                ))}
              </fieldset>
              <label className="report-dialog__label" htmlFor={`report-details-${targetId}`}>
                Details {reason === 'other' ? '' : '(optional)'}
              </label>
              <textarea id={`report-details-${targetId}`} className="input" rows={3} maxLength={1000}
                value={details} onChange={(e) => setDetails(e.target.value)} required={reason === 'other'} />
              {state.error && <p className="report-dialog__error" role="alert">{state.error}</p>}
              <div className="report-dialog__actions">
                <button type="button" className="btn btn--secondary" onClick={close} disabled={state.busy}>Cancel</button>
                <button type="submit" className="btn btn--primary" disabled={state.busy || !reason}>
                  {state.busy ? 'Sending…' : 'Send report'}
                </button>
              </div>
            </form>
          )}
        </div>
      </dialog>
    </>
  )
}
