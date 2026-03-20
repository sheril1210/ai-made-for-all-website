// API utilities for module delivery and progress tracking (Epic 4)

import { createClient } from '@/lib/supabase/client';
import type {
  Module,
  ModuleProgress,
  ModuleProgressStatus,
  LearningSession,
  ModuleWithProgress,
  CourseProgress,
  LearningActivity,
} from '@/types/module';
import type { DreyfusStage } from '@/types/course';
import { updateProgressionAfterCompletion } from '@/lib/services/dreyfus-service';

const supabase = createClient();

// ============================================================================
// Module Queries
// ============================================================================

/**
 * Get all modules for a course with progress
 */
export async function getCourseModules(
  courseId: string,
  userId?: string
): Promise<ModuleWithProgress[]> {
  const { data: modules, error } = await supabase
    .from('modules')
    .select('*')
    .eq('course_id', courseId)
    .is('deleted_at', null)
    .order('sequence', { ascending: true });

  if (error) throw error;

  if (!userId) {
    return modules || [];
  }

  // Get progress for all modules
  const { data: progressData } = await supabase
    .from('module_progress')
    .select('*')
    .eq('user_id', userId)
    .eq('course_id', courseId)
    .is('deleted_at', null);

  const progressMap = new Map(
    (progressData || []).map((p) => [p.module_id, p])
  );

  // Determine which modules are locked (sequential access)
  let lastCompletedIndex = -1;
  const modulesWithProgress: ModuleWithProgress[] = modules.map((module, index) => {
    const progress = progressMap.get(module.id);

    // Check if this module is locked
    const isLocked = index > lastCompletedIndex + 1;

    // Update last completed index
    if (progress?.status === 'completed') {
      lastCompletedIndex = index;
    }

    return {
      ...module,
      progress,
      isLocked,
    };
  });

  return modulesWithProgress;
}

/**
 * Get a single module by slug
 */
export async function getModuleBySlug(
  courseSlug: string,
  moduleSlug: string
): Promise<Module | null> {
  const { data, error } = await supabase
    .from('modules')
    .select('*, courses!inner(*)')
    .eq('slug', moduleSlug)
    .eq('courses.slug', courseSlug)
    .is('deleted_at', null)
    .single();

  if (error) return null;
  return data;
}

// ============================================================================
// Progress Tracking
// ============================================================================

/**
 * Create or update module progress
 */
export async function upsertModuleProgress(
  progress: Partial<ModuleProgress> & {
    user_id: string;
    module_id: string;
    course_id: string;
  }
): Promise<ModuleProgress> {
  // 1. Check for existing active record
  const { data: existing } = await supabase
    .from('module_progress')
    .select('id')
    .eq('user_id', progress.user_id)
    .eq('module_id', progress.module_id)
    .is('deleted_at', null)
    .maybeSingle();

  let result;
  const timestamp = new Date().toISOString();

  if (existing) {
    // 2. Update existing
    result = await supabase
      .from('module_progress')
      .update({
        ...progress,
        last_accessed_at: timestamp,
        updated_at: timestamp,
      })
      .eq('id', existing.id)
      .select()
      .single();
  } else {
    // 3. Insert new
    result = await supabase
      .from('module_progress')
      .insert({
        ...progress,
        last_accessed_at: timestamp,
        updated_at: timestamp,
      })
      .select()
      .single();
  }

  if (result.error) throw result.error;
  return result.data;
}

/**
 * Get module progress for a user
 */
export async function getModuleProgress(
  userId: string,
  moduleId: string
): Promise<ModuleProgress | null> {
  const { data, error } = await supabase
    .from('module_progress')
    .select('*')
    .eq('user_id', userId)
    .eq('module_id', moduleId)
    .is('deleted_at', null)
    .single();

  if (error) return null;
  return data;
}

/**
 * Update module progress percentage (for autosave)
 */
