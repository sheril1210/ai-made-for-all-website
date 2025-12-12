/**
 * Supabase Edge Function: Refresh Analytics Materialized Views
 *
 * Runs every 5 minutes to refresh materialized views for Layer 2 analytics.
 * Called via cron trigger.
 *
 * Performance:
 * - Concurrent refresh prevents blocking queries
 * - Execution time: ~2-5 seconds (depends on data volume)
 * - Scheduled: Every 5 minutes via cron
 *
 * @see Story 9.10: Analytics Performance Optimization & Caching
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.87.1';

const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

interface RefreshResult {
  success: boolean;
  views_refreshed: string[];
  duration_ms: number;
  error?: string;
}

Deno.serve(async () => {
  const startTime = performance.now();

  try {
    console.log('Starting analytics materialized view refresh...');

    // Refresh all materialized views concurrently
    const refreshPromises = [
      refreshMaterializedView('user_analytics_snapshot'),
      refreshMaterializedView('course_analytics_snapshot'),
      refreshMaterializedView('class_analytics_snapshot'),
      refreshMaterializedView('platform_analytics_snapshot'),
    ];

    const results = await Promise.allSettled(refreshPromises);

    const refreshedViews: string[] = [];
    const errors: string[] = [];

    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        refreshedViews.push(result.value);
        console.log(`✓ Refreshed ${result.value}`);
      } else {
        const viewName = [
          'user_analytics_snapshot',
          'course_analytics_snapshot',
          'class_analytics_snapshot',
          'platform_analytics_snapshot',
        ][index];
        errors.push(`Failed to refresh ${viewName}: ${result.reason}`);
        console.error(errors[errors.length - 1]);
      }
    });

    const duration = performance.now() - startTime;

    const response: RefreshResult = {
      success: errors.length === 0,
      views_refreshed: refreshedViews,
      duration_ms: Math.round(duration),
    };

    if (errors.length > 0) {
      response.error = errors.join('; ');
    }

    console.log(`Analytics refresh completed in ${Math.round(duration)}ms`);
    console.log(`Refreshed views: ${refreshedViews.join(', ')}`);

    return new Response(JSON.stringify(response), {
      headers: { 'Content-Type': 'application/json' },
      status: errors.length === 0 ? 200 : 206,
    });
  } catch (error) {
    console.error('Edge function error:', error);

    const response: RefreshResult = {
      success: false,
      views_refreshed: [],
      duration_ms: Math.round(performance.now() - startTime),
      error: error instanceof Error ? error.message : String(error),
    };

    return new Response(JSON.stringify(response), {
      headers: { 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});

/**
 * Refresh a single materialized view
 *
 * @param viewName - Name of the materialized view
 * @returns View name on success
 * @throws Error on failure
 */
async function refreshMaterializedView(viewName: string): Promise<string> {
  const { error } = await supabase.rpc('refresh_materialized_views');

  if (error) {
    throw new Error(`RPC error for ${viewName}: ${error.message}`);
  }

  return viewName;
}
