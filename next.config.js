/** @type {import('next').NextConfig} */

// Comprehensive security headers
const cspHeader = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline' https://vercel.live https://*.sentry.io;
  style-src 'self' 'unsafe-inline' blob:;
  img-src 'self' blob: data: https:;
  font-src 'self' data:;
  connect-src 'self' https://*.supabase.co https://*.sentry.io https://vercel.live wss:;
  media-src 'self' https:;
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'none';
`;

const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  eslint: {
    ignoreDuringBuilds: true,
  },

  // Story 11.9: Browser Compatibility & Polyfills
  // Transpilation configuration for browser support (NFR49, NFR50)
  swcMinify: false, // Use SWC for fast transpilation
  transpilePackages: ['bad-words', 'isomorphic-dompurify'],

  // Story 11.1: Performance Optimization & Core Web Vitals
  // Optimize fonts automatically
  optimizeFonts: true,

  // Fix for isomorphic-dompurify CSS file issue in Vercel builds
  webpack: (config, { isServer }) => {
    if (isServer) {
      // Prevent filesystem access during build
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
      };

      // Ignore CSS file imports from isomorphic-dompurify
      config.module = config.module || {};
      config.module.rules = config.module.rules || [];
      config.module.rules.push({
        test: /default-stylesheet\.css$/,
        use: 'null-loader',
      });
    }
    return config;
  },

  // Enable image optimization for Core Web Vitals (LCP improvement)
  images: {
    formats: ['image/webp', 'image/avif'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'kxbckhnufifkdcjxfjlz.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },

  // Enable compression for gzip and brotli
  compress: true,

  // Story 11.2: CDN Configuration & Static Asset Optimization
  // Cache-Control headers for static assets and images
  async headers() {
    return [
      // Cache static assets for 1 year (immutable)
      {
        source: '/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      // Cache images for 1 day
      {
        source: '/:path*.(jpg|jpeg|gif|png|webp|svg|ico)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400',
          },
        ],
      },
      // Cache fonts for 1 year
      {
        source: '/:path*.(woff|woff2|ttf|otf)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      // Cache Next.js static files for 1 day
      {
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, immutable',
          },
        ],
      },
      // Default security headers for all routes
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: cspHeader.replace(/\n/g, ''),
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains',
          },
        ],
      },
    ];
  },
}

module.exports = nextConfig
