export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * Health Check Endpoint
 * Story 11.11: Uptime Monitoring & Incident Response
 *
 * This endpoint is monitored every 5 minutes by uptime monitoring services
 * (UptimeRobot, Pingdom) to ensure the platform is operational.
 *
 * Health check verifies:
 * - API server is responding
 * - Supabase database is accessible
 * - Supabase storage is accessible
 * - Response time is acceptable
 * - All critical services are operational
 */
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import {
  NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY,
  getDeploymentUrl,
  isProduction,
  isDevelopment,
} from '@/lib/env';
interface HealthCheckResponse {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  environment: string;
  uptime: number;
  services: {
    database: 'up' | 'down' | 'unknown';
    storage: 'up' | 'down' | 'unknown';
    api: 'up' | 'down';
  };
  responseTime: number;
  version?: string;
  error?: string;
}
/**
 * GET /api/health
 *
 * Monitors platform health and is pinged every 5 minutes
 *
 * Response codes:
 * - 200: Healthy (all services up)
 * - 503: Degraded or Unhealthy (one or more services down)
 */
export async function GET() {
  const startTime = Date.now();
  const health: HealthCheckResponse = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: isProduction() ? 'production' : isDevelopment() ? 'development' : 'staging',
    uptime: process.uptime(),
    services: {
      database: 'unknown',
      storage: 'unknown',
      api: 'up',
    },
    responseTime: 0,
  };
  try {
    // Check Supabase connectivity
    if (NEXT_PUBLIC_SUPABASE_URL && NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      const supabase = createClient(
        NEXT_PUBLIC_SUPABASE_URL,
        NEXT_PUBLIC_SUPABASE_ANON_KEY
      );
      // Check database connectivity
      try {
        const databaseCheckStart = Date.now();
        const { error } = await supabase
          .from('profiles')
          .select('id')
          .limit(1)
        if (error) {
          console.warn('Database health check failed:', error.message);
          health.services.database = 'down';
        } else {
          health.services.database = 'up';
        }
      } catch (dbError) {
        console.error('Database connectivity error:', dbError);
        health.services.database = 'down';
      }
      // Check storage connectivity
      try {
        const storageCheckStart = Date.now();
        const { data: buckets, error: storageError } = await supabase.storage.listBuckets();
        if (storageError) {
          console.warn('Storage health check failed:', storageError.message);
          health.services.storage = 'down';
        } else {
          health.services.storage = buckets ? 'up' : 'down';
        }
      } catch (storageError) {
        console.error('Storage connectivity error:', storageError);
        health.services.storage = 'down';
      }
    } else {
      console.warn('Supabase credentials not configured for health check');
    }
    // Determine overall status
    const criticalServicesUp =
      health.services.database === 'up' && health.services.api === 'up';
    if (!criticalServicesUp) {
      health.status = 'unhealthy';
    } else if (health.services.storage === 'down') {
      health.status = 'degraded';
    } else {
      health.status = 'healthy';
    }
    // Calculate response time
    health.responseTime = Date.now() - startTime;
    // Log slow health checks (for monitoring)
    if (health.responseTime > 2000) {
      console.warn(
        `Health check took ${health.responseTime}ms (threshold: 2000ms)`
      );
    }
    // Determine HTTP status code
    // Story 11.11: 200 for healthy, 503 for issues (triggers incident alerts)
    const httpStatus = health.status === 'healthy' ? 200 : 503;
    return NextResponse.json(health, {
      status: httpStatus,
      headers: {
        // Tell CDN/proxies not to cache health check responses
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
        // Allow monitoring services to identify this as health check
        'X-Health-Check': 'true',
      },
    });
  } catch (error) {
    const responseTime = Date.now() - startTime;
    console.error('Health check failed:', error);
    const healthError: HealthCheckResponse = {
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      environment: isProduction() ? 'production' : isDevelopment() ? 'development' : 'staging',
      uptime: process.uptime(),
      services: {
        database: 'down',
        storage: 'down',
        api: 'down',
      },
      responseTime,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
    return NextResponse.json(healthError, {
      status: 503,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
        'X-Health-Check': 'true',
      },
    });
  }
}
