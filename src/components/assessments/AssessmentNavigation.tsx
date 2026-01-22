'use client'

import { ArrowLeft, ArrowRight, Send } from 'lucide-react'

interface AssessmentNavigationProps {
    currentIndex: number
    totalQuestions: number
    onPrevious: () => void
    onNext: () => void
    onSubmit: () => void
    canGoNext: boolean
    canGoPrevious: boolean
    isSubmitting: boolean
    disabled?: boolean
}

export function AssessmentNavigation({
    currentIndex,
    totalQuestions,
    onPrevious,
    onNext,
    onSubmit,
    canGoNext,
    canGoPrevious,
    isSubmitting,
    disabled = false,
}: AssessmentNavigationProps) {
    const isLastQuestion = currentIndex === totalQuestions - 1

    return (
        <div className="flex items-center justify-between mt-6">
            <button
                onClick={onPrevious}
                disabled={!canGoPrevious || isSubmitting || disabled}
                className={`
          flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-all
          ${!canGoPrevious
                        ? 'text-slate-300 cursor-not-allowed hidden md:flex' // Hide on mobile if disabled to save space? Or just dim.
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent hover:border-slate-200'
                    }
        `}
            >
                <ArrowLeft className="w-4 h-4" />
                Previous
            </button>

            {isLastQuestion ? (
                <button
                    onClick={onSubmit}
                    disabled={isSubmitting || disabled}
                    className="flex items-center gap-2 px-8 py-2.5 bg-purple-600 text-white rounded-xl font-medium shadow-md hover:bg-purple-700 hover:shadow-lg transition-all transform active:scale-95 disabled:opacity-70 disabled:active:scale-100 ml-auto"
                >
                    {isSubmitting ? 'Submitting...' : 'Submit Assessment'}
                    {!isSubmitting && <Send className="w-4 h-4" />}
                </button>
            ) : (
                <button
                    onClick={onNext}
                    disabled={!canGoNext || isSubmitting || disabled}
                    className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-xl font-medium shadow hover:bg-slate-800 transition-all hover:pr-4 group ml-auto"
                >
                    Next
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
            )}
        </div>
    )
}
