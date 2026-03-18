import type { Metadata, Viewport } from 'next'
import './globals.css'
import QueryProvider from '@/components/providers/QueryProvider'
import { AuthProvider } from '@/contexts/auth'
import { AccessibilityProvider } from '@/contexts/AccessibilityContext'
import { RouteFocusManager } from '@/components/layout/RouteFocusManager'
import { Toaster } from 'sonner'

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
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <QueryProvider>
          <AuthProvider>
            <AccessibilityProvider>
              <RouteFocusManager />
              <main id="main-content">
                {children}
              </main>
              <Toaster richColors closeButton position="top-center" />
            </AccessibilityProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  )
}
