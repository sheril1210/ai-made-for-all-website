import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET() {
  const startTime = Date.now();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    services: {
      database: 'unknown',
      storage: 'unknown',
      api: 'up',
    },
    responseTime: 0,
  };

  try {
    if (supabaseUrl && supabaseKey) {
      const supabase = createClient(supabaseUrl, supabaseKey);
      
      try {
        const { error } = await supabase
          .from('profiles')
          .select('id')
          .limit(1);

        health.services.database = error ? 'down' : 'up';
      } catch {
        health.services.database = 'down';
      }

      try {
        const { data: buckets } = await supabase.storage.listBuckets();
        health.services.storage = buckets ? 'up' : 'down';
      } catch {
        health.services.storage = 'down';
      }
    }

    const allServicesUp = Object.values(health.services).every(
      (s) => s === 'up' || s === 'unknown'
    );
    health.status = allServicesUp ? 'healthy' : 'degraded';

    health.responseTime = Date.now() - startTime;

    const statusCode = health.status === 'healthy' ? 200 : 503;

    return NextResponse.json(health, { status: statusCode });
  } catch (error) {
    const responseTime = Date.now() - startTime;

    return NextResponse.json(
      {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Unknown error',
        responseTime,
      },
      { status: 503 }
    );
  }
}
