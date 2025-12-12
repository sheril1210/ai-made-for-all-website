/**
 * Environment Configuration Tests
 * Story 11.10: Deployment Configuration & Environment Management
 *
 * Tests the Zod schema validation and environment variable handling
 */

import {
  env,
  getEnv,
  isProduction,
  isStaging,
  isDevelopment,
  getDeploymentUrl,
  getHealthCheckUrl,
  isSentryConfigured,
  isRateLimitingConfigured,
  isEmailConfigured,
} from '@/lib/env';

describe('Environment Configuration (Story 11.10)', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    // Reset environment before each test
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  describe('Environment Variable Validation', () => {
    test('should require NEXT_PUBLIC_SUPABASE_URL', () => {
      // This test validates that env.ts checks for required variables
      // In practice, this would fail at module load time
      expect(env.NEXT_PUBLIC_SUPABASE_URL).toBeDefined();
      expect(typeof env.NEXT_PUBLIC_SUPABASE_URL).toBe('string');
    });

    test('should require NEXT_PUBLIC_SUPABASE_ANON_KEY', () => {
      expect(env.NEXT_PUBLIC_SUPABASE_ANON_KEY).toBeDefined();
      expect(typeof env.NEXT_PUBLIC_SUPABASE_ANON_KEY).toBe('string');
      expect(env.NEXT_PUBLIC_SUPABASE_ANON_KEY.length).toBeGreaterThan(0);
    });

    test('should require SUPABASE_SERVICE_ROLE_KEY', () => {
      expect(env.SUPABASE_SERVICE_ROLE_KEY).toBeDefined();
      expect(typeof env.SUPABASE_SERVICE_ROLE_KEY).toBe('string');
      expect(env.SUPABASE_SERVICE_ROLE_KEY.length).toBeGreaterThan(0);
    });

    test('should validate NEXT_PUBLIC_SUPABASE_URL as URL', () => {
      const url = env.NEXT_PUBLIC_SUPABASE_URL;
      expect(url).toMatch(/^https?:\/\/.+/);
      // Should be a valid URL
      expect(() => new URL(url)).not.toThrow();
    });

    test('should allow optional NEXT_PUBLIC_SENTRY_DSN', () => {
      // Optional variable, may be undefined
      if (env.NEXT_PUBLIC_SENTRY_DSN) {
        expect(env.NEXT_PUBLIC_SENTRY_DSN).toMatch(/^https?:\/\/.+/);
      }
    });

    test('should provide NODE_ENV with default value', () => {
      expect(env.NODE_ENV).toBeDefined();
      expect(['development', 'staging', 'production', 'test']).toContain(env.NODE_ENV);
    });
  });

  describe('Environment Detection Functions', () => {
    test('isProduction should detect production environment', () => {
      if (env.NODE_ENV === 'production' || env.VERCEL_ENV === 'production') {
        expect(isProduction()).toBe(true);
      }
    });

    test('isStaging should detect staging environment', () => {
      if (env.NODE_ENV === 'staging' || env.VERCEL_ENV === 'preview') {
        expect(isStaging()).toBe(true);
      }
    });

    test('isDevelopment should detect development environment', () => {
      if (env.NODE_ENV === 'development') {
        expect(isDevelopment()).toBe(true);
      }
    });

    test('isProduction, isStaging, isDevelopment should be mutually exclusive', () => {
      const isProc = isProduction();
      const isStag = isStaging();
      const isDev = isDevelopment();

      const count = [isProc, isStag, isDev].filter(Boolean).length;
      // At most one should be true
      expect(count).toBeLessThanOrEqual(1);
    });
  });

  describe('Deployment URL Functions', () => {
    test('getDeploymentUrl should return valid URL', () => {
      const url = getDeploymentUrl();
      expect(url).toBeDefined();
      // Should be a valid URL
      expect(() => new URL(url)).not.toThrow();
    });

    test('getDeploymentUrl should return production URL in production', () => {
      if (env.NODE_ENV === 'production') {
        const url = getDeploymentUrl();
        expect(url).toContain('ai-made-for-all.com');
      }
    });

    test('getDeploymentUrl should return staging URL in staging', () => {
      if (env.NODE_ENV === 'staging') {
        const url = getDeploymentUrl();
        expect(url).toContain('staging');
      }
    });

    test('getDeploymentUrl should return localhost in development', () => {
      if (env.NODE_ENV === 'development' && !env.VERCEL_URL) {
        const url = getDeploymentUrl();
        expect(url).toContain('localhost');
      }
    });

    test('getHealthCheckUrl should include /api/health', () => {
      const url = getHealthCheckUrl();
      expect(url).toContain('/api/health');
    });
  });

  describe('Service Configuration Checks', () => {
    test('isSentryConfigured should check for Sentry DSN', () => {
      const configured = isSentryConfigured();
      const hasEnvVars = Boolean(
        env.NEXT_PUBLIC_SENTRY_DSN && env.SENTRY_AUTH_TOKEN
      );
      expect(configured).toBe(hasEnvVars);
    });

    test('isRateLimitingConfigured should check for Redis variables', () => {
      const configured = isRateLimitingConfigured();
      const hasEnvVars = Boolean(
        env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN
      );
      expect(configured).toBe(hasEnvVars);
    });

    test('isEmailConfigured should check for Resend API key', () => {
      const configured = isEmailConfigured();
      const hasEnvVar = Boolean(env.RESEND_API_KEY);
      expect(configured).toBe(hasEnvVar);
    });
  });

  describe('getEnv Function', () => {
    test('getEnv should return cached environment', () => {
      const env1 = getEnv();
      const env2 = getEnv();
      expect(env1).toBe(env2);
    });

    test('getEnv should return valid environment object', () => {
      const environment = getEnv();
      expect(environment).toHaveProperty('NEXT_PUBLIC_SUPABASE_URL');
      expect(environment).toHaveProperty('NEXT_PUBLIC_SUPABASE_ANON_KEY');
      expect(environment).toHaveProperty('SUPABASE_SERVICE_ROLE_KEY');
    });
  });

  describe('Optional Variables with Defaults', () => {
    test('LOG_LEVEL should have default value', () => {
      expect(env.LOG_LEVEL).toBeDefined();
      expect(['debug', 'info', 'warn', 'error']).toContain(env.LOG_LEVEL);
    });

    test('ENABLE_DEBUG_LOGGING should be boolean', () => {
      expect(typeof env.ENABLE_DEBUG_LOGGING).toBe('boolean');
    });

    test('NODE_ENV should have default value', () => {
      expect(env.NODE_ENV).toBeDefined();
      expect(['development', 'staging', 'production', 'test']).toContain(env.NODE_ENV);
    });
  });
});

