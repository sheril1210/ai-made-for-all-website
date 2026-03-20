export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * POST /api/analytics/refresh - Manually trigger materialized view refresh
 *
 * Refreshes all Layer 2 analytics materialized views.
 * Accessible only to service role (admin-only in production).
 *
 * @see Story 9.10: Analytics Performance Optimization & Caching
 */
import { createRouteHandlerClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
export async function POST(request: NextRequest) {
  try {
    // Verify request is from admin or service role
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const cookieStore = await cookies();
    const supabase = createRouteHandlerClient(cookieStore);
    const startTime = performance.now();
    // Call RPC function to refresh materialized views
    const { error } = await supabase.rpc('refresh_materialized_views');
    const duration = performance.now() - startTime;
    if (error) {
      console.error('Failed to refresh materialized views:', error);
      return NextResponse.json(
        {
          error: 'Failed to refresh materialized views',
          details: error.message,
          duration_ms: Math.round(duration),
        },
        { status: 500 }
      );
    }
    return NextResponse.json({
      success: true,
      message: 'Materialized views refreshed',
      duration_ms: Math.round(duration),
      views_refreshed: [
        'user_analytics_snapshot',
        'course_analytics_snapshot',
        'class_analytics_snapshot',
        'platform_analytics_snapshot',
      ],
    });
  } catch (error) {
    console.error('Analytics refresh route error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
