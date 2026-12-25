'use client'

import { useEffect, useRef } from 'react'
import Icon from '@/components/Icon/Icon'
import './LogoutDialog.css'

// Native <dialog>: showModal() gives focus trapping, Esc and the backdrop for free.
// The first button ("Stay logged in") gets focus, so Enter never logs out by accident.
export default function LogoutDialog({ open, email, role, busy, error, onCancel, onConfirm }) {
  const ref = useRef(null)

  useEffect(() => {
    const d = ref.current
    if (open && !d.open) d.showModal()
    else if (!open && d.open) d.close()
  }, [open])

  const cancel = () => { if (!busy) onCancel() }

  return (
    <dialog
      ref={ref}
      className="logout-dialog"
      aria-labelledby="logout-dialog-title"
      onCancel={(e) => { e.preventDefault(); cancel() }}
      onClick={(e) => { if (e.target === e.currentTarget) cancel() }}
    >
      <div className="logout-dialog__body">
        <Icon name="logo" size={32} className="logout-dialog__icon" />
        <h2 id="logout-dialog-title" className="logout-dialog__title">Log out of CollabLance?</h2>
        {email && (
          <p className="logout-dialog__who">
            You&apos;re logged in as <strong>{email}</strong>
            {role && <> · {role === 'client' ? 'Client' : 'Freelancer'}</>}
          </p>
        )}
        {error && <p className="logout-dialog__error" role="alert">{error}</p>}
        <div className="logout-dialog__actions">
          <button type="button" className="btn btn--secondary" onClick={cancel} disabled={busy} id="logout-cancel">
            Stay logged in
          </button>
          <button type="button" className="btn btn--primary" onClick={() => onConfirm('local')} disabled={busy} id="logout-confirm">
            {busy ? 'Logging out…' : 'Log out'}
          </button>
        </div>
        <button type="button" className="logout-dialog__all" onClick={() => onConfirm('global')} disabled={busy} id="logout-all">
          Log out of all devices
        </button>
      </div>
    </dialog>
  )
}
