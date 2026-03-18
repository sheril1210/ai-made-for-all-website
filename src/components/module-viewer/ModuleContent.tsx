'use client'

import { Module, RegionalContent, ModuleProgress, ModuleFile } from '@/types/course'
import { Assessment } from '@/types/assessment'
import { VideoPlayer } from '@/components/module/VideoPlayer'
import { Button } from '@/components/ui/button'
import { CheckCircle2, ArrowRight } from 'lucide-react'
import { toast } from 'sonner'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { markModuleCompleteAction } from '@/actions/modules'
import { useLearningSession, useProgressAutosave, useMarkSupplementaryViewed } from '@/hooks/useModuleProgress'
import { useScrollTracking } from '@/hooks/useScrollTracking'
import { AutosaveIndicator } from '@/components/ui/AutosaveIndicator'
import { useEffect } from 'react'
import { FileText, Download } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { useStudentProfile } from '@/hooks/useStudentProfile'
import { getAgeGroupStyles } from '@/lib/styles/age-styles'
import { cn } from '@/lib/utils'
import { MilestoneCelebration } from '@/components/ui/MilestoneCelebration'
import { supabase } from '@/lib/supabase/client'

interface ModuleContentProps {
    module: Module
    regionalContent: RegionalContent[]
    initialProgress: ModuleProgress | null
    progressList?: ModuleProgress[]
    assessments?: Assessment[]
    totalModules?: number
    userId: string
    courseId: string
    files?: ModuleFile[]
    onComplete?: () => void
    ageGroup?: '10-13' | '14-17' | '18-22'
    courseSlug?: string
}

