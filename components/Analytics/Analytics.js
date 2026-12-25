'use client'

import { useEffect, useState } from 'react'
import { Analytics as VercelAnalytics } from '@vercel/analytics/next'

// Vercel Web Analytics (cookieless, privacy-friendly). Loads only after the
// visitor chose "Accept All" in the cookie banner, matching the cookie policy.
export default function Analytics() {
  const [allowed, setAllowed] = useState(false)

  useEffect(() => {
    const check = () => {
      try { setAllowed(JSON.parse(localStorage.getItem('cl_cookie_consent'))?.level === 'all') } catch {}
    }
    check()
    window.addEventListener('cookie-consent-granted', check)
    return () => window.removeEventListener('cookie-consent-granted', check)
  }, [])

  return allowed ? <VercelAnalytics /> : null
}
