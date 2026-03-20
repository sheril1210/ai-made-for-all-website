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
  courses?: {
    title: string;
  };
  modules?: {
    title: string;
  };
}

export interface StudentDashboardData {
  summary: {
    totalCoursesEnrolled: number;
    totalCoursesCompleted: number;
    totalCertificates: number;
    currentStage: string;
    averageScore: number;
    totalLearningHours: number;
    totalLearningMinutes: number;
  };
  courseProgress: StudentAnalytics[];
  activityHistory: {
    week: string;
    hours: number;
  }[];
  assessmentPerformance: {
    course: string;
    score: number;
    status: 'passed' | 'failed' | 'retake';
  }[];
  recentActivity: {
    type: 'module' | 'assessment' | 'certificate' | 'course';
    title: string;
    timestamp: string;
    score?: number;
  }[];
  dreyfus: {
    currentStage: string;
    nextStage: string | null;
    progressToNext: number;
    requirements: {
      label: string;
      completed: boolean;
      current: number;
      target: number;
    }[];
  };
}

/**
 * Consolidated Student Analytics Hook (Layer 1: Real-Time Aggregates)
 * 
 * Fetches all data needed for the Personal Analytics Dashboard.
 * 
 * Polling Frequency: 15 seconds (UXR32 compliance)
 */
