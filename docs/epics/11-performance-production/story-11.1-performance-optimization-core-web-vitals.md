# Story 11.1: Performance Optimization & Core Web Vitals

**Epic:** Epic 11 - Performance & Production Readiness

As a **developer**,
I want **the platform to meet performance targets and Core Web Vitals**,
So that **users have fast, responsive experiences across all devices**.

**Acceptance Criteria:**

**Given** The platform is built and deployed
**When** I measure performance metrics
**Then** All targets are met (NFR1-NFR10):

**Page Load Performance Targets:**
- ✅ Dashboard (SPA): First Contentful Paint (FCP) < 2 seconds (NFR1)
- ✅ Course Module: Time to Interactive (TTI) < 2 seconds (NFR2)
- ✅ Assessment Page: TTI < 1.5 seconds (NFR3)
- ✅ Public Pages (SSR): Largest Contentful Paint (LCP) < 2 seconds (NFR4)
- ✅ Course Catalog: FCP < 2 seconds (NFR5)

**Core Web Vitals (NFR6-NFR8):**
- ✅ LCP (Largest Contentful Paint) < 2.5 seconds
- ✅ FID (First Input Delay) < 100 milliseconds
- ✅ CLS (Cumulative Layout Shift) < 0.1

**Specific Targets:**
- ✅ Assessment submission response time < 1.5 seconds (NFR9)
- ✅ Autosave does not impact typing performance (NFR10)

**Performance Optimization Techniques (AR14):**

**1. Code Splitting & Lazy Loading:**
```javascript
// Next.js dynamic imports
import dynamic from 'next/dynamic';

const VideoPlayer = dynamic(() => import('@/components/VideoPlayer'), {
  loading: () => <Skeleton />,
  ssr: false, // Client-side only
});

const CertificatePDF = dynamic(() => import('@/components/CertificatePDF'), {
  ssr: false,
});
```

**2. Image Optimization:**
```javascript
// Use Next.js Image component
import Image from 'next/image';

<Image
  src="/course-thumbnail.jpg"
  alt="Course Thumbnail"
  width={400}
  height={300}
  loading="lazy"
  quality={80}
/>
```

**3. Font Optimization:**
```javascript
// next.config.js
module.exports = {
  optimizeFonts: true,
};

// Use next/font for automatic font optimization
import { Inter } from 'next/font/google';
const inter = Inter({ subsets: ['latin'] });
```

**4. Bundle Size Optimization:**
- Tree shaking (remove unused code)
- Analyze bundle with `@next/bundle-analyzer`
- Keep bundle size < 200 KB (initial load)
- Split vendor libraries (React, React Query, etc.)

**5. Database Query Optimization:**
- Use indexes (see Story 9.10, Story 7.10)
- Use `SELECT` with specific columns (not `SELECT *`)
- Batch queries where possible
- Use Supabase connection pooling

**6. React Query Caching (AR11):**
```javascript
// staleTime: Data considered fresh for 60 seconds
const { data } = useQuery({
  queryKey: ['user', 'analytics'],
  queryFn: fetchUserAnalytics,
  staleTime: 60 * 1000, // 60 seconds
  cacheTime: 5 * 60 * 1000, // 5 minutes
});
```

**7. Next.js Caching for Public Pages:**
```javascript
// app/courses/[slug]/page.tsx
export const revalidate = 3600; // ISR: Revalidate every hour

export async function generateStaticParams() {
  // Pre-render course pages at build time
  const courses = await getCourses();
  return courses.map((course) => ({ slug: course.slug }));
}
```

**And** Performance monitoring:
- Lighthouse CI in GitHub Actions (min score 90)
- Vercel Analytics tracks real-user Core Web Vitals
- Alerts trigger if metrics degrade below thresholds

---

## Technical Implementation Overview

**Note:** This story implements backend/infrastructure enhancements for production readiness rather than user-facing UI components.

**Key Technical Aspects:**
- Code splitting and lazy loading using Next.js dynamic imports to reduce initial bundle size
- Image and font optimization through Next.js built-in optimization features
- Database query optimization with proper indexing and connection pooling via Supabase
- React Query caching strategy with configurable staleTime and cacheTime for reduced API calls
- Next.js ISR (Incremental Static Regeneration) for public pages with hourly revalidation
- Bundle analysis and tree shaking to maintain < 200KB initial load target

**Integration Points:**
- Frontend users experience faster page loads (FCP < 2s, TTI < 2s) across all devices
- Improved perceived performance through skeleton loading states during dynamic imports
- Real-time performance monitoring visible through Vercel Analytics dashboard
- Lighthouse CI scores displayed in pull requests for developer visibility
- Assessment submissions respond within 1.5 seconds without impacting user typing experience

---

## Recent Progress & Status (2026-03-20)

- ✅ **Fixed API Failures (400, 406)**: Refactored `useUser` and `useStudentProfile` hooks to use `.maybeSingle()` instead of `.single()`.
- ✅ **Optimized Dashboard Performance**: 
  - Enabled `swcMinify: true` in `next.config.js`.
  - Implemented `dynamicImport` (lazy loading) for heavy widgets.
- ✅ **Improved Local Testing Setup**: 
  - Fixed connectivity by updating the `npm run dev` script to bind to all interfaces instead of just `127.0.0.1`.
- 🔄 **Verification In-Progress**: Pending overall verify.
