// API utilities for module delivery and progress tracking (Epic 4)

import { createClient } from '@/lib/supabase/client';
import type {
  Module,
  ModuleProgress,
  LearningSession,
  ModuleWithProgress,
  CourseProgress,
  LearningActivity,
} from '@/types/module';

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
  const { data, error } = await supabase
    .from('module_progress')
    .upsert(
      {
        ...progress,
        last_accessed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: 'user_id,module_id',
      }
    )
    .select()
    .single();

  if (error) throw error;
  return data;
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
export async function markModuleComplete(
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
export async function getLastAccessedCourse(
  userId: string
): Promise<{ courseId: string; moduleId: string } | null> {
  const { data, error } = await supabase
    .from('module_progress')
    .select('course_id, module_id, last_accessed_at')
    .eq('user_id', userId)
    .is('deleted_at', null)
    .order('last_accessed_at', { ascending: false })
    .limit(1)
    .single();

  if (error) return null;

  return {
    courseId: data.course_id,
    moduleId: data.module_id,
  };
}

// ============================================================================
// Learning History
// ============================================================================

/**
 * Get learning history for a user
 */
export async function getLearningHistory(
  userId: string,
  limit = 50
): Promise<LearningActivity[]> {
  const activities: LearningActivity[] = [];

  // Get completed modules
  const { data: completedModules } = await supabase
    .from('module_progress')
    .select(
      `
      id,
      completed_at,
      time_spent_seconds,
      modules (title),
      courses (title)
    `
    )
    .eq('user_id', userId)
    .eq('status', 'completed')
    .is('deleted_at', null)
    .order('completed_at', { ascending: false })
    .limit(limit);

  if (completedModules) {
    activities.push(
      ...completedModules
        .filter((m) => m.completed_at)
        .map((m) => ({
          id: m.id,
          type: 'module_completed' as const,
          course_name: (m.courses as any).title,
          module_name: (m.modules as any).title,
          timestamp: m.completed_at!,
          duration_seconds: m.time_spent_seconds,
        }))
    );
  }

  // Get enrollments
  const { data: enrollments } = await supabase
    .from('enrollments')
    .select(
      `
      id,
      enrolled_at,
      completed_at,
      courses (title)
    `
    )
    .eq('user_id', userId)
    .is('deleted_at', null)
    .order('enrolled_at', { ascending: false })
    .limit(limit);

  if (enrollments) {
    activities.push(
      ...enrollments.map((e) => ({
        id: e.id,
        type: e.completed_at ? ('course_completed' as const) : ('course_enrolled' as const),
        course_name: (e.courses as any).title,
        timestamp: e.completed_at || e.enrolled_at,
      }))
    );
  }

  // Sort by timestamp descending
  activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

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
