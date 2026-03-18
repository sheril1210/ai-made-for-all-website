'use server'

/**
 * Server Actions for Teacher Dashboard
 * Story 8.9: Teacher Dashboard Overview with Class Widgets
 */

import { createAdminClient, createSessionClient } from '@/lib/supabase/server'
import { 
  TeacherDashboardStats, 
  ClassCard, 
  StudentActivity, 
  LessonPlan 
} from '@/types/teacher'
import { listLessonPlans, getClassProgress } from '@/lib/db/teacher'

/**
 * Get teacher dashboard stats
 * Uses admin client because it needs to query across multiple tables/relationships
 * that might have complex RLS or require service role access for aggregation.
 */
export async function getTeacherDashboardStats(
  teacherId: string
): Promise<{ data: TeacherDashboardStats | null; error: Error | null }> {
  const supabaseAdmin = createAdminClient()
  
  try {
    // 1. Get total classes
    const { count: totalClasses } = await supabaseAdmin
      .from('teacher_classes')
      .select('*', { count: 'exact', head: true })
      .eq('teacher_id', teacherId)
      .is('deleted_at', null);

    // 2. Get all student IDs in teacher's classes
    const { data: classStudentsData } = await supabaseAdmin
      .from('teacher_classes')
      .select('teacher_class_students(student_id)')
      .eq('teacher_id', teacherId)
      .is('deleted_at', null)
      .is('teacher_class_students.deleted_at', null);

    const studentIds = Array.from(new Set(
      (classStudentsData || [])
        .flatMap(cs => (cs.teacher_class_students as any[] || []).map(s => s.student_id))
    ));
    
    const totalStudents = studentIds.length;

    // 3. Identify all courses relevant to this teacher for Q&A moderation
    // (We still need this for moderation, but grading will be student-based)
    const [ 
      { data: createdCourses }, 
      { data: classSharedCourses }, 
      { data: systemCourses },
      { data: adminCreatedCourses }
    ] = await Promise.all([
      // Courses teacher created
      supabaseAdmin.from('courses').select('id').eq('created_by', teacherId).is('deleted_at', null),
      
      // Courses shared with any of the teacher's classes
      supabaseAdmin.from('teacher_classes')
        .select('teacher_shared_courses!inner(course_id)')
        .eq('teacher_id', teacherId)
        .is('deleted_at', null)
        .is('teacher_shared_courses.deleted_at', null),
      
      // Truly system courses (no creator)
      supabaseAdmin.from('courses').select('id').is('created_by', null).is('deleted_at', null),
      
      // Courses created by ANY admin
      supabaseAdmin.from('courses')
        .select('id, profiles!inner(profile_roles!inner(roles!inner(name)))')
        .eq('profiles.profile_roles.roles.name', 'admin')
        .is('deleted_at', null)
        .is('profiles.deleted_at', null)
        .is('profiles.profile_roles.deleted_at', null)
    ]);

    const classSharedCourseIds = (classSharedCourses || [])
      .flatMap(c => (c.teacher_shared_courses as any[] || []).map(sc => sc.course_id));

    const relevantCourseIds = Array.from(new Set([
      ...(createdCourses || []).map(c => c.id),
      ...classSharedCourseIds,
      ...(systemCourses || []).map(c => c.id),
      ...(adminCreatedCourses || []).map(c => c.id)
    ]));

    // 4. Get pending Q&A moderation count
    let qaPendingCount = 0;
    if (relevantCourseIds.length > 0) {
      const { count: pendingQuestions } = await supabaseAdmin
        .from('qa_questions')
        .select('*', { count: 'exact', head: true })
        .in('course_id', relevantCourseIds)
        .eq('status', 'pending_moderation')
        .is('deleted_at', null);

      const { count: pendingReplies } = await supabaseAdmin
        .from('qa_replies')
        .select('*, qa_questions!inner(course_id)', { count: 'exact', head: true })
        .in('qa_questions.course_id', relevantCourseIds)
        .eq('status', 'pending_moderation')
        .is('deleted_at', null);

      qaPendingCount = (pendingQuestions || 0) + (pendingReplies || 0);
    }

    // 5. Get pending grading count (Strict Requirement Compliance)
    // Part A: Submissions for courses created by this teacher (All students)
    // Part B: Submissions for other relevant courses (Only students in teacher's classes)
    const ownedCourseIds = (createdCourses || []).map(c => c.id);
    const otherCourseIds = relevantCourseIds.filter(id => !ownedCourseIds.includes(id));

    let pendingGradingCount = 0;

    // Execute Part A & B in parallel
    const [ownedResults, sharedResults] = await Promise.all([
      // Part A: Owned Course Submissions
      ownedCourseIds.length > 0 
        ? supabaseAdmin
            .from('student_assessment_attempts')
            .select('id, assessments!inner(modules!inner(course_id))', { count: 'exact', head: true })
            .in('assessments.modules.course_id', ownedCourseIds)
            .eq('status', 'submitted')
            .is('deleted_at', null)
        : Promise.resolve({ count: 0 }),
      
      // Part B: Shared/Other Course Submissions (Filtered by Student IDs)
      (otherCourseIds.length > 0 && studentIds.length > 0)
        ? supabaseAdmin
            .from('student_assessment_attempts')
            .select('id, assessments!inner(modules!inner(course_id))', { count: 'exact', head: true })
            .in('assessments.modules.course_id', otherCourseIds)
            .in('user_id', studentIds)
            .eq('status', 'submitted')
            .is('deleted_at', null)
        : Promise.resolve({ count: 0 })
    ]);

    pendingGradingCount = (ownedResults.count || 0) + (sharedResults.count || 0);

    const stats: TeacherDashboardStats = {
      total_classes: totalClasses || 0,
      total_students: totalStudents || 0,
      pending_grading: pendingGradingCount,
      qa_pending_moderation: qaPendingCount,
    };

    return { data: stats, error: null };
  } catch (err) {
    console.error('Error in getTeacherDashboardStats:', err);
    return {
      data: null,
      error: err instanceof Error ? err : new Error('Unknown error'),
    };
  }
}

