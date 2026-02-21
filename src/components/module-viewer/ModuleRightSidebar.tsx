'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { CheckCircle2, Circle, Clock, Loader2 } from 'lucide-react'
import { markModuleCompleteAction } from '@/actions/modules'
import { SessionTimer } from '@/components/modules/SessionTimer'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useStudentProfile } from '@/hooks/useStudentProfile'
import { getAgeGroupStyles } from '@/lib/styles/age-styles'

interface ModuleRightSidebarProps {
    moduleId: string
    courseId: string
    userId: string
    status: 'completed' | 'in_progress' | 'not_started'
    progressPercentage: number
    estimatedDuration?: number | null
    contentType: string
}

export function ModuleRightSidebar({
    moduleId,
    courseId,
    userId,
    status,
    progressPercentage,
    estimatedDuration,
    contentType
}: ModuleRightSidebarProps) {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)
    const [optimisticStatus, setOptimisticStatus] = useState(status)

    useEffect(() => {
        setOptimisticStatus(status)
    }, [status])


    /* Correct logic: */
    // Sync state with props
    if (status !== optimisticStatus && !isLoading) {
        // logic to sync? Better to use useEffect.
    }

    // Actually, simpler:
    // useEffect(() => setOptimisticStatus(status), [status])
    // But better React pattern: key the component or use useEffect.

    const isComplete = optimisticStatus === 'completed'

    // Age Group Styling
    const { profile } = useStudentProfile(userId);
    const ageStyles = getAgeGroupStyles(profile?.age_group);

    const handleComplete = async () => {
        setIsLoading(true)
        // Don't set optimistic status yet if we suspect conditional logic might block it
        // Or set it and revert.
        setOptimisticStatus('completed')

        try {
            const res = await markModuleCompleteAction(userId, moduleId, courseId)

            if (res.status === 'completed') {
                import('sonner').then(({ toast }) => toast.success('Module completed!'));
                router.refresh()
            } else {
                // Revert if in_progress or failed
                setOptimisticStatus(status) // Revert to original status

                if (res.message) {
                    import('sonner').then(({ toast }) => toast.warning(res.message));
                } else if (res.error) {
                    import('sonner').then(({ toast }) => toast.error(res.error));
                }
            }
        } catch (error) {
            console.error(error)
            setOptimisticStatus(status)
            import('sonner').then(({ toast }) => toast.error('Failed to update progress'));
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="space-y-8 sticky top-6">
            <div className="space-y-4">
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">Your Progress</h3>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-bold text-slate-700">Completion</span>
                        <span className="text-sm font-bold text-indigo-600">{isComplete ? 100 : Math.round(progressPercentage)}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-indigo-500 transition-all duration-1000 ease-out rounded-full"
                            style={{ width: `${isComplete ? 100 : progressPercentage}%` }}
                        />
                    </div>
                </div>

                {estimatedDuration && (
                    <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
                        <Clock size={16} />
                        <span>~{estimatedDuration} min remaining</span>
                    </div>
                )}

                <SessionTimer />
            </div>



            {/* Manual Completion Button */}
            {
                contentType !== 'assessment' && (progressPercentage >= 50 || isComplete) && (
                    <Button
                        size="lg"
                        onClick={handleComplete}
                        disabled={isComplete || isLoading}
                        className={cn(
                            "w-full h-14 font-black uppercase tracking-widest text-xs rounded-xl transition-all",
                            ageStyles.feedback.button, // Use age-appropriate button base styles
                            isComplete
                                ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border border-emerald-200 opacity-80"
                                : "" // Let ageStyles handle the default active state
                        )}
                    >
                        {isLoading ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : isComplete ? (
                            <>
                                <CheckCircle2 className="mr-2 h-5 w-5" />
                                Completed
                            </>
                        ) : (
                            <>
                                <Circle className="mr-2 h-5 w-5" />
                                Mark as Complete
                            </>
                        )}
                    </Button>
                )
            }

            {/* Completion Prompt for < 50% */}
            {
                contentType !== 'assessment' && !isComplete && progressPercentage < 50 && (
                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-center">
                        <p className="text-xs text-slate-500 font-medium">
                            View at least 50% of the content to mark as complete.
                        </p>
                    </div>
                )
            }
        </div >
    )
}
