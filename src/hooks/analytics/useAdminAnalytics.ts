/**
 * Admin Analytics Hook (Layer 2: Materialized Views)
 *
 * Data Source: platform_analytics_snapshot (5-min refresh)
 * Polling Frequency: 60 seconds
 * Target Latency: 5 minutes (acceptable for platform-wide metrics)
 *
 * Use Cases:
 * - Admin dashboard
 * - Platform KPIs
 * - Business intelligence reports
 *
 * @see docs/architecture/analytics/realtime-architecture.md
 * @see docs/architecture/enforcement/analytics-hook-enforcement.md
 */

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';

export interface PlatformAnalytics {
  snapshot_date: string;
  total_users: number;
  total_students: number;
  total_teachers: number;
  total_parents: number;
  total_professionals: number;
  monthly_active_users: number;
  total_courses: number;
  total_enrollments: number;
  total_certificates_issued: number;
  average_engagement_hours: number;
}

export interface CourseAnalytics {
  course_id: string;
  total_enrollments: number;
  total_completions: number;
  completion_rate: number;
  average_time_to_complete_hours: number;
  average_assessment_score: number;
  total_certificates_issued: number;
  snapshot_date: string;
}

/**
 * Fetch platform-wide analytics (materialized view)
 *
 * @returns React Query result with platform KPIs
 */
export function useAdminPlatformAnalytics() {
  return useQuery<PlatformAnalytics>({
    queryKey: ['admin-platform-analytics'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('platform_analytics_snapshot')  // ✅ Layer 2 (materialized view)
        .select('*')
        .order('snapshot_date', { ascending: false })
        .limit(1)
        .single();

      if (error) throw new Error(`Failed to fetch platform analytics: ${error.message}`);
      return data;
    },
    staleTime: 60 * 1000,      // 60 seconds
    refetchInterval: 60 * 1000, // Poll every 60 seconds
  });
}

/**
 * Fetch course performance analytics (materialized view)
 *
 * Use Case: Top courses report
 *
 * @returns React Query result with course analytics data
 */
export function useAdminCourseAnalytics() {
  return useQuery<CourseAnalytics[]>({
    queryKey: ['admin-course-analytics'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('course_analytics_snapshot')  // ✅ Layer 2 (materialized view)
        .select('*')
        .order('total_enrollments', { ascending: false })
        .limit(10);

      if (error) throw new Error(`Failed to fetch course analytics: ${error.message}`);
      return data || [];
    },
    staleTime: 60 * 1000,
    refetchInterval: 60 * 1000,
  });
}
