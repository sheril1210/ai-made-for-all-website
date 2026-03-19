// Module Content Viewer (Epic 4, Stories 4.2, 4.4, 4.7, 4.9)

'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { AccessibleVideoPlayer } from '@/components/video/AccessibleVideoPlayer';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import {
  useCourseModules,
  useModuleProgress,
  useMarkModuleComplete,
  useLearningSession,
} from '@/hooks/useModuleProgress';
import type { Module, ModuleWithProgress, RegionalContent, ModuleFile } from '@/types/module';
import { ChevronLeft, ChevronRight, CheckCircle, Lock, Play, BookOpen, FileText, Download, Globe, ExternalLink, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';

export interface ModuleViewerProps {
  courseId: string;
  courseSlug: string;
  module: Module;
  userId: string;
  ageGroup?: '10-13' | '14-17' | '18-22';
  regionalContent?: RegionalContent[];
  supplementaryFiles?: ModuleFile[];
  className?: string;
}

export function ModuleViewer({
  courseId,
  courseSlug,
  module,
  userId,
  ageGroup = '14-17',
  regionalContent = [],
  supplementaryFiles = [],
  className,
}: ModuleViewerProps) {
  const router = useRouter();
  const [showCompletionCelebration, setShowCompletionCelebration] = React.useState(false);

  // Fetch all modules to determine navigation
  const { data: modules = [] } = useCourseModules(courseId, userId);
  const { data: progress } = useModuleProgress(userId, module.id);
  const markComplete = useMarkModuleComplete();

  // Track learning session
  useLearningSession({
    userId,
    moduleId: module.id,
    enabled: true,
  });

  // Find current module index and navigation info
  const currentIndex = modules.findIndex((m) => m.id === module.id);
  const previousModule = currentIndex > 0 ? modules[currentIndex - 1] : null;
  const nextModule = currentIndex < modules.length - 1 ? modules[currentIndex + 1] : null;

  // Check if next module is locked
  const isNextModuleLocked = nextModule?.isLocked || false;

  const isCompleted = progress?.status === 'completed';
  const progressPercentage = progress?.progress_percentage || 0;

  // Age-appropriate styles
  const ageStyles = {
    '10-13': {
      fontSize: 'text-lg',
      encouragement: 'Great job!',
      tone: 'playful',
    },
    '14-17': {
      fontSize: 'text-base',
      encouragement: 'Nice work!',
      tone: 'balanced',
    },
    '18-22': {
      fontSize: 'text-base',
      encouragement: 'Module completed',
      tone: 'professional',
    },
  };

  const style = ageStyles[ageGroup];

  const handleMarkComplete = async () => {
    try {
      const res = await markComplete.mutateAsync({
        userId,
        moduleId: module.id,
        courseId,
      });

      if (res.status === 'completed') {
        setShowCompletionCelebration(true);
        import('sonner').then(({ toast }) => toast.success('Module completed!'));
        setTimeout(() => setShowCompletionCelebration(false), 5000);
        router.refresh();
      } else if (res.status === 'in_progress' && res.message) {
        import('sonner').then(({ toast }) => toast.warning(res.message));
      }
    } catch (error) {
      console.error('Failed to mark module complete:', error);
      import('sonner').then(({ toast }) => toast.error('Failed to update progress'));
    }
  };

  // Caption detection (preference for new module field)
  const legacyCaptionFile = supplementaryFiles.find((f) => {
    const p = f.file_url.toLowerCase().split('?')[0];
    return p.endsWith('.vtt') || p.endsWith('.srt');
  });
  const activeCaptionUrl = module.caption_url || legacyCaptionFile?.file_url;

  const handleVideoComplete = () => {
    if (!isCompleted && progressPercentage >= 90) {
      handleMarkComplete();
    }
  };

  const navigateToPrevious = () => {
    if (previousModule) {
      router.push(`/courses/${courseSlug}/modules/${previousModule.slug}`);
    }
  };

  const navigateToNext = () => {
    if (nextModule && !isNextModuleLocked) {
      router.push(`/courses/${courseSlug}/modules/${nextModule.slug}`);
    }
  };

  // Keyboard navigation
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && previousModule) {
        navigateToPrevious();
      } else if (e.key === 'ArrowRight' && nextModule && !isNextModuleLocked) {
        navigateToNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previousModule, nextModule, isNextModuleLocked]);

  return (
    <main role="main" className={cn('mx-auto max-w-5xl space-y-6', className)}>
      {/* Completion Celebration */}
      {showCompletionCelebration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="animate-in fade-in zoom-in rounded-lg bg-white p-8 text-center shadow-2xl dark:bg-neutral-800">
            <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
            <h2 className="mt-4 text-2xl font-bold">{style.encouragement}</h2>
            <p className="mt-2 text-neutral-600 dark:text-neutral-400">
              Module marked as complete
            </p>
            {nextModule && !isNextModuleLocked && (
              <Button onClick={navigateToNext} className="mt-4">
                Continue to Next Module
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Module Header */}
      <div>
        <h1 className={cn('text-3xl font-bold text-neutral-900 dark:text-neutral-100', style.fontSize)}>
          {module.title}
        </h1>
        {module.description && (
          <div
            className="mt-2 text-neutral-600 dark:text-neutral-400"
            dangerouslySetInnerHTML={{ __html: module.description }}
          />
        )}
      </div>

      {/* Progress Indicator */}
      <section aria-label="Module Progress" className="rounded-lg bg-neutral-50 p-4 dark:bg-neutral-800">
        <Progress
          value={progressPercentage}
          label="Module Progress"
          showPercentage
          animated
        />
        <div className="mt-2 flex items-center justify-between text-sm text-neutral-600 dark:text-neutral-400">
          <span>
            Module {currentIndex + 1} of {modules.length}
          </span>
          {module.estimated_duration && (
            <span>Estimated: {module.estimated_duration} minutes</span>
          )}
        </div>
      </section>

      {/* Main Content */}
      <div className="space-y-6">
        {/* Video Content */}
        {(module.content_type === 'video' || module.content_type === 'mixed') &&
          module.content_url && (
            <AccessibleVideoPlayer
              videoUrl={module.content_url}
              captionUrl={activeCaptionUrl || undefined}
              transcriptText={module.transcript || undefined}
              userId={userId}
              moduleId={module.id}
              courseId={courseId}
              initialProgress={progressPercentage}
              onComplete={handleVideoComplete}
              title={module.title}
            />
          )}

        {/* Text Content */}
        {(module.content_type === 'text' || module.content_type === 'mixed') && (
          <div
            className={cn(
              'prose prose-neutral max-w-none dark:prose-invert',
              style.fontSize
            )}
          >
            {module.description && (
              <div
                className="text-neutral-600 dark:text-neutral-400"
                dangerouslySetInnerHTML={{ __html: module.description }}
              />
            )}
          </div>
        )}

        {/* Mark as Complete Button */}
        {!isCompleted && progressPercentage >= 50 && (
          <Button
            onClick={handleMarkComplete}
            disabled={markComplete.isPending}
            className="w-full"
            size="lg"
          >
            <CheckCircle className="mr-2 h-5 w-5" />
            Mark as Complete
          </Button>
        )}

        {/* Completion Status */}
        {isCompleted && (
          <div className="rounded-lg bg-green-50 p-4 text-center dark:bg-green-900/20">
            <CheckCircle className="mx-auto h-8 w-8 text-green-600" />
            <p className="mt-2 font-medium text-green-700 dark:text-green-300">
              {style.encouragement}
            </p>
          </div>
        )}
      </div>

      {/* Navigation Controls */}
      <nav aria-label="Module Navigation" className="flex items-center justify-between border-t pt-6">
        <Button
          onClick={navigateToPrevious}
          disabled={!previousModule}
          variant="outline"
          className="gap-2"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous Module
        </Button>

        {nextModule ? (
          isNextModuleLocked ? (
            <div className="flex items-center gap-2 text-neutral-500">
              <Lock className="h-4 w-4" />
              <span className="text-sm">Complete this module to unlock</span>
            </div>
          ) : (
            <Button onClick={navigateToNext} className="gap-2">
              Next Module
              <ChevronRight className="h-4 w-4" />
            </Button>
          )
        ) : (
          <Button onClick={() => router.push(`/courses/${courseSlug}`)} variant="outline">
            Back to Course
          </Button>
        )}
      </nav>

      {/* Module List Sidebar (Mobile-friendly) */}
      <div className="rounded-lg border bg-white p-4 dark:bg-neutral-800">
        <h3 className="mb-4 font-semibold">Course Modules</h3>
        <div className="space-y-2">
          {modules.map((m, index) => {
            const isCurrent = m.id === module.id;
            const mProgress = m.progress;
            const isLocked = m.isLocked;

            return (
              <button
                key={m.id}
                onClick={() => {
                  if (!isLocked) {
                    router.push(`/courses/${courseSlug}/modules/${m.slug}`);
                  }
                }}
                disabled={isLocked}
                className={cn(
                  'flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors',
                  isCurrent && 'bg-blue-50 dark:bg-blue-900/20',
                  !isCurrent && !isLocked && 'hover:bg-neutral-50 dark:hover:bg-neutral-700',
                  isLocked && 'cursor-not-allowed opacity-50'
                )}
              >
                {/* Status Icon */}
                <div className="flex-shrink-0">
                  {mProgress?.status === 'completed' ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : isCurrent ? (
                    <Play className="h-5 w-5 text-blue-500" />
                  ) : isLocked ? (
                    <Lock className="h-5 w-5 text-neutral-400" />
                  ) : (
                    <BookOpen className="h-5 w-5 text-neutral-400" />
                  )}
                </div>

                {/* Module Info */}
                <div className="flex-1 min-w-0">
                  <p
                    className={cn(
                      'truncate text-sm font-medium',
                      isCurrent && 'text-blue-700 dark:text-blue-300'
                    )}
                  >
                    {index + 1}. {m.title}
                  </p>
                  {mProgress && mProgress.progress_percentage > 0 && (
                    <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-700">
                      <div
                        className="h-full bg-blue-500"
                        style={{ width: `${mProgress.progress_percentage}%` }}
                      />
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </main>
  );
}

/**
 * Component to handle signed URL generation and file download
 */
function FileDownloadItem({ file }: { file: ModuleFile }) {
  const [isGettingUrl, setIsGettingUrl] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleDownload = async () => {
    setIsGettingUrl(true);
    setError(null);
    try {
      const { data, error: signedError } = await supabase.storage
        .from('course-documents')
        .createSignedUrl(file.file_url, 60);

      if (signedError) throw signedError;
      if (data?.signedUrl) {
        window.open(data.signedUrl, '_blank');
      }
    } catch (err) {
      console.error('Error getting download URL:', err);
      setError('Failed to get download link');
      setTimeout(() => setError(null), 3000);
    } finally {
      setIsGettingUrl(false);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="flex items-center justify-between rounded-xl border bg-white p-4 shadow-sm transition-all hover:shadow-md dark:bg-neutral-800">
      <div className="flex items-center gap-3 overflow-hidden">
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-900/30">
          <FileText className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-neutral-900 dark:text-neutral-100">
            {file.file_name}
          </p>
          <p className="text-xs text-neutral-500">{formatSize(file.file_size)}</p>
        </div>
      </div>
      <Button
        variant="ghost"
        size="sm"
        onClick={handleDownload}
        disabled={isGettingUrl}
        className={cn(
          'flex-shrink-0',
          error ? 'text-red-500 hover:text-red-600' : 'text-blue-600 hover:text-blue-700'
        )}
      >
        {isGettingUrl ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : error ? (
          'Error'
        ) : (
          <Download className="h-4 w-4" />
        )}
      </Button>
    </div>
  );
}
