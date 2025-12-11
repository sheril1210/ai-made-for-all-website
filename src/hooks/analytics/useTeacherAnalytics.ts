/**
 * Teacher Analytics Hook (Hybrid: Layer 1 + Layer 2)
 *
 * Data Source: mv_teacher_class_summary (5-min refresh) + real_time_aggregates for live activity
 * Polling Frequency: 30 seconds
 * Target Latency: 5 minutes (acceptable for class-wide metrics)
 *
 * Use Cases:
 * - Teacher class dashboard
 * - Class performance reports
 * - At-risk student alerts
 * - "Students online now" widget
 *
 * @see docs/architecture/analytics/realtime-architecture.md
 * @see docs/architecture/enforcement/analytics-hook-enforcement.md
 */

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';

export interface TeacherClassAnalytics {
  class_id: string;
  teacher_id: string;
  class_name: string;
  student_count: number;
  avg_progress: number;
  students_at_risk: number;
  last_class_activity: string;
}

export interface StudentActivity {
  user_id: string;
  last_activity_at: string;
}

/**
 * Fetch class-wide analytics for a teacher (materialized view)
 *
 * @param teacherId - Teacher's user ID
 * @returns React Query result with class analytics data
 */
export function useTeacherClassAnalytics(teacherId: string) {
  return useQuery<TeacherClassAnalytics[]>({
    queryKey: ['teacher-class-analytics', teacherId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('mv_teacher_class_summary')  // ✅ Layer 2 (materialized view)
        .select('*')
        .eq('teacher_id', teacherId);

      if (error) throw new Error(`Failed to fetch class analytics: ${error.message}`);
      return data || [];
    },
    staleTime: 30 * 1000,      // 30 seconds
    refetchInterval: 30 * 1000, // Poll every 30 seconds
  });
}

/**
 * Fetch real-time student activity for a class (Layer 1)
 *
 * Use Case: "Students online now" widget
 *
 * @param classId - Class ID
 * @returns React Query result with student activity timestamps
 */
export function useTeacherStudentActivity(classId: string) {
  return useQuery<StudentActivity[]>({
    queryKey: ['teacher-student-activity', classId],
    queryFn: async () => {
      // Get student IDs for this class
      const { data: students } = await supabase
        .from('teacher_class_students')
        .select('student_id')
        .eq('class_id', classId)
        .is('deleted_at', null);

      if (!students || students.length === 0) return [];

      const studentIds = students.map(s => s.student_id);

      // Get recent activity from real-time aggregates
      const { data, error } = await supabase
        .from('real_time_aggregates')  // ✅ Layer 1 (for live activity)
        .select('user_id, last_activity_at')
        .in('user_id', studentIds)
        .gte('last_activity_at', new Date(Date.now() - 15 * 60 * 1000).toISOString());  // Last 15 minutes

      if (error) throw new Error(`Failed to fetch student activity: ${error.message}`);
      return data || [];
    },
    staleTime: 30 * 1000,
    refetchInterval: 30 * 1000,
  });
}
