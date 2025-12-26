import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'AI Made For All',
  description: 'AI learning platform',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
