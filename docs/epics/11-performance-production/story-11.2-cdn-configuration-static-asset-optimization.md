# Story 11.2: CDN Configuration & Static Asset Optimization

**Epic:** Epic 11 - Performance & Production Readiness

As a **developer**,
I want **static assets served via CDN for fast global delivery**,
So that **users worldwide experience low latency** (NFR29).

**Acceptance Criteria:**

**Given** The platform uses Vercel for deployment
**When** Static assets are deployed
**Then** Vercel Edge Network (CDN) serves all static assets:

**Assets Served via CDN:**
- ✅ JavaScript bundles (`.js`, `.mjs`)
- ✅ CSS files (`.css`)
- ✅ Images (`.jpg`, `.png`, `.webp`, `.svg`)
- ✅ Fonts (`.woff`, `.woff2`)
- ✅ Public files in `/public` directory

**Cache-Control Headers:**
```javascript
// next.config.js
module.exports = {
  async headers() {
    return [
      {
        source: '/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable', // 1 year
          },
        ],
      },
      {
        source: '/:path*.jpg',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400', // 1 day
          },
        ],
      },
    ];
  },
};
```

**And** Supabase Storage for user-uploaded content:
- Videos: `course-videos` bucket
- Certificates: `certificates` bucket
- Assessments: `assessment-submissions` bucket
- Lesson Plans: `lesson-plans` bucket

**And** Supabase Storage CDN caching:
- Supabase automatically serves storage via CDN
- Custom domain for storage (optional): `cdn.ai-made-for-all.com`

**And** Image formats:
- Use WebP for modern browsers (smaller file sizes)
- Fallback to JPEG for older browsers
- Use `<picture>` element for responsive images

---

## Technical Implementation Overview

**Note:** This story implements backend/infrastructure enhancements for production readiness rather than user-facing UI components.

**Key Technical Aspects:**
- Vercel Edge Network automatically serves static assets from globally distributed edge nodes
- Custom Cache-Control headers configured for immutable static assets (1 year) and images (1 day)
- Supabase Storage integration with built-in CDN caching for user-uploaded content
- Next.js automatic static file optimization and compression (gzip/brotli)
- WebP image format support with JPEG fallbacks for maximum compression
- Separate bucket structure for different content types (videos, certificates, assessments, lesson plans)

**Integration Points:**
- Users worldwide experience low-latency asset delivery regardless of geographic location
- Faster initial page loads due to cached JavaScript, CSS, and image assets
- Reduced bandwidth costs through efficient caching and compression strategies
- Improved Core Web Vitals (LCP) through optimized image delivery
- Seamless user experience when accessing uploaded content (videos, certificates) via CDN-accelerated URLs

---
