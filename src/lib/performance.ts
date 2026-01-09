/**
 * Performance Monitoring Utility (Story 11.1)
 *
 * This module helps track and optimize Core Web Vitals:
 * - LCP (Largest Contentful Paint) < 2.5s
 * - FID (First Input Delay) < 100ms
 * - CLS (Cumulative Layout Shift) < 0.1
 *
 * Integrates with:
 * - Vercel Analytics for real-user metrics
 * - Lighthouse CI for automated testing
 * - Web Vitals library for measurement
 */

declare global {
  interface Window {
    gtag?: (command: string, action: string, params?: any) => void;
  }
}

/**
 * Configuration for performance targets (Story 11.1 - NFR1-NFR10)
 */
export const PERFORMANCE_TARGETS = {
  // Dashboard (SPA): First Contentful Paint (FCP)
  dashboard_fcp: {
    target: 2000, // 2 seconds
    nfr: 'NFR1',
    description: 'Dashboard (SPA): First Contentful Paint (FCP) < 2 seconds',
  },

  // Course Module: Time to Interactive (TTI)
  course_module_tti: {
    target: 2000, // 2 seconds
    nfr: 'NFR2',
    description: 'Course Module: Time to Interactive (TTI) < 2 seconds',
  },

  // Assessment Page: TTI
  assessment_tti: {
    target: 1500, // 1.5 seconds
    nfr: 'NFR3',
    description: 'Assessment Page: TTI < 1.5 seconds',
  },

  // Public Pages (SSR): Largest Contentful Paint (LCP)
  public_lcp: {
    target: 2000, // 2 seconds
    nfr: 'NFR4',
    description: 'Public Pages (SSR): Largest Contentful Paint (LCP) < 2 seconds',
  },

  // Course Catalog: First Contentful Paint (FCP)
  catalog_fcp: {
    target: 2000, // 2 seconds
    nfr: 'NFR5',
    description: 'Course Catalog: FCP < 2 seconds',
  },

  // Core Web Vitals (NFR6-NFR8)
  lcp: {
    target: 2500, // 2.5 seconds
    nfr: 'NFR6',
    description: 'LCP (Largest Contentful Paint) < 2.5 seconds',
  },

  fid: {
    target: 100, // 100 milliseconds
    nfr: 'NFR7',
    description: 'FID (First Input Delay) < 100 milliseconds',
  },

  cls: {
    target: 0.1,
    nfr: 'NFR8',
    description: 'CLS (Cumulative Layout Shift) < 0.1',
  },

  // Assessment submission response time
  assessment_submit: {
    target: 1500, // 1.5 seconds
    nfr: 'NFR9',
    description: 'Assessment submission response time < 1.5 seconds',
  },

  // Autosave performance
  autosave: {
    target: 0, // Does not impact typing
    nfr: 'NFR10',
    description: 'Autosave does not impact typing performance',
  },

  // CDN: Low latency globally
  cdn_latency: {
    target: 100, // 100ms from edge to user
    nfr: 'NFR29',
    description: 'Users worldwide experience low latency (NFR29)',
  },
};

/**
 * Report performance metrics
 * Usage: Call this in components after they mount
 */
export function reportPerformance(metricName: string, value: number) {
  if (typeof window !== 'undefined' && 'performance' in window) {
    // Send to analytics
    console.log(`Performance: ${metricName} = ${value}ms`);

    // In production, send to Vercel Analytics or similar
    if (window.gtag) {
      window.gtag('event', 'performance_metric', {
        metric_name: metricName,
        value: value,
      });
    }
  }
}

/**
 * Measure component render time
 */
export function measureRenderTime(componentName: string): () => void {
  const startTime = performance.now();

  return () => {
    const endTime = performance.now();
    const duration = endTime - startTime;
    reportPerformance(`component_render_${componentName}`, duration);
  };
}

/**
 * Bundle size optimization recommendations
 *
 * Strategies:
 * 1. Code splitting with dynamic imports (Next.js dynamic)
 * 2. Tree shaking (remove unused code)
 * 3. Minification (automatic with Next.js)
 * 4. Image optimization (WebP, lazy loading)
 * 5. Font optimization (next/font with subsets)
 * 6. Compression (gzip/brotli, enabled in next.config.js)
 */
export const BUNDLE_OPTIMIZATION = {
  max_initial_bundle: 200, // KB
  strategies: [
    'Code splitting with dynamic imports',
    'Tree shaking to remove unused code',
    'Image optimization with WebP format',
    'Font optimization with subsets',
    'Automatic minification',
    'Compression (gzip/brotli)',
  ],
};

/**
 * Database query optimization
 * See Story 9.10, Story 7.10 for index strategy
 */
export const DATABASE_OPTIMIZATION = {
  best_practices: [
    'Use indexes on frequently queried columns',
    'Use SELECT with specific columns (not SELECT *)',
    'Batch queries where possible',
    'Use Supabase connection pooling',
    'Cache frequently accessed data with React Query',
  ],
};

/**
 * React Query caching strategy (Story 11.1 - AR11)
 *
 * staleTime: Data considered fresh for 60 seconds
 * cacheTime: Data remains in cache for 5 minutes
 */
export const REACT_QUERY_CONFIG = {
  queries: {
    staleTime: 60 * 1000, // 60 seconds
    cacheTime: 5 * 60 * 1000, // 5 minutes
  },
};

/**
 * ISR (Incremental Static Regeneration) strategy
 * For public pages like course catalog
 *
 * Usage in page.tsx:
 * export const revalidate = 3600; // Revalidate every hour
 */
export const ISR_CONFIG = {
  course_pages_revalidate: 3600, // 1 hour
};

/**
 * Next.js Image optimization settings
 *
 * Automatically serves WebP to modern browsers
 * Falls back to JPEG for older browsers
 */
export const IMAGE_OPTIMIZATION = {
  formats: ['image/webp', 'image/avif'],
  lazy_loading: true,
  sizes: {
    thumbnail: '150px',
    small: '300px',
    medium: '600px',
    large: '1200px',
  },
};
