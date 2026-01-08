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

    // Keyboard Shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return

            if (e.key === 'ArrowLeft' && previousModule) {
                router.push(`/courses/${courseSlug}/modules/${previousModule.slug}`)
            }

            if (e.key === 'ArrowRight' && nextModule && isCompleted) {
                // Only allow arrow right navigation if current module is completed
                router.push(`/courses/${courseSlug}/modules/${nextModule.slug}`)
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [previousModule, nextModule, courseSlug, router, isCompleted])

    const handleMarkComplete = async () => {
        setIsMarkingComplete(true)
        try {
            const result = await markModuleCompleteAction(userId, currentModuleId, courseId)

            if (result.success) {
                toast.success('Module completed!')
                router.refresh()
                // Optional: Auto-redirect or show a "Continue" prompt (handled by UI state update)
            } else {
                toast.error(result.error || 'Failed to mark as complete')
            }
        } catch (error) {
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
            {!isCompleted && (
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
                            disabled={!isCompleted}
                            className={cn(
                                "group pr-2 h-14 rounded-xl shadow-lg transition-all",
                                isCompleted
                                    ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/20 hover:scale-105"
                                    : "bg-slate-100 text-slate-400 cursor-not-allowed hover:bg-slate-100"
                            )}
                            title={!isCompleted ? "Complete current module first" : undefined}
                        >
                            <div className="text-right hidden sm:block mr-2">
                                <p className={cn(
                                    "text-[10px] uppercase tracking-widest font-black",
                                    isCompleted ? "text-indigo-200" : "text-slate-400"
                                )}>
                                    {isCompleted ? "Continue" : "Next Module"}
                                </p>
                                <p className={cn(
                                    "text-sm font-bold truncate max-w-[180px]",
                                    isCompleted ? "text-white" : "text-slate-500"
                                )}>
                                    {nextModule.title}
                                </p>
                            </div>
                            <span className="sm:hidden font-bold mr-2">Next</span>
                            <ChevronRight className={cn(
                                "h-5 w-5 transition-transform",
                                isCompleted && "group-hover:translate-x-1"
                            )} />
                        </Button>
                    )}
                </div>
            </div>
        </div>
    )
}
