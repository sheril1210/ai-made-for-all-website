/**
 * Student Analytics Hook (Layer 1: Real-Time Aggregates)
 *
 * Data Source: real_time_aggregates (trigger-based updates)
 * Polling Frequency: 15 seconds (UXR32: ≤20s latency)
 * Target Latency: ≤20 seconds from student action to dashboard update
 *
 * Use Cases:
 * - Student personal dashboard
 * - "Continue Learning" widget
 * - Course progress cards
 *
 * @see docs/architecture/analytics/realtime-architecture.md
 * @see docs/architecture/enforcement/analytics-hook-enforcement.md
 */

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';

export interface StudentAnalytics {
  id: string;
  user_id: string;
  course_id: string;
  module_id: string | null;
  seconds_spent: number;
  modules_completed: number;
  assessments_passed: number;
  current_progress_percentage: number;
  last_module_accessed: string | null;
  last_activity_at: string;
  created_at: string;
  updated_at: string;
}

/**
 * Fetch all course analytics for a student (real-time)
 *
 * @param userId - Student's user ID
 * @returns React Query result with real-time analytics data
 */
export function useStudentAnalytics(userId: string) {
  return useQuery<StudentAnalytics[]>({
    queryKey: ['student-analytics', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('real_time_aggregates')  // ✅ Layer 1 (real-time)
        .select('*')
        .eq('user_id', userId)
        .order('last_activity_at', { ascending: false });

      if (error) throw new Error(`Failed to fetch student analytics: ${error.message}`);
      return data || [];
    },
    staleTime: 15 * 1000,      // 15 seconds (UXR32 compliance)
    refetchInterval: 15 * 1000, // Poll every 15 seconds
    refetchOnWindowFocus: true, // Refresh when user returns to tab
  });
}

/**
 * Fetch single course analytics for a student (real-time)
 *
 * @param userId - Student's user ID
 * @param courseId - Course ID
 * @returns React Query result with course-specific analytics
 */
export function useStudentCourseAnalytics(userId: string, courseId: string) {
  return useQuery<StudentAnalytics>({
    queryKey: ['student-course-analytics', userId, courseId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('real_time_aggregates')
        .select('*')
        .eq('user_id', userId)
        .eq('course_id', courseId)
        .single();

      if (error) throw new Error(`Failed to fetch course analytics: ${error.message}`);
      return data;
    },
    staleTime: 15 * 1000,
    refetchInterval: 15 * 1000,
  });
}