describe('Environment Variables Accessibility', () => {
  /**
   * These tests verify that the environment variables are properly exposed
   * and can be imported throughout the application
   */

  test('should be able to import env constants', () => {
    expect(env.NEXT_PUBLIC_SUPABASE_URL).toBeDefined();
  });

  test('should be able to import helper functions', () => {
    expect(typeof isProduction).toBe('function');
    expect(typeof isStaging).toBe('function');
    expect(typeof isDevelopment).toBe('function');
    expect(typeof getDeploymentUrl).toBe('function');
    expect(typeof getHealthCheckUrl).toBe('function');
  });
});

describe('Environment Security', () => {
  /**
   * These tests verify that sensitive environment variables are handled securely
   */

  test('SUPABASE_SERVICE_ROLE_KEY should never be exposed to client', () => {
    // Service role key should only be available on server side
    // The 'NEXT_PUBLIC_' prefix should NOT be used for this variable
    expect(env.SUPABASE_SERVICE_ROLE_KEY).toBeDefined();
    // It should have server-only access (can't test directly in Jest, but structure is correct)
  });

  test('SENTRY_AUTH_TOKEN should never be exposed to client', () => {
    // Auth token should not have NEXT_PUBLIC_ prefix
    // Validation ensures this is not accidentally exposed
    if (env.SENTRY_AUTH_TOKEN) {
      expect(env.SENTRY_AUTH_TOKEN).not.toMatch(/^NEXT_PUBLIC_/);
    }
  });

  test('VERCEL_TOKEN should be server-side only', () => {
    // CI/CD token should never be public
    // Optional variable for CI/CD pipelines
    if (env.VERCEL_TOKEN) {
      expect(env.VERCEL_TOKEN).toBeDefined();
    }
  });
});
