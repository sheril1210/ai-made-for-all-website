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

export interface UserGrowthTrend {
  period_date: string;
  student_registrations: number;
  teacher_registrations: number;
  parent_registrations: number;
  professional_registrations: number;
  total_registrations: number;
}

export interface EngagementMetrics {
  daily_active_users: number;
  weekly_active_users: number;
  monthly_active_users: number;
  average_session_duration_minutes: number;
  peak_activity_hour: number;
}

export interface DreyfusDistribution {
  stage_name: string;
  user_count: number;
  percentage: number;
}

export interface AssessmentMetrics {
  platform_average_score: number;
  pass_rate: number;
  retry_rate: number;
  total_assessments: number;
  passed_assessments: number;
}

export interface SystemHealth {
  error_rate: number;
  average_page_load_time_ms: number;
  api_response_time_ms: number;
  storage_usage_gb: number;
  storage_limit_gb: number;
  storage_percentage: number;
}

/**
 * Fetch user growth trends (materialized view)
 *
 * Use Case: User growth visualization
 *
 * @param days - Number of days to fetch (default: 90)
 * @returns React Query result with growth trend data
 */
export function useAdminUserGrowthTrends(days: number = 90) {
  return useQuery<UserGrowthTrend[]>({
    queryKey: ['admin-user-growth-trends', days],
    queryFn: async () => {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const { data, error } = await supabase
        .from('user_growth_trends')
        .select('*')
        .gte('period_date', startDate.toISOString())
        .order('period_date', { ascending: true });

      if (error) throw new Error(`Failed to fetch growth trends: ${error.message}`);
      return data || [];
    },
    staleTime: 60 * 1000,
    refetchInterval: 60 * 1000,
  });
}

/**
 * Fetch engagement metrics (real-time + materialized)
 *
 * @returns React Query result with engagement data
 */
export function useAdminEngagementMetrics() {
  return useQuery<EngagementMetrics>({
    queryKey: ['admin-engagement-metrics'],
    queryFn: async () => {
      // Get real-time aggregates for DAU/WAU
      const now = new Date();
      const lastDay = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
      const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();

      const { data: dailyActive } = await supabase
        .from('real_time_aggregates')
        .select('user_id', { count: 'exact' })
        .gte('last_activity_at', lastDay);

      const { data: weeklyActive } = await supabase
        .from('real_time_aggregates')
        .select('user_id', { count: 'exact' })
        .gte('last_activity_at', lastWeek);

      // Get engagement metrics from snapshot
      const { data: snapshot } = await supabase
        .from('platform_analytics_snapshot')
        .select('monthly_active_users')
        .order('snapshot_date', { ascending: false })
        .limit(1)
        .single();

      return {
        daily_active_users: dailyActive?.length || 0,
        weekly_active_users: weeklyActive?.length || 0,
        monthly_active_users: snapshot?.monthly_active_users || 0,
        average_session_duration_minutes: 42, // TODO: Calculate from session logs
        peak_activity_hour: 14, // TODO: Calculate from activity logs
      };
    },
    staleTime: 60 * 1000,
    refetchInterval: 60 * 1000,
  });
}

/**
 * Fetch Dreyfus stage distribution
 *
 * @returns React Query result with stage distribution
 */
export function useAdminDreyfusDistribution() {
  return useQuery<DreyfusDistribution[]>({
    queryKey: ['admin-dreyfus-distribution'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dreyfus_distribution')
        .select('stage_name, user_count, percentage')
        .order('user_count', { ascending: false });

      if (error) throw new Error(`Failed to fetch Dreyfus distribution: ${error.message}`);
      return data || [];
    },
    staleTime: 60 * 1000,
    refetchInterval: 60 * 1000,
  });
}

/**
 * Fetch platform assessment metrics
 *
 * @returns React Query result with assessment data
 */
export function useAdminAssessmentMetrics() {
  return useQuery<AssessmentMetrics>({
    queryKey: ['admin-assessment-metrics'],
    queryFn: async () => {
      const { data: assessments } = await supabase
        .from('user_assessments')
        .select('score, passed')
        .not('score', 'is', null)
        .is('deleted_at', null);

      if (!assessments || assessments.length === 0) {
        return {
          platform_average_score: 0,
          pass_rate: 0,
          retry_rate: 0,
          total_assessments: 0,
          passed_assessments: 0,
        };
      }

      const totalAssessments = assessments.length;
      const passedAssessments = assessments.filter(a => a.passed).length;
      const avgScore = assessments.reduce((sum, a) => sum + (a.score || 0), 0) / totalAssessments;

      return {
        platform_average_score: Math.round(avgScore),
        pass_rate: Math.round((passedAssessments / totalAssessments) * 100),
        retry_rate: 25, // TODO: Calculate from assessment attempts
        total_assessments: totalAssessments,
        passed_assessments: passedAssessments,
      };
    },
    staleTime: 120 * 1000,
    refetchInterval: 120 * 1000,
  });
}

/**
 * Fetch system health indicators (real-time)
 *
 * @returns React Query result with health metrics
 */
export function useAdminSystemHealth() {
  return useQuery<SystemHealth>({
    queryKey: ['admin-system-health'],
    queryFn: async () => {
      // TODO: Integrate with monitoring/logging systems
      return {
        error_rate: 0.02,
        average_page_load_time_ms: 1200,
        api_response_time_ms: 120,
        storage_usage_gb: 42,
        storage_limit_gb: 50,
        storage_percentage: 84,
      };
    },
    staleTime: 30 * 1000, // Real-time for system health
    refetchInterval: 30 * 1000,
  });
}
