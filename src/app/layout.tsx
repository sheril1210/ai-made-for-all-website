import type { Metadata } from 'next'
import './globals.css'
import { AccessibilityProvider } from '@/contexts/AccessibilityContext'

export const metadata: Metadata = {
  title: 'AI Made For All',
  description: 'Making AI accessible for everyone',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <AccessibilityProvider>
          {children}
        </AccessibilityProvider>
      </body>
    </html>
  )
}
