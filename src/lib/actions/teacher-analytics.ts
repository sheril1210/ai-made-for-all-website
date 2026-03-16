/**
 * Server actions for Teacher Class Analytics
 * Story 9.4: Teacher Class Analytics Dashboard
 */

'use server';

import { createSessionClient } from '@/lib/supabase/server';

/**
 * Get class overview metrics
 */
export async function getClassOverview(classId: string) {
  const supabase = createSessionClient();

  try {
    // 1. Get class stats from materialized view
    const { data: snapshot, error: snapshotError } = await supabase
      .from('class_analytics_snapshot')
      .select('*')
      .eq('class_id', classId)
      .single();

    if (snapshotError) {
      console.error('Error fetching class snapshot:', snapshotError);
      // Fallback to manual aggregation if view fails
    }

    // 2. Get students in the class
    const studentPerformance = await getClassStudentPerformance(classId);
    
    // 3. Calculate average score and at-risk count
    const totalWithScores = studentPerformance.filter(s => s.courses_enrolled > 0);
    const avgScore = totalWithScores.length > 0
        ? Math.round(totalWithScores.reduce((acc, curr) => acc + curr.average_assessment_score, 0) / totalWithScores.length)
        : 0;
    
    const atRiskCount = studentPerformance.filter(s => s.status === 'at_risk' || s.status === 'inactive').length;

    return {
      totalStudents: snapshot?.student_count || studentPerformance.length || 0,
      avgCompletion: Math.round(snapshot?.average_completion_rate || 0),
      avgScore,
      atRiskCount: atRiskCount // Match the manual count from student data
    };
  } catch (err) {
    console.error('getClassOverview error:', err);
    return {
      totalStudents: 0,
      avgCompletion: 0,
      avgScore: 0,
      atRiskCount: 0
    };
  }
}

/**
 * Get enrollment and completion trends for the last 30 days
 */
export async function getClassTrends(classId: string, days: number = 30) {
  const supabase = createSessionClient();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  const startDateStr = startDate.toISOString();

  try {
    // Get class students
    const { data: students } = await supabase
      .from('teacher_class_students')
      .select('student_id')
      .eq('class_id', classId)
      .is('deleted_at', null);

    const studentIds = (students || []).map((s: { student_id: string }) => s.student_id);
    if (studentIds.length === 0) return [];

    // Get enrollments in this period
    const { data: enrollments } = await supabase
      .from('enrollments')
      .select('created_at')
      .in('user_id', studentIds)
      .gte('created_at', startDateStr)
      .is('deleted_at', null);

    // Get completions in this period (status changed to 'completed')
    const { data: completions } = await supabase
      .from('enrollments')
      .select('updated_at')
      .in('user_id', studentIds)
      .eq('status', 'completed')
      .gte('updated_at', startDateStr)
      .is('deleted_at', null);

    // Group by day
    const trends: Record<string, { date: string, enrollments: number, completions: number }> = {};
    
    // Initialize days
    for (let i = 0; i <= days; i++) {
        const d = new Date();
        d.setDate(d.getDate() - (days - i));
        const dateStr = d.toISOString().split('T')[0];
        trends[dateStr] = { date: dateStr, enrollments: 0, completions: 0 };
    }

    (enrollments as any[])?.forEach((e: { created_at: string }) => {
      const date = e.created_at.split('T')[0];
      if (trends[date]) trends[date].enrollments++;
    });

    (completions as any[])?.forEach((c: { updated_at: string }) => {
      const date = c.updated_at.split('T')[0];
      if (trends[date]) trends[date].completions++;
    });

    return Object.values(trends);
  } catch (err) {
    console.error('getClassTrends error:', err);
    return [];
  }
}

/**
 * Get course-level performance for the class
 */
export async function getClassCoursePerformance(classId: string) {
  const supabase = createSessionClient();

  try {
    // 1. Get shared courses for this class
    const { data: sharedCourses, error } = await supabase
      .from('teacher_shared_courses')
      .select(`
        course_id,
        courses (
          title
        )
      `)
      .eq('class_id', classId)
      .is('deleted_at', null);

    if (error) throw error;

    // 2. Get students in class
    const { data: students } = await supabase
      .from('teacher_class_students')
      .select('student_id')
      .eq('class_id', classId)
      .is('deleted_at', null);

    const studentIds = (students || []).map((s: { student_id: string }) => s.student_id);
    if (studentIds.length === 0 || !sharedCourses) return [];

    // 3. For each course, calculate aggregate stats
    const courseStats = await Promise.all((sharedCourses as any[]).map(async (sc: any) => {
      const courseId = sc.course_id;
      const title = sc.courses?.title || 'Unknown Course';

      // Enrollments and completion rate
      const { data: enrollments } = await supabase
        .from('enrollments')
        .select('progress_percentage, status')
        .eq('course_id', courseId)
        .in('user_id', studentIds)
        .is('deleted_at', null);

      const enrolledCount = enrollments?.length || 0;
      const avgProgress = enrolledCount > 0
        ? Math.round((enrollments as any[])!.reduce((acc: number, curr: { progress_percentage: number }) => acc + (curr.progress_percentage || 0), 0) / enrolledCount)
        : 0;

      // Avg assessment score
      // Note: We need to find assessments linked to this course via modules
      const { data: assessmentAttempts } = await supabase
        .from('student_assessment_attempts')
        .select(`
          score,
          assessments!inner (
            id,
            module_id,
            modules!inner (
              course_id
            )
          )
        `)
        .eq('assessments.modules.course_id', courseId)
        .in('user_id', studentIds)
        .is('deleted_at', null);

      const scoreCount = assessmentAttempts?.length || 0;
      const avgScore = scoreCount > 0
        ? Math.round((assessmentAttempts as any[])!.reduce((acc: number, curr: { score: number }) => acc + (curr.score || 0), 0) / scoreCount)
        : 0;

      return {
        id: courseId,
        title,
        studentsEnrolled: enrolledCount,
        avgCompletion: avgProgress,
        avgScore
      };
    }));

    return courseStats;
  } catch (err) {
    console.error('getClassCoursePerformance error:', err);
    return [];
  }
}

