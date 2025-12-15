import type { Metadata, Viewport } from 'next'
import './globals.css'
import { AccessibilityProvider } from '@/contexts/AccessibilityContext'
import { BrowserDetection } from '@/components/BrowserDetection'

export const metadata: Metadata = {
  title: 'AI Made For All',
  description: 'Making AI accessible for everyone',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        {/* Story 11.9: Browser compatibility detection (prevents IE from loading full app) */}
        {/* Browser compatibility: detection and warnings handled by the client-side `BrowserDetection` component. */}
      </head>
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {/* Story 11.9: Browser detection warning for outdated browsers */}
        <BrowserDetection />
        <AccessibilityProvider>
          <main id="main-content">
            {children}
          </main>
        </AccessibilityProvider>
      </body>
    </html>
  )
}
