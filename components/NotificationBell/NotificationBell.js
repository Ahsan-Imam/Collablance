'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Icon from '@/components/Icon/Icon'
import './NotificationBell.css'

const timeAgo = (iso) => {
  const mins = Math.round((Date.now() - new Date(iso)) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  if (mins < 1440) return `${Math.round(mins / 60)}h ago`
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

// Navbar bell: unread count, and a panel of the latest 20. Opening it marks them read.
export default function NotificationBell() {
  const [items, setItems] = useState([])
  const [unread, setUnread] = useState(0)
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const pathname = usePathname()

  // Refetch on navigation, like the inbox badge (the panel closes when a link in it is clicked)
  useEffect(() => {
    fetch('/api/notifications')
      .then(r => (r.ok ? r.json() : null))
      .then(json => { if (json) { setItems(json.data || []); setUnread(json.unread || 0) } })
      .catch(() => {})
  }, [pathname])

  // Close on outside click or Esc
  useEffect(() => {
    if (!open) return
    const onClick = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onClick); document.removeEventListener('keydown', onKey) }
  }, [open])

  const toggle = () => {
    const next = !open
    setOpen(next)
    if (next && unread > 0) {
      setUnread(0)
      fetch('/api/notifications', { method: 'PATCH' }).catch(() => {})
    }
  }

  return (
    <div className="notif" ref={ref}>
      <button
        type="button"
        className="notif__button"
        onClick={toggle}
        aria-expanded={open}
        aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
        id="nav-notifications"
      >
        <Icon name="bell" size={20} />
        {unread > 0 && <span className="notif__count" aria-hidden="true">{unread > 9 ? '9+' : unread}</span>}
      </button>

      {open && (
        <div className="notif__panel" role="region" aria-label="Notifications">
          <div className="notif__head">Notifications</div>
          {items.length === 0 ? (
            <p className="notif__empty">Nothing yet. Proposals, milestones and invites will show up here.</p>
          ) : (
            <ul className="notif__list">
              {items.map(n => (
                <li key={n.id}>
                  <Link href={n.link || '/inbox'} onClick={() => setOpen(false)} className={`notif__item ${n.read_at ? '' : 'notif__item--unread'}`}>
                    <span className="notif__title">{n.title}</span>
                    {n.body && <span className="notif__body">{n.body}</span>}
                    <span className="notif__time">{timeAgo(n.created_at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
