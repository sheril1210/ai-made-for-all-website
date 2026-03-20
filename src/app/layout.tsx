import type { Metadata, Viewport } from 'next'
import { Inter, Atkinson_Hyperlegible } from 'next/font/google';
import './globals.css'
import QueryProvider from '@/components/providers/QueryProvider'
import { AuthProvider } from '@/contexts/auth'
import { AccessibilityProvider } from '@/contexts/AccessibilityContext'
import { RouteFocusManager } from '@/components/layout/RouteFocusManager'
import { Toaster } from 'sonner'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/next'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const atkinson = Atkinson_Hyperlegible({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-atkinson',
  display: 'swap',
});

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
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${atkinson.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{
          __html: `
            var ua = navigator.userAgent;
            if (ua.indexOf('MSIE') > -1 || ua.indexOf('Trident/') > -1) {
              alert('Internet Explorer is not supported. Please use Chrome, Edge, Safari, or Firefox.');
            }
          `
        }} />
      </head>
      <body suppressHydrationWarning className="font-sans">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <QueryProvider>
          <AuthProvider>
            <AccessibilityProvider>
              <RouteFocusManager />
              <div id="main-content">
                {children}
              </div>
              <Toaster richColors closeButton position="top-center" />
              {/* <Analytics />
              <SpeedInsights /> */}
            </AccessibilityProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  )
}