/**
 * Get class cards for teacher dashboard
 */
export async function getClassCardsForTeacher(
  teacherId: string
): Promise<{ data: ClassCard[]; error: Error | null }> {
  const sessionClient = createSessionClient()
  
  try {
    // 1. Verify authorization
    const { data: { user } } = await sessionClient.auth.getUser()
    if (!user || user.id !== teacherId) {
      return { data: [], error: new Error('Unauthorized') }
    }

    // 2. Use admin client for robust data fetching (bypassing potentially misconfigured RLS)
    const supabaseAdmin = createAdminClient()
    const { data: classes, error } = await supabaseAdmin
      .from('teacher_classes')
      .select('*')
      .eq('teacher_id', teacherId)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })

    if (error) {
      return { data: [], error: new Error(error.message) }
    }

    const classCards: ClassCard[] = await Promise.all(
      (classes || []).map(async (c: any) => {
        const { count: studentCount } = await supabaseAdmin
          .from('teacher_class_students')
          .select('*', { count: 'exact', head: true })
          .eq('class_id', c.id)
          .is('deleted_at', null)

        const { data: progress } = await getClassProgress(c.id, supabaseAdmin)

        return {
          id: c.id,
          class_name: c.class_name,
          student_count: studentCount || 0,
          average_progress: progress?.average_completion_rate || 0,
          students_at_risk: progress?.students_at_risk || 0,
        }
      })
    )

    return { data: classCards, error: null }
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

/**
 * Get recent student activity
 */
