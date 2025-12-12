// React hooks for module progress tracking (Epic 4)

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getCourseModules,
  getModuleProgress,
  upsertModuleProgress,
  updateProgressPercentage,
  markModuleComplete,
  startLearningSession,
  endLearningSession,
  getCourseProgress,
  getLastAccessedCourse,
  getLearningHistory,
  getLearningStatistics,
} from '@/lib/api/modules';
import type { ModuleWithProgress, ModuleProgress, LearningSession } from '@/types/module';

// ============================================================================
// Module Queries
// ============================================================================

export function useCourseModules(courseId: string, userId?: string) {
  return useQuery({
    queryKey: ['modules', courseId, userId],
    queryFn: () => getCourseModules(courseId, userId),
    enabled: !!courseId,
  });
}

export function useModuleProgress(userId: string, moduleId: string) {
  return useQuery({
    queryKey: ['module-progress', userId, moduleId],
    queryFn: () => getModuleProgress(userId, moduleId),
    enabled: !!userId && !!moduleId,
  });
}

export function useCourseProgress(userId: string, courseId: string) {
  return useQuery({
    queryKey: ['course-progress', userId, courseId],
    queryFn: () => getCourseProgress(userId, courseId),
    enabled: !!userId && !!courseId,
  });
}

// ============================================================================
// Progress Mutations
// ============================================================================

export function useUpdateProgress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      progress: Partial<ModuleProgress> & {
        user_id: string;
        module_id: string;
        course_id: string;
      }
    ) => upsertModuleProgress(progress),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ['module-progress', data.user_id, data.module_id],
      });
      queryClient.invalidateQueries({
        queryKey: ['course-progress', data.user_id, data.course_id],
      });
      queryClient.invalidateQueries({
        queryKey: ['modules', data.course_id, data.user_id],
      });
    },
  });
}

export function useMarkModuleComplete() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      moduleId,
      courseId,
    }: {
      userId: string;
      moduleId: string;
      courseId: string;
    }) => markModuleComplete(userId, moduleId, courseId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['module-progress', variables.userId, variables.moduleId],
      });
      queryClient.invalidateQueries({
        queryKey: ['course-progress', variables.userId, variables.courseId],
      });
      queryClient.invalidateQueries({
        queryKey: ['modules', variables.courseId, variables.userId],
      });
      queryClient.invalidateQueries({
        queryKey: ['learning-history', variables.userId],
      });
    },
  });
}

// ============================================================================
// Autosave Hook
// ============================================================================

/**
 * Automatically save progress at intervals
 * Debounced to prevent excessive API calls
 */
export function useProgressAutosave({
  userId,
  moduleId,
  courseId,
  enabled = true,
  interval = 5000, // 5 seconds
}: {
  userId: string;
  moduleId: string;
  courseId: string;
  enabled?: boolean;
  interval?: number;
}) {
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const progressRef = useRef<number>(0);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const queryClient = useQueryClient();

  const saveProgress = useCallback(async () => {
    if (!enabled || progressRef.current === 0) return;

    setIsSaving(true);
    try {
      await updateProgressPercentage(userId, moduleId, progressRef.current);
      setLastSaved(new Date());

      // Invalidate queries
      queryClient.invalidateQueries({
        queryKey: ['module-progress', userId, moduleId],
      });
      queryClient.invalidateQueries({
        queryKey: ['course-progress', userId, courseId],
      });
    } catch (error) {
      console.error('Failed to save progress:', error);
    } finally {
      setIsSaving(false);
    }
  }, [userId, moduleId, courseId, enabled, queryClient]);

  const updateProgress = useCallback(
    (percentage: number) => {
      progressRef.current = Math.min(100, Math.max(0, percentage));

      // Debounce: Clear existing timeout and set new one
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        saveProgress();
      }, interval);
    },
    [saveProgress, interval]
  );

  // Save on unmount
  useEffect(() => {
    return () => {
      if (progressRef.current > 0 && enabled) {
        saveProgress();
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [saveProgress, enabled]);

  return {
    updateProgress,
    isSaving,
    lastSaved,
  };
}

// ============================================================================
// Learning Session Hook
// ============================================================================

/**
 * Track learning session time
 */
export function useLearningSession({
  userId,
  moduleId,
  enabled = true,
}: {
  userId: string;
  moduleId: string;
  enabled?: boolean;
}) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionDuration, setSessionDuration] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!enabled || !userId || !moduleId) return;

    // Start session
    const startSession = async () => {
      try {
        const session = await startLearningSession(userId, moduleId);
        setSessionId(session.id);
      } catch (error) {
        console.error('Failed to start learning session:', error);
      }
    };

    startSession();

    // Track duration
    intervalRef.current = setInterval(() => {
      setSessionDuration((prev) => prev + 1);
    }, 1000);

    // End session on unmount
    return () => {
      if (sessionId) {
        endLearningSession(sessionId).catch((error) =>
          console.error('Failed to end learning session:', error)
        );
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [userId, moduleId, enabled]);

  return {
    sessionId,
    sessionDuration,
  };
}

// ============================================================================
// Continue Learning Hook
// ============================================================================

export function useLastAccessedCourse(userId: string) {
  return useQuery({
    queryKey: ['last-accessed-course', userId],
    queryFn: () => getLastAccessedCourse(userId),
    enabled: !!userId,
  });
}

// ============================================================================
// Learning History Hook
// ============================================================================

export function useLearningHistory(userId: string, limit = 50) {
  return useQuery({
    queryKey: ['learning-history', userId, limit],
    queryFn: () => getLearningHistory(userId, limit),
    enabled: !!userId,
  });
}

export function useLearningStatistics(userId: string) {
  return useQuery({
    queryKey: ['learning-statistics', userId],
    queryFn: () => getLearningStatistics(userId),
    enabled: !!userId,
  });
}
