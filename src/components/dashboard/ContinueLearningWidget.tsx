// Continue Learning Dashboard Widget (Epic 4, Story 4.6)

'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useContinueLearning } from '@/hooks/useContinueLearning';
import { BookOpen, ArrowRight } from 'lucide-react';
import { ResponsiveImage } from '@/components/ui/ResponsiveImage';

// import { createClient } from '@/lib/supabase/client'; // Unused now

export interface ContinueLearningWidgetProps {
  userId: string;
  className?: string;
}

export function ContinueLearningWidget({ userId, className }: ContinueLearningWidgetProps) {
  const router = useRouter();
  const { data: node, isLoading } = useContinueLearning(userId);

  if (isLoading) {
    return (
      <div className={cn('animate-pulse rounded-2xl bg-slate-100 p-8 h-64', className)}>
        <div className="h-full w-full rounded-xl bg-slate-200" />
      </div>
    );
  }

  // Empty state - no courses in progress
  if (!node) {
    return (
      <div className={cn('rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 p-8 border border-indigo-100', className)}>
        <div className="text-center py-8">
          <BookOpen className="mx-auto h-16 w-16 text-indigo-300" />
          <h2 className="mt-4 text-2xl font-black text-slate-900">
            Start your learning journey!
          </h2>
          <p className="mt-2 text-slate-600 font-medium">
            Explore our courses and begin learning today.
          </p>
          <Button
            onClick={() => router.push('/courses')}
            className="mt-6 font-bold"
            size="lg"
          >
            Browse Courses
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('relative overflow-hidden rounded-3xl bg-slate-900 text-white shadow-2xl shadow-indigo-200/50', className)}>
      {/* Background decoration */}
      <div className="absolute top-0 right-0 -mr-16 -mt-16 h-64 w-64 rounded-full bg-indigo-500 opacity-20 blur-3xl" />
      <div className="absolute bottom-0 left-0 -ml-16 -mb-16 h-64 w-64 rounded-full bg-blue-500 opacity-20 blur-3xl" />

      <div className="relative p-8 md:p-10">
        <div className="flex flex-col md:flex-row md:items-center gap-8">

          {/* Thumbnail / Visual */}
          <div 
            className="flex-shrink-0 relative group cursor-pointer" 
            onClick={() => router.push(`/courses/${node.courseSlug}/modules/${node.moduleSlug}`)}
            role="button"
            tabIndex={0}
            aria-label={`Continue learning ${node.courseTitle}: ${node.moduleTitle}`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                router.push(`/courses/${node.courseSlug}/modules/${node.moduleSlug}`);
              }
            }}
          >
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative h-40 w-60 overflow-hidden rounded-xl bg-slate-800 ring-1 ring-white/10">
              {node.thumbnailUrl ? (
                <ResponsiveImage
                  src={node.thumbnailUrl}
                  alt={`Preview for ${node.courseTitle}`}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 240px"
                />

              ) : (
                <div className="flex h-full items-center justify-center bg-slate-800">
                  <BookOpen className="h-12 w-12 text-slate-600" aria-hidden="true" />
                </div>
              )}

              {/* Overlay Play Button */}
              <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="rounded-full bg-white/20 p-3 backdrop-blur-sm">
                  <ArrowRight className="w-6 h-6 text-white" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-3">
              {node.progress >= 100 ? (
                <span className="inline-flex items-center rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-400 ring-1 ring-inset ring-emerald-500/30 uppercase tracking-wider">
                  Course Completed
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-bold text-indigo-300 ring-1 ring-inset ring-indigo-500/30 uppercase tracking-wider">
                  Continue Learning
                </span>
              )}

              <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">
                {node.progress >= 100
                  ? `${node.totalModules} Modules`
                  : `Module ${node.completedModules + 1} of ${node.totalModules}`
                }
              </span>
            </div>

            <h2 className="text-3xl font-black text-white mb-2 truncate leading-tight">
              {node.courseTitle}
            </h2>
            <p className="text-lg text-slate-300 font-medium mb-6 truncate">
              {node.moduleTitle}
            </p>

            <div className="flex items-center gap-4 max-w-md">
              <div 
                className="flex-1 h-3 rounded-full bg-slate-700/50 overflow-hidden backdrop-blur-sm"
                role="progressbar"
                aria-valuenow={node.progress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Course progress"
              >
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-1000 ease-out",
                    node.progress >= 100 ? "bg-emerald-500" : "bg-gradient-to-r from-indigo-400 to-cyan-400"
                  )}
                  style={{ width: `${node.progress}%` }}
                />
              </div>
              <span className={cn(
                "text-sm font-bold w-12 text-right",
                node.progress >= 100 ? "text-emerald-400" : "text-slate-300"
              )}>
                {node.progress}%
              </span>
            </div>
          </div>

          {/* Action Button */}
          <div className="flex-shrink-0 mt-4 md:mt-0">
            <Button
              onClick={() => {
                if (node.progress >= 100) {
                  router.push('/courses');
                } else {
                  router.push(`/courses/${node.courseSlug}/modules/${node.moduleSlug}`);
                }
              }}
              size="lg"
              className={cn(
                "w-full md:w-auto h-14 px-8 text-lg font-bold transition-all duration-300 rounded-xl",
                node.progress >= 100
                  ? "bg-emerald-500 text-white hover:bg-emerald-600 hover:shadow-xl hover:shadow-emerald-500/20"
                  : "bg-white text-slate-900 hover:bg-indigo-50 hover:text-indigo-700 hover:shadow-xl hover:shadow-indigo-500/20"
              )}
            >
              {node.progress >= 100 ? "Explore Courses" : "Continue Module"}
              <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" />
            </Button>
          </div>

        </div>
      </div>
    </div>
  );
}
