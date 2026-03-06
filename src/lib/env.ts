/**
 * Environment Configuration Module
 * Validates all required environment variables at startup using Zod
 * Ensures application never runs with incomplete configuration
 *
 * Story 11.10: Deployment Configuration & Environment Management
 */

import { z } from 'zod';

/**
 * Environment variable schema
 * Defines all required and optional environment variables
 * Validation happens at module load time
 */
const envSchema = z.object({
  // Supabase Configuration (Required)
  NEXT_PUBLIC_SUPABASE_URL: z
    .string()
    .url('NEXT_PUBLIC_SUPABASE_URL must be a valid URL'),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z
    .string()
    .min(1, 'NEXT_PUBLIC_SUPABASE_ANON_KEY is required'),
  SUPABASE_SERVICE_ROLE_KEY: z
    .string()
    .optional(),

  // Site Configuration
  NEXT_PUBLIC_SITE_URL: z
    .string()
    .url('NEXT_PUBLIC_SITE_URL must be a valid URL')
    .optional(),

  // Sentry Error Tracking (Optional)
  NEXT_PUBLIC_SENTRY_DSN: z
    .string()
    .url('NEXT_PUBLIC_SENTRY_DSN must be a valid URL')
    .optional(),
  SENTRY_AUTH_TOKEN: z
    .string()
    .optional(),
  SENTRY_ORG: z
    .string()
    .optional(),
  SENTRY_PROJECT: z
    .string()
    .optional(),

  // Vercel Configuration
  VERCEL_URL: z
    .string()
    .optional()
    .describe('Auto-injected by Vercel in preview and production'),
  VERCEL_ENV: z
    .enum(['development', 'preview', 'production'])
    .optional(),

  // Rate Limiting (Upstash Redis - Optional)
  UPSTASH_REDIS_REST_URL: z
    .string()
    .url('UPSTASH_REDIS_REST_URL must be a valid URL')
    .optional(),
  UPSTASH_REDIS_REST_TOKEN: z
    .string()
    .optional(),

  // Email Service (Optional)
  RESEND_API_KEY: z
    .string()
    .optional(),

  // SMTP Configuration (Optional)
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.string().optional().transform((val) => (val ? parseInt(val, 10) : undefined)),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  SMTP_FROM: z.string().optional(),

  // Logging Configuration
  LOG_LEVEL: z
    .enum(['debug', 'info', 'warn', 'error'])
    .default('info'),
  ENABLE_DEBUG_LOGGING: z
    .string()
    .transform((val) => val === 'true')
    .default('false'),

  // Node Environment
  NODE_ENV: z
    .enum(['development', 'staging', 'production', 'test'])
    .default('development'),

  // Vercel Deployment (for CI/CD)
  VERCEL_TOKEN: z
    .string()
    .optional(),
  VERCEL_ORG_ID: z
    .string()
    .optional(),
  VERCEL_PROJECT_ID: z
    .string()
    .optional(),
});

/**
 * Type definition for validated environment variables
 */
export type Env = z.infer<typeof envSchema>;

/**
 * Validated environment variables
 * Throws error immediately if validation fails
 */
let validatedEnv: Env | null = null;

/**
 * Initialize and validate environment variables
 * Called automatically on module load
 * Throws ZodError if any required variables are missing or invalid
 */
function initializeEnv(): Env {
  const isServer = typeof window === 'undefined';

  try {
    // On the client, we skip strict validation of server-only variables
    // Next.js handles NEXT_PUBLIC_* variables automatically
    if (!isServer) {
      return process.env as unknown as Env;
    }

    const parsed = envSchema.parse(process.env);

    // Server-side only requirements
    if (!parsed.SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error('SUPABASE_SERVICE_ROLE_KEY is required on the server');
    }

    return parsed;
  } catch (error) {
    if (isServer) {
      if (error instanceof z.ZodError) {
        console.error('Environment validation failed:');
        error.issues.forEach((issue) => {
          console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
        });
        throw new Error(
          'Failed to validate environment variables. Please check your .env configuration.',
        );
      }
      throw error;
    }

    // On client, if something goes wrong, we fall back to process.env
    return process.env as unknown as Env;
  }
}