export async function getRecentStudentActivity(
  teacherId: string,
  limit: number = 10
): Promise<{ data: StudentActivity[]; error: Error | null }> {
  const sessionClient = createSessionClient()
  try {
    // 1. Verify authorization
    const { data: { user } } = await sessionClient.auth.getUser()
    if (!user || user.id !== teacherId) {
      return { data: [], error: new Error('Unauthorized') }
    }

    const supabaseAdmin = createAdminClient()
    const { data: classes } = await supabaseAdmin
      .from('teacher_classes')
      .select('id')
      .eq('teacher_id', teacherId)
      .is('deleted_at', null)

    const classIds = (classes || []).map(c => c.id)
    if (classIds.length === 0) return { data: [], error: null }

    const { data: classStudents } = await supabaseAdmin
      .from('teacher_class_students')
      .select('student_id')
      .in('class_id', classIds)
      .is('deleted_at', null)

    const studentIds = Array.from(new Set((classStudents || []).map(s => s.student_id)))
    if (studentIds.length === 0) return { data: [], error: null }

    // Fetch activities
    const [courseCompletions, assessmentPasses, certificates] = await Promise.all([
      supabaseAdmin
        .from('enrollments')
        .select('user_id, updated_at, courses(title), profiles(full_name)')
        .in('user_id', studentIds)
        .eq('status', 'completed')
        .is('deleted_at', null)
        .order('updated_at', { ascending: false })
        .limit(limit),
      supabaseAdmin
        .from('student_assessment_attempts')
        .select('id, user_id, submitted_at, passed, assessments(title), profiles(full_name)')
        .in('user_id', studentIds)
        .eq('passed', true)
        .eq('status', 'graded')
        .is('deleted_at', null)
        .order('submitted_at', { ascending: false })
        .limit(limit),
      supabaseAdmin
        .from('certificates')
        .select('id, user_id, created_at, course_id, courses(title), profiles(full_name)')
        .in('user_id', studentIds)
        .is('deleted_at', null)
        .order('created_at', { ascending: false })
        .limit(limit)
    ])

    const activities: StudentActivity[] = [
      ...(courseCompletions.data || []).map((c: any) => ({
        id: `course-${c.user_id}-${c.updated_at}`,
        student_id: c.user_id,
        student_name: c.profiles?.full_name || 'Student',
        activity_type: 'course_completed' as const,
        activity_description: `completed "${c.courses?.title}"`,
        timestamp: c.updated_at,
        course_title: c.courses?.title,
      })),
      ...(assessmentPasses.data || []).map((a: any) => ({
        id: a.id,
        student_id: a.user_id,
        student_name: a.profiles?.full_name || 'Student',
        activity_type: 'assessment_passed' as const,
        activity_description: `passed "${a.assessments?.title}"`,
        timestamp: a.submitted_at,
        assessment_title: a.assessments?.title,
      })),
      ...(certificates.data || []).map((cert: any) => ({
        id: cert.id,
        student_id: cert.user_id,
        student_name: cert.profiles?.full_name || 'Student',
        activity_type: 'certificate_earned' as const,
        activity_description: `earned a certificate for "${cert.courses?.title}"`,
        timestamp: cert.created_at,
        course_title: cert.courses?.title,
      }))
    ]

    const sortedActivities = activities
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit)

    return { data: sortedActivities, error: null }
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

/**
 * Get lesson plan recommendations
 */
export async function getLessonPlanRecommendations(
  teacherId: string,
  limit: number = 3
): Promise<{ data: LessonPlan[]; contextMessage: string; error: Error | null }> {
  const sessionClient = createSessionClient()
  try {
    // 1. Verify authorization
    const { data: { user } } = await sessionClient.auth.getUser()
    if (!user || user.id !== teacherId) {
      return { data: [], contextMessage: "Check out our top lesson plans:", error: null }
    }

    const supabaseAdmin = createAdminClient()
    const { data: classes } = await supabaseAdmin
      .from('teacher_classes')
      .select('id')
      .eq('teacher_id', teacherId)
      .is('deleted_at', null)

    const classIds = (classes || []).map(c => c.id)
    if (classIds.length === 0) {
      const { data } = await listLessonPlans({}, 1, limit)
      return { data: data || [], contextMessage: "Check out our top lesson plans:", error: null }
    }

    const { data: classStudents } = await supabaseAdmin
      .from('teacher_class_students')
      .select('student_id')
      .in('class_id', classIds)
      .is('deleted_at', null)

    const studentIds = Array.from(new Set((classStudents || []).map(s => s.student_id)))
    if (studentIds.length === 0) {
      const { data } = await listLessonPlans({}, 1, limit)
      return { data: data || [], contextMessage: "Check out our top lesson plans:", error: null }
    }

    const { data: enrollments } = await supabaseAdmin
      .from('enrollments')
      .select('courses(subject)')
      .in('user_id', studentIds)
      .is('deleted_at', null)

    const subjects = (enrollments || [])
      .map((e: any) => e.courses?.subject)
      .filter(Boolean)

    const subjectCounts = subjects.reduce((acc: any, s) => {
      acc[s] = (acc[s] || 0) + 1
      return acc
    }, {})

    const topSubject = Object.entries(subjectCounts)
      .sort(([, a]: any, [, b]: any) => b - a)[0]?.[0]

    if (topSubject) {
      const { data: recommendations } = await listLessonPlans({ subject: topSubject }, 1, limit)
      if (recommendations && recommendations.length > 0) {
        return {
          data: recommendations,
          contextMessage: `Your students are learning ${topSubject}. Check out these lesson plans:`,
          error: null
        }
      }
    }

    const { data: fallback } = await listLessonPlans({}, 1, limit)
    return { data: fallback || [], contextMessage: "Check out our top lesson plans:", error: null }
  } catch (err) {
    return {
      data: [],
      contextMessage: "Check out our top lesson plans:",
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}