export async function updateProgressPercentage(
  userId: string,
  moduleId: string,
  progressPercentage: number
): Promise<void> {
  const { error } = await supabase
    .from('module_progress')
    .update({
      progress_percentage: progressPercentage,
      last_accessed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', userId)
    .eq('module_id', moduleId);

  if (error) throw error;
}

/**
 * Mark module as complete
 */

/**
 * Mark supplementary files as viewed
 */
export async function markSupplementaryViewed(
  userId: string,
  moduleId: string,
  courseId: string
): Promise<void> {
  const { error } = await supabase
    .from('module_progress')
    .upsert(
      {
        user_id: userId,
        module_id: moduleId,
        course_id: courseId,
        supplementary_viewed: true,
        last_accessed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: 'user_id,module_id',
      }
    );

  if (error) throw error;
}

/**
 * Mark module as complete (conditionally)
 */
export async function markModuleComplete(
  userId: string,
  moduleId: string,
  courseId: string
): Promise<{ status: ModuleProgressStatus; message?: string }> {
  // 1. Check if module has supplementary files
  const { data: files } = await supabase
    .from('module_files')
    .select('id')
    .eq('module_id', moduleId)
    .is('deleted_at', null);

  const hasSupplementary = files && files.length > 0;

  // 2. Get current progress to check supplementary_viewed
  const { data: currentProgress } = await supabase
    .from('module_progress')
    .select('supplementary_viewed')
    .eq('user_id', userId)
    .eq('module_id', moduleId)
    .single();

  const supplementaryViewed = currentProgress?.supplementary_viewed || false;

  // 3. Determine if we can mark as completed
  // Requirement: Video >= 90% (handled by caller passing this intent) AND (no files OR files viewed)
  if (hasSupplementary && !supplementaryViewed) {
    // Cannot mark as completed yet
    return {
      status: 'in_progress',
      message: 'Please review supplementary materials to complete this module'
    };
  }

  // 4. Mark as completed
  const { error } = await supabase
    .from('module_progress')
    .upsert(
      {
        user_id: userId,
        module_id: moduleId,
        course_id: courseId,
        status: 'completed',
        progress_percentage: 100,
        completed_at: new Date().toISOString(),
        last_accessed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: 'user_id,module_id',
      }
    );

  if (error) throw error;

  // 5. Robustly Recalculate Course Progress (Fix for premature completion)
  // We calculate this manually to ensure accuracy, overriding any potential DB trigger issues.

  // Get total active modules
  // Reuse adminSupabase if we had passed it, but here we don't have it easily available in params.
  // Using generic client is fine as long as RLS allows reading modules (which it should for public/authenticated)
  const { data: allModules, error: modulesError } = await supabase
    .from('modules')
    .select('id')
    .eq('course_id', courseId)
    .is('deleted_at', null);

  // Get completed modules
  const { data: completedProgress, error: progressError } = await supabase
    .from('module_progress')
    .select('module_id')
    .eq('user_id', userId)
    .eq('course_id', courseId)
    .eq('status', 'completed')
    .is('deleted_at', null);

  if (!modulesError && !progressError && allModules && completedProgress) {
    const totalModules = allModules.length;
    const completedCount = completedProgress.length;

    // ROBUST CHECK: Verify every active module is completed
    const completedModuleIds = new Set(completedProgress.map(p => p.module_id));
    const isActuallyComplete = totalModules > 0 && allModules.every(m => completedModuleIds.has(m.id));

    const progress = totalModules > 0
      ? Math.round((completedCount / totalModules) * 100)
      : 0;

    await supabase
      .from('enrollments')
      .update({
        progress_percentage: progress,
        last_accessed_at: new Date().toISOString(),
        ...(isActuallyComplete
          ? { completed_at: new Date().toISOString(), status: 'completed' }
          : { status: 'in_progress', completed_at: null }) // Revert to in_progress if not truly complete
      })
      .eq('user_id', userId)
      .eq('course_id', courseId);

    // 6. Update Dreyfus Progression if course is completed
    if (isActuallyComplete) {
      const { data: courseData } = await supabase
        .from('courses')
        .select('dreyfus_stage')
        .eq('id', courseId)
        .single();

      if (courseData) {
        await updateProgressionAfterCompletion(
          userId,
          'course',
          courseData.dreyfus_stage as DreyfusStage
        );
      }
    }
  }

  return { status: 'completed' };
}

// ============================================================================
// Learning Sessions
// ============================================================================

/**
 * Start a new learning session
 */
export async function startLearningSession(
  userId: string,
  moduleId: string
): Promise<LearningSession> {
  const { data, error } = await supabase
    .from('learning_sessions')
    .insert({
      user_id: userId,
      module_id: moduleId,
      session_start: new Date().toISOString(),
      session_end: null,
      duration_seconds: 0,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * End a learning session
 */
export async function endLearningSession(sessionId: string): Promise<void> {
  const sessionEnd = new Date().toISOString();

  // Get session start time
  const { data: session, error: fetchError } = await supabase
    .from('learning_sessions')
    .select('session_start')
    .eq('id', sessionId)
    .single();

  if (fetchError) throw fetchError;

  const durationSeconds = Math.floor(
    (new Date(sessionEnd).getTime() - new Date(session.session_start).getTime()) / 1000
  );

  const { error } = await supabase
    .from('learning_sessions')
    .update({
      session_end: sessionEnd,
      duration_seconds: durationSeconds,
    })
    .eq('id', sessionId);

  if (error) throw error;

  // Update total time spent in module_progress
  const { data: sessionData } = await supabase
    .from('learning_sessions')
    .select('module_id, user_id')
    .eq('id', sessionId)
    .single();

  if (sessionData) {
    const { data: progress } = await supabase
      .from('module_progress')
      .select('time_spent_seconds')
      .eq('user_id', sessionData.user_id)
      .eq('module_id', sessionData.module_id)
      .is('deleted_at', null)
      .single();

    if (progress) {
      await supabase
        .from('module_progress')
        .update({
          time_spent_seconds: (progress.time_spent_seconds || 0) + durationSeconds,
        })
        .eq('user_id', sessionData.user_id)
        .eq('module_id', sessionData.module_id);
    }
  }
}

// ============================================================================
// Course Progress
// ============================================================================

/**
 * Get course progress for a user
 */
export async function getCourseProgress(
  userId: string,
  courseId: string
): Promise<CourseProgress> {
  const { data, error } = await supabase.rpc('get_course_progress', {
    p_user_id: userId,
    p_course_id: courseId,
  });

  if (error) throw error;

  const { data: lastModule } = await supabase.rpc('get_last_accessed_module', {
    p_user_id: userId,
    p_course_id: courseId,
  });

  const { data: timeSpent } = await supabase.rpc('get_course_time_spent', {
    p_user_id: userId,
    p_course_id: courseId,
  });

  const { data: modules } = await supabase
    .from('modules')
    .select('id')
    .eq('course_id', courseId)
    .is('deleted_at', null);

  const { data: completedModules } = await supabase
    .from('module_progress')
    .select('id')
    .eq('user_id', userId)
    .eq('course_id', courseId)
    .eq('status', 'completed')
    .is('deleted_at', null);

  return {
    course_id: courseId,
    total_modules: modules?.length || 0,
    completed_modules: completedModules?.length || 0,
    progress_percentage: data || 0,
    last_accessed_module_id: lastModule || null,
    time_spent_seconds: timeSpent || 0,
  };
}

/**
 * Get last accessed course for "Continue Learning"
 */
/**
 * Get the "Continue Learning" node for a user
 * Logic:
 * 1. Get most recent module activity
 * 2. If module is in_progress, return that module
 * 3. If module is completed, find next module in course
 * 4. If course is completed, find next enrolled course with incomplete modules
 */
export async function getContinueLearningNode(
  userId: string
): Promise<{
  courseId: string;
  moduleId: string;
  courseSlug: string;
  moduleSlug: string;
  courseTitle: string;
  moduleTitle: string;
  thumbnailUrl: string | null;
  progress: number;
  totalModules: number;
  completedModules: number;
} | null> {
  // 1. Get most recent activity from module_progress
  const { data: lastActivity } = await supabase
    .from('module_progress')
    .select(`
      course_id, 
      module_id, 
      status, 
      last_accessed_at,
      courses!inner (id, slug, title, thumbnail_url),
      modules!inner (id, slug, title, sequence)
    `)
    .eq('user_id', userId)
    .is('deleted_at', null)
    .order('last_accessed_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!lastActivity) {
    // No activity? Check for any enrollment to start
    const { data: enrollment } = await supabase
      .from('enrollments')
      .select('course_id, courses!inner(id, slug, title, thumbnail_url)')
      .eq('user_id', userId)
      .eq('status', 'in_progress')
      .is('deleted_at', null)
      .order('enrolled_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (enrollment) {
      // Get first module of this course
      const { data: firstModule } = await supabase
        .from('modules')
        .select('id, slug, title')
        .eq('course_id', enrollment.course_id)
        .order('sequence', { ascending: true })
        .limit(1)
        .maybeSingle();

      if (firstModule) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const courseData: any = Array.isArray(enrollment.courses) ? enrollment.courses[0] : enrollment.courses;
        return {
          courseId: courseData.id, // TS still complains if not handled, so use courseData
          moduleId: firstModule.id,
          courseSlug: courseData.slug,
          moduleSlug: firstModule.slug,
          courseTitle: courseData.title,
          moduleTitle: firstModule.title,
          thumbnailUrl: courseData.thumbnail_url,
          progress: 0,
          totalModules: 0, // Should calculate real counts if needed, but 0 is safe fallbacks
          completedModules: 0
        };
      }
    }
    return null;
  }

  // Helper to get course stats
  const getCourseStats = async (cId: string) => {
    const { data: modCount } = await supabase
      .from('modules')
      .select('id', { count: 'exact' })
      .eq('course_id', cId)
      .is('deleted_at', null);

    const { data: compCount } = await supabase
      .from('module_progress')
      .select('id', { count: 'exact' })
      .eq('user_id', userId)
      .eq('course_id', cId)
      .eq('status', 'completed')
      .is('deleted_at', null);

    return { total: modCount?.length || 0, completed: compCount?.length || 0 };
  };

  // 2. If valid activity found
  const course = Array.isArray(lastActivity.courses) ? lastActivity.courses[0] : lastActivity.courses;
  const currentModule = Array.isArray(lastActivity.modules) ? lastActivity.modules[0] : lastActivity.modules;

  if (!course || !currentModule) return null;

  // If last module was completed, try to find next one
  if (lastActivity.status === 'completed') {
    // Find next module in same course
    const { data: nextModule } = await supabase
      .from('modules')
      .select('id, slug, title, sequence')
      .eq('course_id', course.id)
      .gt('sequence', currentModule.sequence)
      .order('sequence', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (nextModule) {
      const stats = await getCourseStats(course.id);
      return {
        courseId: course.id,
        moduleId: nextModule.id,
        courseSlug: course.slug,
        moduleSlug: nextModule.slug,
        courseTitle: course.title,
        moduleTitle: nextModule.title,
        thumbnailUrl: course.thumbnail_url,
        progress: Math.round((stats.completed / (stats.total || 1)) * 100),
        totalModules: stats.total,
        completedModules: stats.completed
      };
    } else {
      // Course finished? Look for another in-progress course
      const { data: otherEnrollment } = await supabase
        .from('enrollments')
        .select('course_id, courses!inner(id, slug, title, thumbnail_url)')
        .eq('user_id', userId)
        .eq('status', 'in_progress')
        .neq('course_id', course.id) // Not the just-finished one
        .is('deleted_at', null)
        .order('last_accessed_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (otherEnrollment) {
        // Find first incomplete module for this other course
        // (Simply getting first module for now as simplification, or we'd need complex "first incomplete" query)
        const { data: firstMod } = await supabase
          .from('modules')
          .select('id, slug, title')
          .eq('course_id', otherEnrollment.course_id)
          .order('sequence', { ascending: true })
          .limit(1)
          .single();

        if (firstMod) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const courseData: any = Array.isArray(otherEnrollment.courses) ? otherEnrollment.courses[0] : otherEnrollment.courses;
          const stats = await getCourseStats(otherEnrollment.course_id);
          return {
            courseId: courseData.id,
            moduleId: firstMod.id,
            courseSlug: courseData.slug,
            moduleSlug: firstMod.slug,
            courseTitle: courseData.title,
            moduleTitle: firstMod.title,
            thumbnailUrl: courseData.thumbnail_url,
            progress: Math.round((stats.completed / (stats.total || 1)) * 100),
            totalModules: stats.total,
            completedModules: stats.completed
          };
        }
      }

      // If no other courses, just return completed state of this one? 
      // Or maybe the user really has finished everything.
      // For now, return the last completed one but UI might show "Completed"
      const stats = await getCourseStats(course.id);
      return {
        courseId: course.id,
        moduleId: currentModule.id,
        courseSlug: course.slug,
        moduleSlug: currentModule.slug,
        courseTitle: course.title,
        moduleTitle: currentModule.title,
        thumbnailUrl: course.thumbnail_url,
        progress: 100,
        totalModules: stats.total,
        completedModules: stats.completed
      };
    }
  }

  // Else, return the in-progress module
  const stats = await getCourseStats(course.id);
  return {
    courseId: course.id,
    moduleId: currentModule.id,
    courseSlug: course.slug,
    moduleSlug: currentModule.slug,
    courseTitle: course.title,
    moduleTitle: currentModule.title,
    thumbnailUrl: course.thumbnail_url,
    progress: Math.round((stats.completed / (stats.total || 1)) * 100),
    totalModules: stats.total,
    completedModules: stats.completed
  };
}

/**
 * Get last accessed course for "Continue Learning"
 * @deprecated Use getContinueLearningNode instead for smarter resolution
 */
export async function getLastAccessedCourse(
  userId: string
): Promise<{ courseId: string; moduleId: string } | null> {
  const node = await getContinueLearningNode(userId);
  if (!node) return null;
  return {
    courseId: node.courseId,
    moduleId: node.moduleId
  };
}

// ============================================================================
// Learning History
// ============================================================================

/**
 * Get learning history for a user
 */
interface HistoryFilters {
  limit?: number;
  courseId?: string;
  type?: 'all' | 'enrolled' | 'completed';
  startDate?: Date;
  endDate?: Date;
}

/**
 * Get learning history for a user with filters
 */
export async function getLearningHistory(
  userId: string,
  options: HistoryFilters = {}
): Promise<LearningActivity[]> {
  const { limit = 50, courseId, type = 'all', startDate, endDate } = options;
  const activities: LearningActivity[] = [];

  // Helper to apply filters to query
  const applyFilters = (query: any, dateField: string) => {
    if (courseId) query.eq('course_id', courseId);
    if (startDate) query.gte(dateField, startDate.toISOString());
    if (endDate) query.lte(dateField, endDate.toISOString());
    return query;
  };

  // 1. Get completed modules (if type is all or completed)
  if (type === 'all' || type === 'completed') {
    let query = supabase
      .from('module_progress')
      .select(
        `
        id,
        completed_at,
        time_spent_seconds,
        module_id,
        course_id,
        modules (title),
        courses (title)
      `
      )
      .eq('user_id', userId)
      .eq('status', 'completed')
      .is('deleted_at', null)
      .order('completed_at', { ascending: false })
      .limit(limit);

    query = applyFilters(query, 'completed_at');
    const { data: completedModules } = await query;

    if (completedModules) {
      activities.push(
        ...completedModules
          .filter((m) => m.completed_at)
          .map((m) => ({
            id: m.id,
            type: 'module_completed' as const,
            course_name: (m.courses as any)?.title || 'Unknown Course',
            module_name: (m.modules as any)?.title || 'Unknown Module',
            timestamp: m.completed_at!,
            duration_seconds: m.time_spent_seconds,
          }))
      );
    }
  }

  // 2. Get enrollments (if type is all or enrolled/completed)
  // Logic: "enrolled" type means course enrollment events. "completed" could mean course completions.
  // The current UI might want to separate these, or group them.
  // For 'all', we get everything.
  // For 'enrolled', we get enrollments.
  // For 'completed', we get course completions + module completions.

  const shouldFetchEnrollments = type === 'all' || type === 'enrolled';
  const shouldFetchCourseCompletions = type === 'all' || type === 'completed';

  if (shouldFetchEnrollments || shouldFetchCourseCompletions) {
    const query = supabase
      .from('enrollments')
      .select(
        `
        id,
        enrolled_at,
        completed_at,
        course_id,
        courses (title)
      `
      )
      .eq('user_id', userId)
      .is('deleted_at', null)
      .order('enrolled_at', { ascending: false })
      .limit(limit);

    if (courseId) query.eq('course_id', courseId);
    // Note: Date filtering on enrollments is tricky because we have two dates.
    // Simplifying: If filtering by date, we might miss some events if we only check one field.
    // But typically user filters by "activity date".
    // For now, let's loose filter or check both if 'all'.

    // Actually, simpler approach: Fetch reasonably enough and filter in memory if volume is low, 
    // or run separate queries for strict filtering. Given likely < 1000 items, memory filter is acceptable after fetching recent ones,
    // but DB filter is better for pagination.

    // Strict DB filtering:
    // This is hard to do in one query for both enrolled_at and completed_at.
    // So we fetch if EITHER matches (OR condition) -- Supabase .or()

    if (startDate || endDate) {
      // Advanced date filtering optional for MVP, but let's try basic validity check
      // If searching specific range, we should apply it to the relevant timestamp for the event type.
    }

    const { data: enrollments } = await query;

    if (enrollments) {
      enrollments.forEach((e) => {
        const courseName = (e.courses as any)?.title || 'Unknown Course';

        // Add Enrollment Event
        if (shouldFetchEnrollments) {
          // check date filter for enrolled_at
          if ((!startDate || new Date(e.enrolled_at) >= startDate) &&
            (!endDate || new Date(e.enrolled_at) <= endDate)) {
            activities.push({
              id: `enrolled-${e.id}`,
              type: 'course_enrolled',
              course_name: courseName,
              timestamp: e.enrolled_at,
            });
          }
        }

        // Add Completion Event
        if (shouldFetchCourseCompletions && e.completed_at) {
          // check date filter for completed_at
          if ((!startDate || new Date(e.completed_at) >= startDate) &&
            (!endDate || new Date(e.completed_at) <= endDate)) {
            activities.push({
              id: `completed-${e.id}`,
              type: 'course_completed',
              course_name: courseName,
              timestamp: e.completed_at,
            });
          }
        }
      });
    }
  }

  // Sort combined results
  activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  // Re-slice to limit (since we might have fetched limit*2 items)
  return activities.slice(0, limit);
}

/**
 * Get learning statistics for a user
 */
export async function getLearningStatistics(userId: string): Promise<{
  total_time_spent: number;
  total_modules_completed: number;
  total_courses_completed: number;
  current_streak: number;
}> {
  const { data: timeSpent } = await supabase
    .from('module_progress')
    .select('time_spent_seconds')
    .eq('user_id', userId)
    .is('deleted_at', null);

  const { data: completedModules } = await supabase
    .from('module_progress')
    .select('id')
    .eq('user_id', userId)
    .eq('status', 'completed')
    .is('deleted_at', null);

  const { data: completedCourses } = await supabase
    .from('enrollments')
    .select('id')
    .eq('user_id', userId)
    .eq('status', 'completed')
    .is('deleted_at', null);

  const totalTimeSpent = timeSpent?.reduce((sum, p) => sum + (p.time_spent_seconds || 0), 0) || 0;

  return {
    total_time_spent: totalTimeSpent,
    total_modules_completed: completedModules?.length || 0,
    total_courses_completed: completedCourses?.length || 0,
    current_streak: 0, // TODO: Calculate streak in future
  };
}