/**
 * Get individual student performance in a class
 */
export async function getClassStudentPerformance(classId: string) {
  const supabase = createSessionClient();

  try {
    // 1. Get students and their profiles
    const { data: students, error } = await supabase
      .from('teacher_class_students')
      .select(`
        student_id,
        profiles!inner (
          full_name
        )
      `)
      .eq('class_id', classId)
      .is('deleted_at', null);

    if (error) throw error;

    const studentIds = (students as any[] || []).map((s: any) => s.student_id);
    if (studentIds.length === 0) return [];

    // 2. Get shared course IDs for this class
    const { data: sharedCourses } = await supabase
      .from('teacher_shared_courses')
      .select('course_id')
      .eq('class_id', classId)
      .is('deleted_at', null);

    const courseIds = (sharedCourses as any[] || []).map((sc: any) => sc.course_id);

    // 3. For each student, get detailed metrics
    const studentPerformance = await Promise.all((students as any[]).map(async (s: any) => {
      const studentId = s.student_id;
      const name = s.profiles?.full_name || 'Unknown Student';

      // Course metrics
      const { data: enrollments } = await supabase
        .from('enrollments')
        .select('course_id, progress_percentage, last_accessed_at, status')
        .eq('user_id', studentId)
        .in('course_id', courseIds)
        .is('deleted_at', null);

      const enrolledCount = enrollments?.length || 0;
      const avgProgress = enrolledCount > 0
        ? Math.round((enrollments as any[])!.reduce((acc: number, curr: { progress_percentage: number }) => acc + (curr.progress_percentage || 0), 0) / enrolledCount)
        : 0;

      // Latest activity date
      const lastActivity = enrollments?.length 
        ? (enrollments as any[]).reduce((max: string | null, curr: { last_accessed_at: string | null }) => {
            if (!curr.last_accessed_at) return max;
            return !max || new Date(curr.last_accessed_at) > new Date(max) ? curr.last_accessed_at : max;
          }, null as string | null)
        : null;

      // Assessment metrics
      // Better assessment query if multiple courses
      let finalAvgScore = 0;
      let failedLastTwo = false;

      if (courseIds.length > 0) {
          const { data: allAttempts } = await supabase
            .from('student_assessment_attempts')
            .select(`
              score,
              passed,
              created_at,
              assessments!inner (
                modules!inner (
                  course_id
                )
              )
            `)
            .in('assessments.modules.course_id', courseIds)
            .eq('user_id', studentId)
            .order('created_at', { ascending: false })
            .is('deleted_at', null);
          
          if (allAttempts && (allAttempts as any[]).length > 0) {
              finalAvgScore = Math.round((allAttempts as any[]).reduce((acc: number, curr: { score: number }) => acc + (curr.score || 0), 0) / (allAttempts as any[]).length);
              
              // Check if failed last 2
              if ((allAttempts as any[]).length >= 2) {
                  failedLastTwo = !(allAttempts as any[])[0].passed && !(allAttempts as any[])[1].passed;
              }
          }
      }

      // Determine status based on Story 9.4 requirements:
      // - Completed: Progress = 100% AND Score >= 50%
      // - On Track: Progress >= 50% AND Score >= 50%
      // - At Risk: Progress < 50% OR Score < 50%
      // - Inactive: No activity for 7 or more days
      
      let status: 'on_track' | 'at_risk' | 'inactive' | 'completed' = 'on_track';
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      
      const isInactive = lastActivity && new Date(lastActivity) < sevenDaysAgo;
      const isProgressLow = avgProgress < 50;
      const isScoreLow = enrolledCount > 0 && finalAvgScore < 50; // Only check score if they have enrolled in courses
      
      if (isProgressLow || isScoreLow || failedLastTwo) {
          status = 'at_risk';
      } else if (isInactive) {
          status = 'inactive';
      } else if (avgProgress === 100) {
          status = 'completed';
      } else if (avgProgress >= 50) {
          status = 'on_track';
      }

      const reasons: string[] = [];
      if (isScoreLow) reasons.push(`Low assessment score (${finalAvgScore}%)`);
      if (isProgressLow && enrolledCount > 0) reasons.push(avgProgress === 0 ? 'No learning progress yet' : `Slow learning progress (${avgProgress}%)`);
      if (failedLastTwo) reasons.push('Failed last 2 assessments');
      if (isInactive) reasons.push(`No activity since ${new Date(lastActivity!).toLocaleDateString()}`);

      return {
        student_id: studentId,
        student_name: name,
        courses_enrolled: enrolledCount,
        average_progress: avgProgress,
        average_assessment_score: finalAvgScore,
        last_activity_date: lastActivity,
        status,
        reasons
      };
    }));

    return studentPerformance;
  } catch (err) {
    console.error('getClassStudentPerformance error:', err);
    return [];
  }
}

/**
 * Get students needing attention
 */
export async function getAtRiskStudentsDetailed(classId: string) {
    const performance = await getClassStudentPerformance(classId);
    return (performance as any[]).filter((s: any) => s.status === 'at_risk' || s.status === 'inactive');
}
