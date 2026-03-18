'use client';

import React from 'react';
import Link from 'next/link';

/**
 * Accessibility Statement Page (Story 10.11)
 * Public statement of accessibility commitment and compliance
 */
export default function AccessibilityStatementPage() {
  return (
    <main id="main-content" className="container mx-auto p-6 max-w-4xl">
      <h1 className="text-4xl font-bold mb-4">Accessibility Statement</h1>
      <p className="text-muted-foreground mb-8">
        Last updated: December 11, 2025
      </p>

      {/* Our Commitment */}
      <section className="mb-8 p-6 bg-card rounded-lg border">
        <h2 className="text-2xl font-semibold mb-4">Our Commitment</h2>
        <p className="mb-4">
          AI Made For All is committed to ensuring digital accessibility for all users, including those with
          disabilities. We strive to meet WCAG 2.1 Level AA standards and continuously work to improve the
          accessibility of our platform.
        </p>
        <p>
          We believe that education should be accessible to everyone, regardless of ability. This commitment
          extends to all aspects of our platform, from content delivery to assessment tools.
        </p>
      </section>

      {/* Conformance Status */}
      <section className="mb-8 p-6 bg-card rounded-lg border">
        <h2 className="text-2xl font-semibold mb-4">Conformance Status</h2>
        <div className="mb-4">
          <p className="font-medium mb-2">
            Status: <span className="text-green-600">Partially Conformant</span> with WCAG 2.1 Level AA
          </p>
          <p className="text-sm text-muted-foreground">
            Partially conformant means that some parts of the content do not fully conform to the accessibility standard.
          </p>
        </div>
        <div className="space-y-2">
          <p>
            <strong>Last Audit:</strong> December 11, 2025
          </p>
          <p>
            <strong>Standards Applied:</strong> Web Content Accessibility Guidelines (WCAG) 2.1 Level AA
          </p>
        </div>
      </section>

      {/* Accessible Features */}
      <section className="mb-8 p-6 bg-card rounded-lg border">
        <h2 className="text-2xl font-semibold mb-4">Accessible Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-muted rounded">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-green-700 font-bold" aria-hidden="true">✓</span>
              <h3 className="font-semibold">Keyboard Navigation</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Full keyboard support for all interactive elements
            </p>
          </div>

          <div className="p-4 bg-muted rounded">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-green-700 font-bold" aria-hidden="true">✓</span>
              <h3 className="font-semibold">Screen Reader Support</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              NVDA, JAWS, and VoiceOver tested
            </p>
          </div>

          <div className="p-4 bg-muted rounded">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-green-700 font-bold" aria-hidden="true">✓</span>
              <h3 className="font-semibold">Video Captions</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              All videos have synchronized captions and transcripts
            </p>
          </div>

          <div className="p-4 bg-muted rounded">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-green-700 font-bold" aria-hidden="true">✓</span>
              <h3 className="font-semibold">High Contrast Mode</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Enhanced visibility option for low vision users
            </p>
          </div>

          <div className="p-4 bg-muted rounded">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-green-700 font-bold" aria-hidden="true">✓</span>
              <h3 className="font-semibold">Dyslexia-Friendly</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Alternative font options and formatting
            </p>
          </div>

          <div className="p-4 bg-muted rounded">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-green-700 font-bold" aria-hidden="true">✓</span>
              <h3 className="font-semibold">Touch Target Sizing</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Minimum 44x44px targets for easy interaction
            </p>
          </div>

          <div className="p-4 bg-muted rounded">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-green-700 font-bold" aria-hidden="true">✓</span>
              <h3 className="font-semibold">Reduced Motion</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Respects motion preferences to prevent discomfort
            </p>
          </div>

          <div className="p-4 bg-muted rounded">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-green-700 font-bold" aria-hidden="true">✓</span>
              <h3 className="font-semibold">Form Accessibility</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Clear labels, error messages, and validation
            </p>
          </div>
        </div>

        <div className="mt-6">
          <Link
            href="/settings/accessibility"
            className="inline-block px-6 py-3 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
          >
            Adjust Accessibility Settings
          </Link>
        </div>
      </section>

      {/* Known Issues */}
      <section className="mb-8 p-6 bg-card rounded-lg border">
        <h2 className="text-2xl font-semibold mb-4">Known Issues</h2>
        <p className="mb-4">
          We are actively working to improve accessibility. Current known issues include:
        </p>
        <div className="space-y-4">
          <div className="p-4 bg-muted rounded">
            <h3 className="font-semibold mb-2">Video Player Caption Customization</h3>
            <p className="text-sm text-muted-foreground mb-2">
              Currently limited options for caption styling
            </p>
            <p className="text-sm">
              <strong>Expected Resolution:</strong> Q2 2025
            </p>
            <p className="text-sm">
              <strong>Workaround:</strong> Use OS-level caption settings
            </p>
          </div>

          <div className="p-4 bg-muted rounded">
            <h3 className="font-semibold mb-2">Third-Party Content</h3>
            <p className="text-sm text-muted-foreground mb-2">
              Some embedded content may have accessibility gaps
            </p>
            <p className="text-sm">
              <strong>Expected Resolution:</strong> Ongoing vendor collaboration
            </p>
          </div>
        </div>
      </section>

      {/* Feedback & Support */}
      <section className="mb-8 p-6 bg-card rounded-lg border">
        <h2 className="text-2xl font-semibold mb-4">Feedback & Support</h2>
        <p className="mb-4">
          We welcome feedback on platform accessibility. If you encounter any barriers, please contact us:
        </p>
        <div className="space-y-3">
          <p>
            <strong>Email:</strong>{' '}
            <a href="mailto:accessibility@ai-made-for-all.com" className="text-primary underline hover:no-underline">
              accessibility@ai-made-for-all.com
            </a>
          </p>
          <p>
            <strong>Response Time:</strong> We aim to respond within 2 business days
          </p>
        </div>
        <div className="mt-6">
          <Link
            href="/contact?subject=accessibility"
            className="inline-block px-6 py-3 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/90"
          >
            Report Accessibility Issue
          </Link>
        </div>
      </section>

      {/* Third-Party Content */}
      <section className="mb-8 p-6 bg-card rounded-lg border">
        <h2 className="text-2xl font-semibold mb-4">Third-Party Content</h2>
        <p>
          Some content (e.g., embedded videos, third-party integrations) may not be fully under our control.
          We work with vendors to ensure accessibility compliance and actively seek accessible alternatives
          when available.
        </p>
      </section>

      {/* Testing & Compatibility */}
      <section className="mb-8 p-6 bg-card rounded-lg border">
        <h2 className="text-2xl font-semibold mb-4">Testing & Compatibility</h2>

        <div className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Browser Support</h3>
            <ul className="list-disc list-inside text-sm space-y-1">
              <li>Chrome ≥ 100</li>
              <li>Edge ≥ 100</li>
              <li>Safari ≥ 14</li>
              <li>Firefox ≥ 100</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Screen Readers Tested</h3>
            <ul className="list-disc list-inside text-sm space-y-1">
              <li>NVDA (Windows)</li>
              <li>JAWS (Windows)</li>
              <li>VoiceOver (macOS/iOS)</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Mobile Support</h3>
            <ul className="list-disc list-inside text-sm space-y-1">
              <li>iOS ≥ 14</li>
              <li>Android ≥ 10</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Technical Approach */}
      <section className="mb-8 p-6 bg-card rounded-lg border">
        <h2 className="text-2xl font-semibold mb-4">Technical Approach</h2>
        <p className="mb-4">
          Our accessibility implementation follows industry best practices:
        </p>
        <ul className="list-disc list-inside space-y-2">
          <li>Semantic HTML5 structure with proper heading hierarchy</li>
          <li>ARIA attributes for custom components and dynamic content</li>
          <li>Keyboard navigation with visible focus indicators</li>
          <li>Color contrast ratios meeting WCAG AA standards</li>
          <li>Responsive design with mobile accessibility considerations</li>
          <li>Automated testing with axe-core, Pa11y, and Lighthouse CI</li>
          <li>Manual testing with screen readers and keyboard-only navigation</li>
        </ul>
      </section>

      {/* Contact Information */}
      <section className="p-6 bg-primary/10 rounded-lg border border-primary/20">
        <h2 className="text-xl font-semibold mb-3">Questions or Concerns?</h2>
        <p className="mb-4">
          If you have questions about our accessibility efforts or need assistance, we're here to help.
        </p>
        <p className="text-sm text-muted-foreground">
          This statement was created on December 11, 2025, and is reviewed quarterly to ensure accuracy.
        </p>
      </section>
    </main>
  );
}
