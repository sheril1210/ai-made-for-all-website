// Learning History & Timeline (Epic 4, Story 4.8)

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { useLearningHistory, useLearningStatistics } from '@/hooks/useModuleProgress';
import { CircularProgress } from '@/components/ui/circular-progress';
import { GraduationCap, CheckCircle, Award, BookOpen, Clock, Target } from 'lucide-react';

export interface LearningHistoryProps {
  userId: string;
  className?: string;
}

export function LearningHistory({ userId, className }: LearningHistoryProps) {
  const { data: history = [], isLoading: historyLoading } = useLearningHistory(userId);
  const { data: statistics, isLoading: statsLoading } = useLearningStatistics(userId);

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const formatRelativeTime = (timestamp: string): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 604800)} weeks ago`;
    return date.toLocaleDateString();
  };

  const groupByDate = (activities: typeof history) => {
    const groups: { [key: string]: typeof history } = {};

    activities.forEach((activity) => {
      const date = new Date(activity.timestamp);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      let label: string;
      if (date.toDateString() === today.toDateString()) {
        label = 'Today';
      } else if (date.toDateString() === yesterday.toDateString()) {
        label = 'Yesterday';
      } else if (date > new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)) {
        label = 'This Week';
      } else if (date > new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)) {
        label = 'This Month';
      } else {
        label = 'Earlier';
      }

      if (!groups[label]) {
        groups[label] = [];
      }
      groups[label].push(activity);
    });

    return groups;
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'course_enrolled':
        return <BookOpen className="h-5 w-5 text-blue-500" />;
      case 'module_completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'course_completed':
        return <GraduationCap className="h-5 w-5 text-purple-500" />;
      case 'certificate_earned':
        return <Award className="h-5 w-5 text-yellow-500" />;
      default:
        return <BookOpen className="h-5 w-5 text-neutral-500" />;
    }
  };

  const getActivityText = (activity: typeof history[0]) => {
    switch (activity.type) {
      case 'course_enrolled':
        return (
          <>
            Enrolled in <strong>{activity.course_name}</strong>
          </>
        );
      case 'module_completed':
        return (
          <>
            Completed <strong>{activity.module_name}</strong> in {activity.course_name}
          </>
        );
      case 'course_completed':
        return (
          <>
            Completed <strong>{activity.course_name}</strong>
          </>
        );
      case 'certificate_earned':
        return (
          <>
            Earned certificate for <strong>{activity.course_name}</strong>
          </>
        );
      default:
        return activity.course_name;
    }
  };

  if (historyLoading || statsLoading) {
    return (
      <div className={cn('animate-pulse space-y-4', className)}>
        <div className="h-48 rounded-lg bg-neutral-200 dark:bg-neutral-700" />
        <div className="h-96 rounded-lg bg-neutral-200 dark:bg-neutral-700" />
      </div>
    );
  }

  const groupedHistory = groupByDate(history);

  return (
    <div className={cn('space-y-6', className)}>
      {/* Statistics Summary */}
      {statistics && (
        <div className="rounded-lg bg-white p-6 shadow dark:bg-neutral-800">
          <h2 className="mb-6 text-xl font-bold text-neutral-900 dark:text-neutral-100">
            Your Learning Progress
          </h2>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {/* Total Time */}
            <div className="flex flex-col items-center text-center">
              <Clock className="mb-2 h-8 w-8 text-blue-500" />
              <div className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                {formatDuration(statistics.total_time_spent)}
              </div>
              <div className="text-sm text-neutral-600 dark:text-neutral-400">
                Total Learning Time
              </div>
            </div>

            {/* Modules Completed */}
            <div className="flex flex-col items-center text-center">
              <CheckCircle className="mb-2 h-8 w-8 text-green-500" />
              <div className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                {statistics.total_modules_completed}
              </div>
              <div className="text-sm text-neutral-600 dark:text-neutral-400">
                Modules Completed
              </div>
            </div>

            {/* Courses Completed */}
            <div className="flex flex-col items-center text-center">
              <GraduationCap className="mb-2 h-8 w-8 text-purple-500" />
              <div className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                {statistics.total_courses_completed}
              </div>
              <div className="text-sm text-neutral-600 dark:text-neutral-400">
                Courses Completed
              </div>
            </div>

            {/* Current Streak */}
            <div className="flex flex-col items-center text-center">
              <Target className="mb-2 h-8 w-8 text-orange-500" />
              <div className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                {statistics.current_streak}
              </div>
              <div className="text-sm text-neutral-600 dark:text-neutral-400">
                Day Streak
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Timeline */}
      <div className="rounded-lg bg-white p-6 shadow dark:bg-neutral-800">
        <h2 className="mb-6 text-xl font-bold text-neutral-900 dark:text-neutral-100">
          Learning History
        </h2>

        {history.length === 0 ? (
          <div className="py-12 text-center">
            <BookOpen className="mx-auto h-16 w-16 text-neutral-400 dark:text-neutral-600" />
            <p className="mt-4 text-neutral-600 dark:text-neutral-400">
              Start learning to see your progress here!
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedHistory).map(([label, activities]) => (
              <div key={label}>
                <h3 className="mb-4 font-semibold text-neutral-700 dark:text-neutral-300">
                  {label}
                </h3>
                <div className="space-y-4">
                  {activities.map((activity) => (
                    <div
                      key={activity.id}
                      className="flex gap-4 rounded-lg border p-4 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-900"
                    >
                      {/* Icon */}
                      <div className="flex-shrink-0">
                        {getActivityIcon(activity.type)}
                      </div>

                      {/* Content */}
                      <div className="flex-1">
                        <p className="text-sm text-neutral-900 dark:text-neutral-100">
                          {getActivityText(activity)}
                        </p>
                        <div className="mt-1 flex items-center gap-4 text-xs text-neutral-600 dark:text-neutral-400">
                          <span>{formatRelativeTime(activity.timestamp)}</span>
                          {activity.duration_seconds && (
                            <span>
                              Duration: {formatDuration(activity.duration_seconds)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