export function ModuleContent({
    module,
    regionalContent,
    initialProgress,
    progressList = [],
    assessments = [],
    totalModules = 0,
    userId,
    courseId,
    files = [],
    onComplete,
    ageGroup = '14-17',
    courseSlug
}: ModuleContentProps) {
    const router = useRouter()
    // ... rest same ...
    const [supplementaryCompleted, setSupplementaryCompleted] = useState(initialProgress?.supplementary_viewed || false)
    const [complete, setComplete] = useState(initialProgress?.status === 'completed')
    const [videoCompleted, setVideoCompleted] = useState(initialProgress?.status === 'completed')
    const [textCompleted, setTextCompleted] = useState(initialProgress?.status === 'completed')

    // Added for aggregate tracking
    const [videoProgress, setVideoProgress] = useState(initialProgress?.progress_percentage || 0)

    // Celebration State
    const calculatePercent = (list: ModuleProgress[], total: number) => {
        if (!total || total === 0) return 0;
        const completedCount = list.filter(p => p.status === 'completed').length;
        return Math.round((completedCount / total) * 100);
    };

    const [progressState, setProgressState] = useState(() => {
        const initialPercent = calculatePercent(progressList, totalModules);
        return {
            current: initialPercent,
            prev: initialPercent // Initialize prev=current to prevent mount celebration
        };
    });

    // Update state when progressList changes
    useEffect(() => {
        const newPercent = calculatePercent(progressList, totalModules || 0);
        if (newPercent !== progressState.current) {
            setProgressState(prev => ({
                prev: prev.current,
                current: newPercent
            }));
        }
    }, [progressList, totalModules]);

    // Update state when initialProgress changes (e.g. after refresh)
    useEffect(() => {
        if (initialProgress?.supplementary_viewed) {
            setSupplementaryCompleted(true)
        }
    }, [initialProgress?.supplementary_viewed])

    // Age Group Styling - Use prop for immediate rendering (SSR/Server Component passed)
    // We still fetch profile to keep generic hook usage if needed elsewhere, but styles rely on prop now.
    const { profile, loading } = useStudentProfile(userId);
    // Prefer prop if available, fallback to profile, fallback to default
    const effectiveAgeGroup = ageGroup || profile?.age_group;
    const ageStyles = getAgeGroupStyles(effectiveAgeGroup);

    // Session Tracking
    useLearningSession({
        userId,
        moduleId: module.id,
        enabled: !complete
    });

    // Find first VTT/SRT file
    const captionFile = files.find(f => f.file_url.endsWith('.vtt') || f.file_url.endsWith('.srt'));
    const activeCaptionUrl = captionFile?.file_url;

    const hasVideo = module.content_type === 'video' || module.content_type === 'mixed'
    const hasText = module.content_type === 'text' || module.content_type === 'mixed'

    const { mutateAsync: markSupplementaryViewed } = useMarkSupplementaryViewed();
    const supplementaryFiles = files.filter(f => !f.file_url.endsWith('.vtt') && !f.file_url.endsWith('.srt'));

    // No handleFileClick needed here anymore since removed from UI, but keeping if logic reused? 
    // Actually handleFileClick was used in the removed JSX. I can remove it if unused, but checkCompletion needs logic.

    const handleComplete = async (isManual: boolean = false) => {
        try {
            const res = await markModuleCompleteAction(userId, module.id, courseId)

            if (res.status === 'completed') {
                setComplete(true)

                // Update course percent for celebration (Manual optimisic update if needed)
                if (totalModules > 0) {
                    // We rely on router.refresh() to update progressList prop eventually, 
                    // triggering the effect above.
                    // But if router.refresh is slow, manual update?
                    // Let's stick to prop update, but we can force it if needed.
                    // Actually, router.refresh() is usually fast enough.
                }

                if (!complete) {
                    toast.success(ageStyles.feedback.complete || "Module completed!", { duration: 3000 })
                }
                onComplete?.()

                // Immediate refresh to allow UI to update (optimistic state handles immediate feedback)
                router.refresh()
            } else if (res.status === 'in_progress' && res.message) {
                toast.warning(res.message)
                setComplete(false)
            }
        } catch (e) {
            console.error(e)
            setComplete(false)
        }
    }

    const checkCompletion = () => {
        if (complete) return;

        let shouldComplete = false;
        let contentMet = false;

        if (module.content_type === 'video') {
            contentMet = videoCompleted;
        } else if (module.content_type === 'text') {
            contentMet = textCompleted;
        } else if (module.content_type === 'mixed') {
            contentMet = videoCompleted && textCompleted;
        }

        // If content is met, checking supplementary files logic
        if (contentMet) {
            // Logic: If supplementary files exist, they MUST be viewed. 
            // If they don't exist, supplementaryCompleted is irrelevant (or assumed met).
            // Helper: We don't have straightforward "hasSupplementaryFiles" check easily here except filtering `files`.
            // But `markModuleComplete` API handles checking deeply.
            // If we just trigger handleComplete when contentMet is true, and let API decide?
            // The issue was API failing silently.
            // So we should re-trigger handleComplete whenever `supplementaryCompleted` becomes TRUE, IF `contentMet` is already true.

            // AND we should trigger handleComplete whenever `contentMet` becomes TRUE, IF `supplementaryCompleted` is true (or no files).

            // Simplifying: Just Attempt completion. If it fails due to supplementary, fine. 
            // BUT we need to retry when supplementary becomes true.
            shouldComplete = true;
        }

        if (shouldComplete) {
            handleComplete(false);
        }
    }

    // Effect to trigger completion when criteria met
    useEffect(() => {
        checkCompletion();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [videoCompleted, textCompleted, module.content_type, supplementaryCompleted]);

    // Scroll Tracking for Text/Mixed Modules
    const { progress: scrollProgress } = useScrollTracking({
        enabled: hasText && !complete,
        threshold: 90,
        onComplete: () => setTextCompleted(true)
    });

    // Aggregate Progress Calculation
    const aggregateProgress = (() => {
        if (module.content_type === 'video') return videoProgress;
        if (module.content_type === 'text') return scrollProgress;
        if (module.content_type === 'mixed') return Math.round((videoProgress + scrollProgress) / 2);
        return Math.max(videoProgress, scrollProgress); // Fallback
    })();

    // Centralized Autosave for all content types
    const { updateProgress, isSaving, lastSaved, error: saveError } = useProgressAutosave({
        userId,
        moduleId: module.id,
        courseId,
        enabled: !complete
    });

    // Sync aggregate progress to autosave
    useEffect(() => {
        if (!complete && aggregateProgress > 0) {
            updateProgress(aggregateProgress);
        }
    }, [aggregateProgress, complete, updateProgress]);

    return (
        <div className={cn("space-y-8 animate-in fade-in duration-500", ageStyles.container)}>
            <div className="space-y-4 flex justify-between items-start">
                <h1 className={cn(ageStyles.heading)}>{module.title}</h1>
                <div className="flex gap-2 items-center">
                    <AutosaveIndicator isSaving={isSaving} lastSaved={lastSaved} error={saveError} />
                </div>
            </div>

            <MilestoneCelebration progress={progressState.current} lastProgress={progressState.prev} />

            {/* Dynamic Success Banner based on Age Group */}
            {complete && ageStyles.banner && (
                <div className={ageStyles.banner.className}>
                    <h2 className={ageStyles.banner.titleClass}>{ageStyles.banner.title}</h2>
                    <p className={ageStyles.banner.messageClass}>{ageStyles.banner.message}</p>
                </div>
            )}

            {hasVideo && module.content_url && (
                <div className="rounded-2xl overflow-hidden shadow-2xl shadow-indigo-900/10 ring-1 ring-slate-900/5 bg-slate-900">
                    <VideoPlayer
                        videoUrl={module.content_url}
                        captionUrl={activeCaptionUrl}
                        userId={userId}
                        moduleId={module.id}
                        courseId={courseId}
                        initialProgress={initialProgress?.progress_percentage || 0}
                        enableTracking={false} // Disable independent tracking
                        onProgressUpdate={setVideoProgress}
                        onComplete={() => setVideoCompleted(true)}
                    />
                </div>
            )}

            {hasVideo && !module.content_url && (
                <div className="rounded-2xl overflow-hidden shadow-sm border border-slate-200 bg-slate-50 p-12 text-center">
                    <div className="mx-auto h-12 w-12 text-slate-300 mb-4 flex justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 12h.01" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900">Video Content Unavailable</h3>
                    <p className="text-slate-500 mt-2">No video URL has been provided for this module.</p>
                </div>
            )}


            {/* Content Section (Text, Regional, Mixed, or just Description) */}
            <div className={cn("prose max-w-none transition-all duration-300", ageStyles.prose, ageStyles.body)}>
                {/* Regional Content Injection */}
                {regionalContent.map(rc => (
                    <div key={rc.id} className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100 my-8 not-prose">
                        <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600 bg-indigo-100 px-2 py-1 rounded mb-2 inline-block">
                            {rc.region} Context: {rc.content_type.replace('_', ' ')}
                        </span>
                        <h3 className="text-xl font-bold text-indigo-900 mb-2">{rc.title}</h3>
                        <div className="prose prose-indigo" dangerouslySetInnerHTML={{ __html: rc.content }} />
                    </div>
                ))}

                {module.description && (
                    <div dangerouslySetInnerHTML={{ __html: module.description }} />
                )}

                {/* Module Assessments (Quizzes) */}
                {assessments.length > 0 && (
                    <div className="mt-12 bg-indigo-50/50 rounded-3xl p-8 border-2 border-dashed border-indigo-200 animate-in zoom-in duration-500">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div className="space-y-2">
                                <h3 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                                        <FileText size={20} />
                                    </div>
                                    Module Quiz Required
                                </h3>
                                <p className="text-slate-600 font-medium">
                                    Complete this assessment to unlock the next module.
                                </p>
                            </div>
                            <Button
                                size="lg"
                                className="bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-widest px-8 py-6 rounded-2xl shadow-xl shadow-indigo-100 transition-all hover:-translate-y-1"
                                onClick={() => router.push(`/courses/${courseSlug}/assessments/${assessments[0].id}`)}
                            >
                                Take Quiz Now
                                <ArrowRight size={18} className="ml-2" />
                            </Button>
                        </div>
                    </div>
                )}
                {/* Supplementary Files */}
                {supplementaryFiles.length > 0 && (
                    <div className="mt-12 bg-slate-50 rounded-2xl p-8 border border-slate-200">
                        <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                            <span className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600">
                                <Download size={18} />
                            </span>
                            Supplementary Materials
                        </h3>
                        <div className="grid gap-3">
                            {supplementaryFiles.map((file) => (
                                <div
                                    key={file.id}
                                    onClick={async () => {
                                        // Mark as viewed immediately
                                        markSupplementaryViewed({ moduleId: module.id, courseId });
                                        setSupplementaryCompleted(true);

                                        // Strategy: Open window immediately to bypass popup blockers
                                        const newWindow = window.open('', '_blank');
                                        if (newWindow) {
                                            newWindow.document.write(`
                                                <div style="font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; flex-direction: column; background: #f9fafb;">
                                                    <div style="border: 4px solid #e5e7eb; border-top: 4px solid #4f46e5; border-radius: 50%; width: 32px; height: 32px; animation: spin 1s linear infinite;"></div>
                                                    <p style="color: #4b5563; font-size: 14px; font-weight: 500; margin-top: 20px;">Fetching your document...</p>
                                                    <style>@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }</style>
                                                </div>
                                            `);
                                        }

                                        try {
                                            // Get signed URL WITHOUT forced download to allow inline viewing (e.g. PDFs)
                                            const { data, error } = await supabase.storage
                                                .from('course-documents')
                                                .createSignedUrl(file.file_url, 3600);

                                            if (error) throw error;
                                            if (!data?.signedUrl) throw new Error('Could not generate secure link');

                                            if (newWindow) {
                                                // Redirect the prepared tab
                                                newWindow.location.href = data.signedUrl;

                                                // If it's a download-only file, the tab will stay on about:blank with our spinner.
                                                // We add a timer to show a "success" message so the user knows it worked.
                                                setTimeout(() => {
                                                    try {
                                                        // If we can still access the window and it hasn't navigated away
                                                        if (newWindow.location.href.includes('about:blank')) {
                                                            newWindow.document.body.innerHTML = `
                                                                <div style="font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; flex-direction: column; background: #f0fdf4;">
                                                                    <div style="color: #16a34a; font-size: 48px; margin-bottom: 16px;">✓</div>
                                                                    <h3 style="color: #166534; margin: 0;">File Ready!</h3>
                                                                    <p style="color: #15803d; font-size: 14px; margin-top: 8px;">Your document is downloading. You can close this tab.</p>
                                                                    <button onclick="window.close()" style="margin-top: 24px; padding: 8px 16px; background: #16a34a; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600;">Close Tab</button>
                                                                </div>
                                                            `;
                                                        }
                                                    } catch (e) {
                                                        // CORS error here means it successfully navigated to the document, which is what we want
                                                    }
                                                }, 3000);
                                            } else {
                                                // Absolute fallback if window.open was blocked initially
                                                window.location.href = data.signedUrl;
                                            }
                                        } catch (error) {
                                            console.error('File access error:', error);
                                            toast.error(`Error: ${error instanceof Error ? error.message : 'Access denied'}`);
                                            if (newWindow) newWindow.close();
                                        }
                                    }}
                                    className="flex items-center gap-4 p-4 bg-white rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all group cursor-pointer"
                                >
                                    <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                                        <FileText size={20} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
                                            {file.file_name}
                                        </p>
                                        <p className="text-xs text-slate-400 mt-0.5 uppercase tracking-wide font-medium">
                                            {file.file_type.split('/')[1] || 'File'} • {(file.file_size / 1024).toFixed(0)} KB
                                        </p>
                                    </div>
                                    <div className="text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Download size={18} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

            </div>

            {/* Manual Completion - Moved to Right Sidebar */}
        </div>
    )
}
