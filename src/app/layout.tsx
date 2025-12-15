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
        <script
          dangerouslySetInnerHTML={{
            __html: `
              var ua = navigator.userAgent;
              if (ua.indexOf('MSIE') > -1 || ua.indexOf('Trident/') > -1) {
                // Internet Explorer - show minimal error page
                document.documentElement.innerHTML = '<html><body style="font-family: Arial, sans-serif; padding: 20px; background-color: #fee;"><h1>Browser Not Supported</h1><p>Internet Explorer is no longer supported.</p><p>Please download a modern browser:</p><ul><li><a href="https://www.google.com/chrome/">Google Chrome</a></li><li><a href="https://www.mozilla.org/firefox/">Mozilla Firefox</a></li><li><a href="https://www.microsoft.com/edge/">Microsoft Edge</a></li><li><a href="https://www.apple.com/safari/">Apple Safari</a></li></ul></body></html>';
              }
            `,
          }}
        />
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