export function useStudentAnalytics(userId: string) {
  return useQuery<StudentDashboardData>({
    queryKey: ['student-analytics', userId],
    queryFn: async () => {
      if (!userId) throw new Error('User ID is required');

      // 1. Fetch real-time aggregates for courses
      const { data: aggregates, error: aggError } = await supabase
        .from('real_time_aggregates')
        .select(`
          id, user_id, course_id, module_id, seconds_spent, modules_completed, 
          assessments_passed, current_progress_percentage, last_module_accessed, 
          last_activity_at, updated_at, created_at,
          courses!inner(title), 
          modules:module_id(title)
        `)
        .eq('user_id', userId)
        .order('last_activity_at', { ascending: false });

      if (aggError) throw new Error(`Aggregates error: ${aggError.message}`);

      const processedAggregates = (aggregates as any[]).map(agg => ({
        ...agg,
        courses: Array.isArray(agg.courses) ? agg.courses[0] : agg.courses,
        modules: Array.isArray(agg.modules) ? agg.modules[0] : agg.modules
      })) as StudentAnalytics[];

      // 2. Fetch certificates
      const { data: certificates, error: certError } = await supabase
        .from('certificates')
        .select('id, course_title, issued_date')
        .eq('user_id', userId)
        .is('deleted_at', null);

      if (certError) throw new Error(`Certificates error: ${certError.message}`);

      // 3. Fetch Dreyfus progression
      const { data: progression, error: progError } = await supabase
        .from('dreyfus_progression')
        .select('*')
        .eq('user_id', userId)
        .single();
      
      // If no progression yet, use defaults
      const currentStage = progression?.current_stage || 'beginner';

      // 4. Fetch stage requirements
      const { data: requirements, error: reqError } = await supabase
        .from('dreyfus_stage_requirements')
        .select('*');
      
      if (reqError) throw new Error(`Requirements error: ${reqError.message}`);

      // 5. Fetch assessment attempts for performance chart
      const { data: assessments, error: asmtError } = await supabase
        .from('student_assessment_attempts')
        .select('*, assessments(title, modules(course_id, courses(title)))')
        .eq('user_id', userId)
        .is('deleted_at', null)
        .order('created_at', { ascending: false });

      if (asmtError) throw new Error(`Assessments error: ${asmtError.message}`);

      // 6. Fetch learning sessions for last 8 weeks
      const eightWeeksAgo = new Date();
      eightWeeksAgo.setDate(eightWeeksAgo.getDate() - 56);
      const { data: sessions, error: sessionError } = await supabase
        .from('learning_sessions')
        .select('session_start, duration_seconds')
        .eq('user_id', userId)
        .gte('session_start', eightWeeksAgo.toISOString());
      
      if (sessionError) throw new Error(`Sessions error: ${sessionError.message}`);

      // Process Learning Activity Data (Group by week)
      const activityMap = new Map<string, number>();
      for (let i = 0; i < 8; i++) {
        const d = new Date();
        d.setDate(d.getDate() - (i * 7));
        // Use a consistent week label
        const label = `Week ${8-i}`;
        activityMap.set(label, 0);
      }

      sessions?.forEach(session => {
        const date = new Date(session.session_start);
        const weeksAgo = Math.floor((new Date().getTime() - date.getTime()) / (7 * 24 * 60 * 60 * 1000));
        if (weeksAgo >= 0 && weeksAgo < 8) {
          const label = `Week ${8-weeksAgo}`;
          activityMap.set(label, (activityMap.get(label) || 0) + (session.duration_seconds || 0) / 3600);
        }
      });

      const activityHistory = Array.from(activityMap.entries())
        .map(([week, hours]) => ({ week, hours: parseFloat(hours.toFixed(1)) }))
        .sort((a, b) => a.week.localeCompare(b.week));

      // Process Assessment Performance
      const performanceMap = new Map<string, any>();
      assessments?.forEach(attempt => {
        const courseTitle = attempt.assessments?.modules?.courses?.title || 'Unknown';
        if (!performanceMap.has(courseTitle)) {
          performanceMap.set(courseTitle, {
            course: courseTitle.length > 15 ? courseTitle.substring(0, 12) + '...' : courseTitle,
            score: attempt.score,
            status: attempt.passed ? 'passed' : (attempt.score < 50 ? 'failed' : 'retake')
          });
        }
      });

      // Recent Activity feed (Concatenate and sort)
      const activities: any[] = [];
      processedAggregates?.slice(0, 3).forEach(agg => {
        activities.push({
          type: 'module',
          title: `Completed Module: ${agg.modules?.title || agg.module_id}`,
          timestamp: agg.updated_at
        });
      });

      certificates?.forEach(cert => {
        activities.push({
          type: 'certificate',
          title: `Earned Certificate: ${cert.course_title}`,
          timestamp: cert.issued_date
        });
      });

      assessments?.slice(0, 3).forEach(asmt => {
        activities.push({
          type: 'assessment',
          title: `Passed Assessment: ${asmt.assessments?.title}`,
          score: asmt.score,
          timestamp: asmt.created_at
        });
      });

      const recentActivity = activities
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 5);

      // Dreyfus Logic
      const currentReqs = requirements?.find(r => r.stage === currentStage);
      const nextStage = currentReqs?.next_stage || null;
      const nextReqs = requirements?.find(r => r.stage === nextStage);

      const dreyfusReqs = [];
      if (nextReqs) {
        dreyfusReqs.push({
          label: `Complete ${nextReqs.required_courses} courses`,
          completed: (progression?.beginner_courses_completed || 0) >= nextReqs.required_courses,
          current: progression?.beginner_courses_completed || 0,
          target: nextReqs.required_courses
        });
        dreyfusReqs.push({
          label: `Pass ${nextReqs.required_assessments} assessments`,
          completed: (progression?.total_assessments_passed || 0) >= nextReqs.required_assessments,
          current: progression?.total_assessments_passed || 0,
          target: nextReqs.required_assessments
        });
      }

      const avgScore = assessments && assessments.length > 0 
        ? Math.round(assessments.reduce((sum, a) => sum + a.score, 0) / assessments.length)
        : 0;

      return {
        summary: {
          totalCoursesEnrolled: processedAggregates?.length || 0,
          totalCoursesCompleted: processedAggregates?.filter(a => a.current_progress_percentage === 100).length || 0,
          totalCertificates: certificates?.length || 0,
          currentStage: currentStage.charAt(0).toUpperCase() + currentStage.slice(1),
          averageScore: avgScore,
          totalLearningHours: Math.floor((processedAggregates?.reduce((sum, a) => sum + (a.seconds_spent || 0), 0) || 0) / 3600),
          totalLearningMinutes: Math.floor(((processedAggregates?.reduce((sum, a) => sum + (a.seconds_spent || 0), 0) || 0) % 3600) / 60)
        },
        courseProgress: processedAggregates || [],
        activityHistory,
        assessmentPerformance: Array.from(performanceMap.values()),
        recentActivity,
        dreyfus: {
          currentStage: currentStage.charAt(0).toUpperCase() + currentStage.slice(1),
          nextStage: nextStage ? nextStage.charAt(0).toUpperCase() + nextStage.slice(1) : null,
          progressToNext: 60, // Mocked for now as we don't have a specific % field
          requirements: dreyfusReqs
        }
      };
    },
    staleTime: 60 * 1000,
    gcTime: 300 * 1000,
    refetchInterval: 15 * 1000,
    refetchOnWindowFocus: true,
    enabled: !!userId,
  });
}

/**
 * Fetch single course analytics for a student (real-time)
 */
export function useStudentCourseAnalytics(userId: string, courseId: string) {
  return useQuery<StudentAnalytics>({
    queryKey: ['student-course-analytics', userId, courseId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('real_time_aggregates')
        .select(`
          id, user_id, course_id, module_id, seconds_spent, modules_completed, 
          assessments_passed, current_progress_percentage, last_module_accessed, 
          last_activity_at, updated_at, created_at,
          courses!inner(title)
        `)
        .eq('user_id', userId)
        .eq('course_id', courseId)
        .single();

      if (error) throw new Error(`Failed to fetch course analytics: ${error.message}`);
      
      const processed = {
        ...data,
        courses: Array.isArray((data as any).courses) ? (data as any).courses[0] : (data as any).courses
      } as StudentAnalytics;

      return processed;
    },
    staleTime: 60 * 1000,
    gcTime: 300 * 1000,
    refetchInterval: 15 * 1000,
  });
}
