// Continue Learning Dashboard Widget (Epic 4, Story 4.6)

'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useLastAccessedCourse, useCourseProgress } from '@/hooks/useModuleProgress';
import { BookOpen, ArrowRight } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export interface ContinueLearningWidgetProps {
  userId: string;
  className?: string;
}

export function ContinueLearningWidget({ userId, className }: ContinueLearningWidgetProps) {
  const router = useRouter();
  const supabase = createClient();

  const { data: lastAccessed, isLoading } = useLastAccessedCourse(userId);
  const [courseData, setCourseData] = React.useState<any>(null);
  const [moduleData, setModuleData] = React.useState<any>(null);

  const { data: courseProgress } = useCourseProgress(
    userId,
    lastAccessed?.courseId || ''
  );

  // Fetch course and module details
  React.useEffect(() => {
    if (!lastAccessed) return;

    const fetchDetails = async () => {
      // Fetch course
      const { data: course } = await supabase
        .from('courses')
        .select('*')
        .eq('id', lastAccessed.courseId)
        .single();

      // Fetch module
      const { data: module } = await supabase
        .from('modules')
        .select('*')
        .eq('id', lastAccessed.moduleId)
        .single();

      setCourseData(course);
      setModuleData(module);
    };

    fetchDetails();
  }, [lastAccessed, supabase]);

  const handleContinue = () => {
    if (courseData && moduleData) {
      router.push(`/courses/${courseData.slug}/modules/${moduleData.slug}`);
    }
  };

  if (isLoading) {
    return (
      <div className={cn('animate-pulse rounded-lg bg-neutral-100 p-8 dark:bg-neutral-800', className)}>
        <div className="h-32 rounded bg-neutral-200 dark:bg-neutral-700" />
      </div>
    );
  }

  // Empty state - no courses in progress
  if (!lastAccessed || !courseData || !moduleData) {
    return (
      <div className={cn('rounded-lg bg-gradient-to-r from-blue-50 to-green-50 p-8 dark:from-blue-900/20 dark:to-green-900/20', className)}>
        <div className="text-center">
          <BookOpen className="mx-auto h-16 w-16 text-neutral-400 dark:text-neutral-600" />
          <h2 className="mt-4 text-2xl font-bold text-neutral-900 dark:text-neutral-100">
            Start your learning journey!
          </h2>
          <p className="mt-2 text-neutral-600 dark:text-neutral-400">
            Explore our courses and begin learning today.
          </p>
          <Button onClick={() => router.push('/courses')} className="mt-6" size="lg">
            Browse Courses
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('overflow-hidden rounded-lg bg-gradient-to-r from-blue-500 to-green-500 p-1 shadow-lg', className)}>
      <div className="rounded-lg bg-white p-6 dark:bg-neutral-900">
        <h2 className="mb-4 text-xl font-bold text-neutral-900 dark:text-neutral-100">
          Continue Learning
        </h2>

        <div className="flex flex-col gap-6 md:flex-row md:items-center">
          {/* Course Thumbnail */}
          {courseData.thumbnail_url && (
            <div className="flex-shrink-0">
              <img
                src={courseData.thumbnail_url}
                alt={courseData.title}
                className="h-32 w-48 rounded-lg object-cover"
              />
            </div>
          )}

          {/* Course Info */}
          <div className="flex-1 space-y-3">
            <div>
              <h3 className="font-semibold text-neutral-900 dark:text-neutral-100">
                {courseData.title}
              </h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                {moduleData.title}
              </p>
            </div>

            {/* Progress */}
            {courseProgress && (
              <div className="space-y-2">
                <Progress
                  value={courseProgress.progress_percentage}
                  showPercentage
                  animated
                  size="sm"
                />
                <p className="text-xs text-neutral-600 dark:text-neutral-400">
                  Module {courseProgress.completed_modules + 1} of {courseProgress.total_modules}
                </p>
              </div>
            )}
          </div>

          {/* Continue Button */}
          <div className="flex-shrink-0">
            <Button
              onClick={handleContinue}
              size="lg"
              className="w-full gap-2 md:w-auto"
            >
              Continue Learning
              <ArrowRight className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
