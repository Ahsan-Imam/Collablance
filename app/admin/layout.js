import Link from 'next/link'

export const metadata = { title: 'Admin — CollabLance', robots: { index: false } }

// Navigation only. Each page checks for a platform admin itself.
export default function AdminLayout({ children }) {
  return (
    <>
      <nav aria-label="Admin" className="container" style={{ display: 'flex', gap: 'var(--space-lg)', padding: 'var(--space-lg) var(--space-lg) 0' }}>
        <Link href="/admin">Disputes and money</Link>
        <Link href="/admin/projects">Projects</Link>
        <Link href="/admin/users">Users</Link>
        <Link href="/admin/reports">Reports</Link>
        <Link href="/admin/status">Go-live status</Link>
      </nav>
      {children}
    </>
  )
}
