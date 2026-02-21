'use client'

import { Module } from '@/types/course'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { markModuleCompleteAction } from '@/actions/modules'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface ModuleNavigationProps {
    courseSlug: string
    previousModule: Module | null
    nextModule: Module | null
    currentModuleId: string
    courseId: string
    isCompleted: boolean
    userId: string
}

export function ModuleNavigation({
    courseSlug,
    previousModule,
    nextModule,
    currentModuleId,
    courseId,
    isCompleted,
    userId
}: ModuleNavigationProps) {
    const router = useRouter()
    const [isMarkingComplete, setIsMarkingComplete] = useState(false)
    const [optimisticCompleted, setOptimisticCompleted] = useState(isCompleted)

    useEffect(() => {
        setOptimisticCompleted(isCompleted)
    }, [isCompleted])

    // Keyboard Shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return

            if (e.key === 'ArrowLeft' && previousModule) {
                router.push(`/courses/${courseSlug}/modules/${previousModule.slug}`)
            }

            if (e.key === 'ArrowRight' && nextModule && optimisticCompleted) {
                // Only allow arrow right navigation if current module is completed
                router.push(`/courses/${courseSlug}/modules/${nextModule.slug}`)
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [previousModule, nextModule, courseSlug, router, optimisticCompleted])

    const handleMarkComplete = async () => {
        setIsMarkingComplete(true)
        // Only set optimistic if we're fairly sure, but here we wait for result or set/revert
        setOptimisticCompleted(true)

        try {
            const res = await markModuleCompleteAction(userId, currentModuleId, courseId)

            if (res.status === 'completed') {
                router.refresh()
            } else {
                // Revert if in_progress or failed
                setOptimisticCompleted(isCompleted) // Revert to original status

                if (res.message) {
                    import('sonner').then(({ toast }) => toast.warning(res.message));
                } else if (res.error) {
                    import('sonner').then(({ toast }) => toast.error(res.error));
                } else {
                    import('sonner').then(({ toast }) => toast.error('Failed to mark as complete'));
                }
            }
        } catch (error) {
            setOptimisticCompleted(isCompleted) // Revert on error
            toast.error('An unexpected error occurred')
        } finally {
            setIsMarkingComplete(false)
        }
    }

    const handleNext = () => {
        if (!nextModule) return
        router.push(`/courses/${courseSlug}/modules/${nextModule.slug}`)
    }

    const handlePrevious = () => {
        if (!previousModule) return
        router.push(`/courses/${courseSlug}/modules/${previousModule.slug}`)
    }

    return (
        <div className="flex flex-col gap-6 pt-12 mt-12 border-t border-slate-100">
            {/* Completion CTA - Centered if not completed */}
            {!optimisticCompleted && (
                <div className="flex justify-center pb-6">
                    <Button
                        size="lg"
                        onClick={handleMarkComplete}
                        disabled={isMarkingComplete}
                        className={cn(
                            "group relative overflow-hidden rounded-full px-8 py-6 shadow-xl transition-all hover:scale-105 active:scale-95",
                            "bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white"
                        )}
                    >
                        <div className="absolute inset-0 bg-white/20 group-hover:bg-transparent transition-colors" />
                        <CheckCircle2 className="mr-2 h-5 w-5 animate-pulse" />
                        <span className="font-bold text-lg">Mark as Complete</span>
                    </Button>
                </div>
            )}

            <div className="flex items-center justify-between">
                <div>
                    {previousModule ? (
                        <Button
                            variant="ghost"
                            onClick={handlePrevious}
                            className="group pl-2 h-14 text-slate-500 hover:text-slate-900 hover:bg-slate-50 rounded-xl"
                        >
                            <ChevronLeft className="mr-1 h-5 w-5 transition-transform group-hover:-translate-x-1" />
                            <div className="text-left hidden sm:block">
                                <p className="text-[10px] uppercase tracking-widest font-black text-slate-400">Previous</p>
                                <p className="text-sm font-bold truncate max-w-[180px] text-slate-700 group-hover:text-indigo-600 transition-colors">
                                    {previousModule.title}
                                </p>
                            </div>
                        </Button>
                    ) : (
                        <div />
                    )}
                </div>

                <div>
                    {nextModule && (
                        <Button
                            onClick={handleNext}
                            disabled={!optimisticCompleted}
                            className={cn(
                                "group pr-2 h-14 rounded-xl shadow-lg transition-all",
                                optimisticCompleted
                                    ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/20 hover:scale-105"
                                    : "bg-slate-100 text-slate-400 cursor-not-allowed hover:bg-slate-100"
                            )}
                            title={!optimisticCompleted ? "Complete current module first" : undefined}
                        >
                            <div className="text-right hidden sm:block mr-2">
                                <p className={cn(
                                    "text-[10px] uppercase tracking-widest font-black",
                                    optimisticCompleted ? "text-indigo-200" : "text-slate-400"
                                )}>
                                    {optimisticCompleted ? "Continue" : "Next Module"}
                                </p>
                                <p className={cn(
                                    "text-sm font-bold truncate max-w-[180px]",
                                    optimisticCompleted ? "text-white" : "text-slate-500"
                                )}>
                                    {nextModule.title}
                                </p>
                            </div>
                            <span className="sm:hidden font-bold mr-2">Next</span>
                            <ChevronRight className={cn(
                                "h-5 w-5 transition-transform",
                                optimisticCompleted && "group-hover:translate-x-1"
                            )} />
                        </Button>
                    )}
                </div>
            </div>
        </div>
    )
}