/**
 * Get validated environment variables
 * Lazy-loads on first access
 */
export function getEnv(): Env {
  if (!validatedEnv) {
    validatedEnv = initializeEnv();
  }
  return validatedEnv;
}

/**
 * Convenience exports for commonly used variables
 */
export const env = getEnv();

// Export individual variables for easier access
export const {
  NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY,
  NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_SENTRY_DSN,
  SENTRY_AUTH_TOKEN,
  VERCEL_URL,
  VERCEL_ENV,
  UPSTASH_REDIS_REST_URL,
  UPSTASH_REDIS_REST_TOKEN,
  NODE_ENV,
  LOG_LEVEL,
  ENABLE_DEBUG_LOGGING,
  RESEND_API_KEY,
  SMTP_HOST,
  SMTP_PORT,
  SMTP_USER,
  SMTP_PASSWORD,
  SMTP_FROM,
} = env;

/**
 * Helper functions for environment-specific logic
 */

/**
 * Check if running in production environment
 */
export function isProduction(): boolean {
  return NODE_ENV === 'production' || VERCEL_ENV === 'production';
}

/**
 * Check if running in staging environment
 */
export function isStaging(): boolean {
  return NODE_ENV === 'staging' || VERCEL_ENV === 'preview';
}

/**
 * Check if running in development environment
 */
export function isDevelopment(): boolean {
  return NODE_ENV === 'development';
}

/**
 * Get the current deployment URL
 * Returns Vercel URL if available, otherwise falls back to localhost
 */
export function getDeploymentUrl(): string {
  // 1. Use NEXT_PUBLIC_SITE_URL if available (Production domain or local tunnel)
  if (NEXT_PUBLIC_SITE_URL) {
    return NEXT_PUBLIC_SITE_URL.endsWith('/') ? NEXT_PUBLIC_SITE_URL.slice(0, -1) : NEXT_PUBLIC_SITE_URL;
  }

  // 2. Fall back to Vercel auto-injected URLs (Preview/Branch deployments)
  if (VERCEL_URL) {
    return `https://${VERCEL_URL}`;
  }

  // Safe client-side fallback
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }

  // Env-specific defaults
  if (NODE_ENV === 'production') {
    return 'https://ai-made-for-all.com';
  }
  if (NODE_ENV === 'staging') {
    return 'https://staging.ai-made-for-all.com';
  }

  return 'http://localhost:3000';
}

/**
 * Get health check URL for uptime monitoring
 * Story 11.11 integration
 */
export function getHealthCheckUrl(): string {
  return `${getDeploymentUrl()}/api/health`;
}

/**
 * Check if Sentry is configured
 */
export function isSentryConfigured(): boolean {
  return Boolean(NEXT_PUBLIC_SENTRY_DSN && SENTRY_AUTH_TOKEN);
}

/**
 * Check if Redis rate limiting is configured
 */
export function isRateLimitingConfigured(): boolean {
  return Boolean(UPSTASH_REDIS_REST_URL && UPSTASH_REDIS_REST_TOKEN);
}

/**
 * Check if email service is configured (either Resend or SMTP)
 */
export function isEmailConfigured(): boolean {
  return Boolean(RESEND_API_KEY) || isSmtpConfigured();
}

/**
 * Check if SMTP is configured
 */
export function isSmtpConfigured(): boolean {
  return Boolean(SMTP_HOST && SMTP_PORT && SMTP_USER && SMTP_PASSWORD);
}

/**
 * Log configuration status (for debugging)
 * Only in development mode
 */
export function logConfigurationStatus(): void {
  if (isDevelopment() && ENABLE_DEBUG_LOGGING) {
    console.log('Configuration Status:');
    console.log(`  Environment: ${NODE_ENV}`);
    console.log(`  Vercel Env: ${VERCEL_ENV || 'not-set'}`);
    console.log(`  Deployment URL: ${getDeploymentUrl()}`);
    console.log(`  Sentry Configured: ${isSentryConfigured()}`);
    console.log(`  Rate Limiting Configured: ${isRateLimitingConfigured()}`);
    console.log(`  Email Service Configured: ${isEmailConfigured()}`);
  }
}
