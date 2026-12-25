import { ImageResponse } from 'next/og'

// The preview picture shown when any CollabLance link is shared (WhatsApp,
// LinkedIn, X, Slack). A page can override it with its own opengraph-image.
export const alt = 'CollabLance — hire a freelancer team that already works together'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  return new ImageResponse(
    (
      <div style={{
        width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        padding: 80, background: '#312e81', color: '#ffffff',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 40, fontWeight: 700, color: '#c7d2fe' }}>
          {/* Same mark as the navbar logo (components/Icon/Icon.js "logo") */}
          <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#c7d2fe" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z" />
            <path d="M12 8v8M8 10v4M16 10v4" />
          </svg>
          CollabLance
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.1 }}>Hire a freelancer team that already works together</div>
          <div style={{ fontSize: 34, marginTop: 28, color: '#e0e7ff' }}>Designers, developers, writers · Paid only when you approve</div>
        </div>
        <div style={{ fontSize: 30, color: '#a5b4fc' }}>collablance.vercel.app</div>
      </div>
    ),
    size,
  )
}
