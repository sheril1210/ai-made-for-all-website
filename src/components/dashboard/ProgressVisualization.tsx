// Module Progress Visualization (Epic 4, Story 4.10)
// Displays course progress, module status, and learning statistics with animations

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';
import { CircularProgress } from '@/components/ui/circular-progress';
import { useCourseModules, useCourseProgress, useLearningStatistics } from '@/hooks/useModuleProgress';
import { CheckCircle, Circle, Lock, Clock, Zap, Target } from 'lucide-react';

export interface ProgressVisualizationProps {
  userId: string;
  courseId: string;
  courseSlug?: string;
  className?: string;
  showDreyfusStage?: boolean;
}

export function ProgressVisualization({
  userId,
  courseId,
  courseSlug,
  className,
  showDreyfusStage = true,
}: ProgressVisualizationProps) {
  const { data: modules = [] } = useCourseModules(courseId, userId);
  const { data: courseProgress } = useCourseProgress(userId, courseId);
  const { data: statistics } = useLearningStatistics(userId);

  // Track celebration milestones (25%, 50%, 75%, 100%)
  const [previousProgress, setPreviousProgress] = React.useState<number>(0);
  const [showCelebration, setShowCelebration] = React.useState(false);
  const [celebrationMessage, setCelebrationMessage] = React.useState('');

  React.useEffect(() => {
    if (!courseProgress) return;

    const currentProgress = courseProgress.progress_percentage;
    const milestones = [25, 50, 75, 100];

    milestones.forEach((milestone) => {
      if (
        previousProgress < milestone &&
        currentProgress >= milestone &&
        currentProgress !== 0
      ) {
        setCelebrationMessage(
          milestone === 100
            ? 'Course completed!'
            : milestone === 75
              ? 'Almost done!'
              : milestone === 50
                ? 'Halfway there!'
                : 'Great start!'
        );
        setShowCelebration(true);
        setTimeout(() => setShowCelebration(false), 3000);
      }
    });

    setPreviousProgress(currentProgress);
  }, [courseProgress?.progress_percentage, previousProgress]);

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  if (!courseProgress) {
    return (
      <div className={cn('space-y-6', className)}>
        <div className="animate-pulse space-y-4">
          <div className="h-48 rounded-lg bg-neutral-200 dark:bg-neutral-700" />
          <div className="h-96 rounded-lg bg-neutral-200 dark:bg-neutral-700" />
        </div>
      </div>
    );
  }

  return (
    <div className={cn('space-y-8', className)}>
      {/* Celebration Overlay */}
      {showCelebration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
          <div className="animate-in fade-in zoom-in rounded-lg bg-white p-8 text-center shadow-2xl dark:bg-neutral-800">
            <h2 className="text-3xl font-bold text-green-600">{celebrationMessage}</h2>
            <p className="mt-2 text-neutral-600 dark:text-neutral-400">
              Keep up the great work! 🎉
            </p>
          </div>
        </div>
      )}

      {/* Course-Level Progress */}
      <div className="rounded-lg bg-white p-6 shadow dark:bg-neutral-800">
        <h2 className="mb-6 text-xl font-bold text-neutral-900 dark:text-neutral-100">
          Course Progress
        </h2>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Circular Progress */}
          <div className="flex flex-col items-center">
            <CircularProgress
              percentage={courseProgress.progress_percentage}
              size="lg"
              label="Complete"
            />
            <p className="mt-4 text-sm text-neutral-600 dark:text-neutral-400">
              {courseProgress.completed_modules} of {courseProgress.total_modules} modules completed
            </p>
          </div>

          {/* Statistics */}
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">
                Overall Progress
              </p>
              <Progress
                value={courseProgress.progress_percentage}
                label=""
                showPercentage
                animated
              />
            </div>

            {statistics && (
              <>
                <div className="flex items-center gap-3 rounded-lg bg-neutral-50 p-3 dark:bg-neutral-700">
                  <Clock className="h-5 w-5 text-blue-500" />
                  <div>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400">
                      Total Time Spent
                    </p>
                    <p className="font-semibold text-neutral-900 dark:text-neutral-100">
                      {formatTime(statistics.total_time_spent)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-lg bg-neutral-50 p-3 dark:bg-neutral-700">
                  <Target className="h-5 w-5 text-orange-500" />
                  <div>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400">
                      Current Streak
                    </p>
                    <p className="font-semibold text-neutral-900 dark:text-neutral-100">
                      {statistics.current_streak} days
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Module-Level Progress */}
      <div className="rounded-lg bg-white p-6 shadow dark:bg-neutral-800">
        <h2 className="mb-6 text-xl font-bold text-neutral-900 dark:text-neutral-100">
          Module Progress
        </h2>

        {modules.length === 0 ? (
          <p className="text-neutral-600 dark:text-neutral-400">
            No modules available for this course.
          </p>
        ) : (
          <div className="space-y-3">
            {modules.map((module, index) => {
              const isCompleted = module.progress?.status === 'completed';
              const isInProgress = module.progress?.status === 'in_progress';
              const isLocked = module.isLocked;
              const progressPct = module.progress?.progress_percentage || 0;

              return (
                <div
                  key={module.id}
                  className="rounded-lg border p-4 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-900"
                >
                  <div className="flex items-start gap-3">
                    {/* Status Icon */}
                    <div className="mt-0.5 flex-shrink-0">
                      {isCompleted ? (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      ) : isLocked ? (
                        <Lock className="h-5 w-5 text-neutral-400" />
                      ) : isInProgress ? (
                        <Circle className="h-5 w-5 text-blue-500" />
                      ) : (
                        <Circle className="h-5 w-5 text-neutral-400" />
                      )}
                    </div>

                    {/* Module Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3
                          className={cn(
                            'text-sm font-medium',
                            isCompleted && 'text-green-700 dark:text-green-400'
                          )}
                        >
                          {index + 1}. {module.title}
                        </h3>
                        <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                          {isCompleted ? '100%' : `${progressPct}%`}
                        </span>
                      </div>

                      {/* Progress Bar */}
                      {!isCompleted && (
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-700">
                          <div
                            className="h-full bg-blue-500 transition-all duration-300"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      )}

                      {/* Time Estimate */}
                      {module.estimated_duration && (
                        <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-500">
                          ~{module.estimated_duration} minutes
                        </p>
                      )}

                      {isLocked && (
                        <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-500">
                          Complete previous modules to unlock
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Learning Statistics (if available) */}
      {statistics && (
        <div className="rounded-lg bg-white p-6 shadow dark:bg-neutral-800">
          <h2 className="mb-6 text-xl font-bold text-neutral-900 dark:text-neutral-100">
            Learning Statistics
          </h2>

          <div className="grid gap-4 md:grid-cols-4">
            <div className="rounded-lg bg-blue-50 p-4 dark:bg-blue-900/20">
              <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                Total Time Spent
              </p>
              <p className="mt-2 text-2xl font-bold text-blue-700 dark:text-blue-300">
                {formatTime(statistics.total_time_spent)}
              </p>
            </div>

            <div className="rounded-lg bg-green-50 p-4 dark:bg-green-900/20">
              <p className="text-xs font-medium text-green-600 dark:text-green-400">
                Modules Completed
              </p>
              <p className="mt-2 text-2xl font-bold text-green-700 dark:text-green-300">
                {statistics.total_modules_completed}
              </p>
            </div>

            <div className="rounded-lg bg-purple-50 p-4 dark:bg-purple-900/20">
              <p className="text-xs font-medium text-purple-600 dark:text-purple-400">
                Courses Completed
              </p>
              <p className="mt-2 text-2xl font-bold text-purple-700 dark:text-purple-300">
                {statistics.total_courses_completed}
              </p>
            </div>

            <div className="rounded-lg bg-orange-50 p-4 dark:bg-orange-900/20">
              <p className="text-xs font-medium text-orange-600 dark:text-orange-400">
                Current Streak
              </p>
              <p className="mt-2 text-2xl font-bold text-orange-700 dark:text-orange-300">
                {statistics.current_streak} days
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Dreyfus Stage Indicator (Story 4.10 Dependency) */}
      {showDreyfusStage && (
        <div className="rounded-lg bg-white p-6 shadow dark:bg-neutral-800">
          <h2 className="mb-6 text-xl font-bold text-neutral-900 dark:text-neutral-100">
            Learning Stage
          </h2>
          <div className="rounded-lg bg-gradient-to-r from-yellow-50 to-amber-50 p-4 dark:from-yellow-900/20 dark:to-amber-900/20">
            <div className="flex items-center gap-3">
              <Zap className="h-6 w-6 text-amber-500" />
              <div>
                <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                  Current Stage: Beginner
                </p>
                <p className="text-xs text-neutral-600 dark:text-neutral-400">
                  Keep learning to progress through the Dreyfus skill development model
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
