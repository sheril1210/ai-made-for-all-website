// React hooks for module progress tracking (Epic 4)

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  getCourseModules,
  getModuleProgress,
  upsertModuleProgress,
  markModuleComplete,
  getCourseProgress,
  getLastAccessedCourse,
  getLearningHistory,
  getLearningStatistics,
  getContinueLearningNode,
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

export function useMarkSupplementaryViewed() {
  const queryClient = useQueryClient();
  const router = useRouter(); // Requires import from next/navigation

  return useMutation({
    mutationFn: ({
      moduleId,
      courseId,
    }: {
      moduleId: string;
      courseId: string;
    }) => markSupplementaryViewedAction(moduleId, courseId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['module-progress', undefined, variables.moduleId],
      });
      queryClient.invalidateQueries({ queryKey: ['module-progress'] });
      router.refresh();
    },
  });
}

// ============================================================================
// Autosave Hook
// ============================================================================

import { updateProgressAction, startSessionAction, endSessionAction, heartbeatSessionAction, markSupplementaryViewedAction } from '@/actions/progress-actions';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';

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
  const [error, setError] = useState<string | null>(null);
  const progressRef = useRef<number>(0);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const queryClient = useQueryClient();

  const saveProgress = useCallback(async () => {
    if (!enabled || progressRef.current === 0) return;

    setIsSaving(true);
    setError(null);
    try {
      if (!navigator.onLine) {
        throw new Error('Offline');
      }

      const result = await updateProgressAction(moduleId, courseId, progressRef.current);

      if (!result.success) {
        throw new Error(result.error || 'Failed to save progress');
      }

      setLastSaved(new Date());

      // Invalidate queries
      queryClient.invalidateQueries({
        queryKey: ['module-progress', userId, moduleId],
      });
      queryClient.invalidateQueries({
        queryKey: ['course-progress', userId, courseId],
      });
    } catch (err) {
      console.error('Failed to save progress:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsSaving(false);
    }
  }, [userId, moduleId, courseId, enabled, queryClient]);

  const updateProgress = useCallback(
    (percentage: number) => {
      progressRef.current = Math.min(100, Math.max(0, percentage));

      // Throttle: Only save if enough time has passed since last save
      // AND we are not currently saving
      const now = Date.now();
      const lastSavedTime = lastSaved ? lastSaved.getTime() : 0;

      if (!isSaving && (now - lastSavedTime >= interval)) {
        saveProgress();
      }

      // Also ensure we save if this is likely the final update (e.g. paused or ended)
      // We use a trailing debounce for this case to catch the "last" update
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        saveProgress();
      }, 1000); // 1 second trailing debounce
    },
    [saveProgress, interval, isSaving, lastSaved]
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
    error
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
  const sessionIdRef = useRef<string | null>(null);
  const [sessionDuration, setSessionDuration] = useState(0);
  const durationRef = useRef(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Sync ref
  useEffect(() => {
    durationRef.current = sessionDuration;
  }, [sessionDuration]);

  // Handle session lifecycle
  useEffect(() => {
    if (!enabled || !userId || !moduleId) return;

    let isActive = true;

    const startSession = async () => {
      try {
        const result = await startSessionAction(moduleId);
        if (isActive && result.success && result.sessionId) {
          setSessionId(result.sessionId);
          sessionIdRef.current = result.sessionId;
        }
      } catch (error) {
        console.error('Failed to start learning session:', error);
      }
    };

    startSession();

    // Track duration & heartbeat
    intervalRef.current = setInterval(() => {
      setSessionDuration((prev) => {
        const newDuration = prev + 1;

        // Heartbeat every 30 seconds
        if (newDuration % 30 === 0 && sessionIdRef.current) {
          heartbeatSessionAction(sessionIdRef.current).catch(err =>
            console.error('Heartbeat failed', err)
          );
        }
        return newDuration;
      });
    }, 1000);

    return () => {
      isActive = false;
      const currentSessionId = sessionIdRef.current;
      const finalDuration = durationRef.current;

      if (currentSessionId && finalDuration > 0) {
        // Optimistically clean up
        endSessionAction(currentSessionId, finalDuration).catch((error) =>
          console.error('Failed to end learning session:', error)
        );
      }

      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }

      // Reset state for next session if any (component reuse)
      sessionIdRef.current = null;
      setSessionId(null);
      setSessionDuration(0);
      durationRef.current = 0;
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
    queryFn: () => getLearningHistory(userId, { limit }),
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
