/**
 * Browser Detection Component
 * Story 11.9: Browser Compatibility & Polyfills
 *
 * Detects unsupported browsers (Internet Explorer) and displays a warning
 * Also detects outdated browsers and recommends updates
 */

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface BrowserInfo {
  name: string;
  version: string;
  isSupported: boolean;
  isIE: boolean;
  isOutdated: boolean;
}

/**
 * Detect browser type, version, and support status
 */
function detectBrowser(): BrowserInfo {
  const ua = navigator.userAgent;

  // Internet Explorer detection
  const isIE = ua.indexOf('MSIE') > -1 || ua.indexOf('Trident/') > -1;

  if (isIE) {
    const version = ua.match(/MSIE (\d+)/) || ua.match(/rv:(\d+)/);
    return {
      name: 'Internet Explorer',
      version: version ? version[1] : 'Unknown',
      isSupported: false,
      isIE: true,
      isOutdated: true,
    };
  }

  // Chrome detection
  const chromeMatch = ua.match(/Chrome\/(\d+)/);
  if (chromeMatch && !ua.includes('Chromium')) {
    const version = parseInt(chromeMatch[1]);
    return {
      name: 'Chrome',
      version: version.toString(),
      isSupported: version >= 100,
      isIE: false,
      isOutdated: version < 100,
    };
  }

  // Firefox detection
  const firefoxMatch = ua.match(/Firefox\/(\d+)/);
  if (firefoxMatch) {
    const version = parseInt(firefoxMatch[1]);
    return {
      name: 'Firefox',
      version: version.toString(),
      isSupported: version >= 100,
      isIE: false,
      isOutdated: version < 100,
    };
  }

  // Safari detection (before Edge to avoid false positives)
  if (ua.includes('Safari') && !ua.includes('Chrome') && !ua.includes('Chromium')) {
    const safariMatch = ua.match(/Version\/(\d+)/);
    const version = safariMatch ? parseInt(safariMatch[1]) : 14;
    return {
      name: 'Safari',
      version: version.toString(),
      isSupported: version >= 14,
      isIE: false,
      isOutdated: version < 14,
    };
  }

  // Edge detection (Chromium-based)
  const edgeMatch = ua.match(/Edg[e|A]\/(\d+)/);
  if (edgeMatch) {
    const version = parseInt(edgeMatch[1]);
    return {
      name: 'Edge',
      version: version.toString(),
      isSupported: version >= 100,
      isIE: false,
      isOutdated: version < 100,
    };
  }

  // Default: assume modern browser
  return {
    name: 'Unknown',
    version: 'Unknown',
    isSupported: true,
    isIE: false,
    isOutdated: false,
  };
}

/**
 * Browser Detection Warning Component
 */
export function BrowserDetection() {
  const [browser, setBrowser] = useState<BrowserInfo | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // Only run on client side
    const detectedBrowser = detectBrowser();
    setBrowser(detectedBrowser);

    // Check localStorage to see if user dismissed warning
    const isDismissed = localStorage.getItem('browser-warning-dismissed');
    if (isDismissed) {
      setDismissed(true);
    }
  }, []);

  if (!browser || dismissed) {
    return null;
  }

  // Unsupported browser (Internet Explorer)
  if (!browser.isSupported && browser.isIE) {
    return (
      <div
        role="alert"
        aria-live="polite"
        className="fixed top-0 left-0 right-0 z-50 bg-red-50 border-b-4 border-red-500 p-4"
      >
        <div className="max-w-4xl mx-auto">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h2 className="text-lg font-bold text-red-900 mb-2">
                Browser Update Required
              </h2>
              <p className="text-red-800 mb-4">
                Internet Explorer is no longer supported. Please update to a modern browser
                for the best experience.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="https://www.google.com/chrome/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
                >
                  Download Chrome
                </a>
                <a
                  href="https://www.mozilla.org/firefox/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
                >
                  Download Firefox
                </a>
                <a
                  href="https://www.microsoft.com/edge/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
                >
                  Download Edge
                </a>
                <Link
                  href="/docs/browser-support"
                  className="inline-block px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
                >
                  Learn More
                </Link>
              </div>
            </div>
            <button
              onClick={() => {
                setDismissed(true);
                localStorage.setItem('browser-warning-dismissed', 'true');
              }}
              aria-label="Dismiss browser warning"
              className="ml-4 text-red-500 hover:text-red-700 text-2xl font-bold"
            >
              ×
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Outdated but supported browser
  if (browser.isOutdated && !browser.isIE) {
    return (
      <div
        role="alert"
        aria-live="polite"
        className="fixed top-0 left-0 right-0 z-50 bg-yellow-50 border-b-4 border-yellow-500 p-4"
      >
        <div className="max-w-4xl mx-auto">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h2 className="text-lg font-bold text-yellow-900 mb-2">
                Browser Update Recommended
              </h2>
              <p className="text-yellow-800 mb-4">
                You are using {browser.name} {browser.version}. Updating to a newer version
                will improve performance and security. Some features may not work optimally.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href={getBrowserUpdateUrl(browser.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700 transition"
                >
                  Update {browser.name}
                </a>
                <button
                  onClick={() => {
                    setDismissed(true);
                    localStorage.setItem('browser-warning-dismissed', 'true');
                  }}
                  className="inline-block px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500 transition"
                >
                  Continue Anyway
                </button>
              </div>
            </div>
            <button
              onClick={() => {
                setDismissed(true);
                localStorage.setItem('browser-warning-dismissed', 'true');
              }}
              aria-label="Dismiss browser warning"
              className="ml-4 text-yellow-500 hover:text-yellow-700 text-2xl font-bold"
            >
              ×
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

/**
 * Get browser update URL
 */
function getBrowserUpdateUrl(browserName: string): string {
  const urls: Record<string, string> = {
    Chrome: 'https://www.google.com/chrome/',
    Firefox: 'https://www.mozilla.org/firefox/',
    Safari: 'https://www.apple.com/safari/',
    Edge: 'https://www.microsoft.com/edge/',
  };

  return urls[browserName] || 'https://browsehappy.com/';
}

/**
 * Hook to check browser support programmatically
 */
export function useBrowserSupport() {
  const [browser, setBrowser] = useState<BrowserInfo | null>(null);

  useEffect(() => {
    setBrowser(detectBrowser());
  }, []);

  return {
    browser,
    isSupported: browser?.isSupported ?? true,
    isIE: browser?.isIE ?? false,
    isOutdated: browser?.isOutdated ?? false,
    browserName: browser?.name ?? 'Unknown',
    browserVersion: browser?.version ?? 'Unknown',
  };
}
