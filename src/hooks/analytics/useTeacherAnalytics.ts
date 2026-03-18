import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';
import { 
  getClassOverview, 
  getClassTrends, 
  getClassCoursePerformance, 
  getClassStudentPerformance 
} from '@/lib/actions/teacher-analytics';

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

/**
 * Fetch detailed overview metrics for a specific class
 */
export function useDetailedClassAnalytics(classId: string) {
  return useQuery({
    queryKey: ['class-detailed-analytics', classId],
    queryFn: () => getClassOverview(classId),
    staleTime: 30 * 1000,
    refetchInterval: 30 * 1000, // Poll every 30 seconds (Story 9.10)
    enabled: !!classId,
  });
}

/**
 * Fetch enrollment and completion trends for a class
 */
export function useClassTrends(classId: string, days: number = 30) {
  return useQuery({
    queryKey: ['class-trends', classId, days],
    queryFn: () => getClassTrends(classId, days),
    staleTime: 30 * 1000,
    refetchInterval: 30 * 1000,
    enabled: !!classId,
  });
}

/**
 * Fetch course-level performance for a class
 */
export function useClassCoursePerformance(classId: string) {
  return useQuery({
    queryKey: ['class-course-performance', classId],
    queryFn: () => getClassCoursePerformance(classId),
    staleTime: 30 * 1000,
    refetchInterval: 30 * 1000,
    enabled: !!classId,
  });
}

/**
 * Fetch comprehensive student performance for a class
 */
export function useClassStudentPerformance(classId: string) {
  return useQuery({
    queryKey: ['class-student-performance', classId],
    queryFn: () => getClassStudentPerformance(classId),
    staleTime: 30 * 1000,
    refetchInterval: 30 * 1000,
    enabled: !!classId,
  });
}
