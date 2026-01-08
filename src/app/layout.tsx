import type { Metadata, Viewport } from 'next'
import './globals.css'
import QueryProvider from '@/components/providers/QueryProvider'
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
        <QueryProvider>
          {children}
          <Toaster richColors closeButton position="top-center" />
        </QueryProvider>
      </body>
    </html>
  )
}
