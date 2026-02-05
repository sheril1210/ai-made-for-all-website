'use client'

import React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { CheckCircle2, XCircle, AlertCircle, Clock, RotateCcw, ArrowRight, FileText } from 'lucide-react'
import { startAssessmentAction } from '@/lib/actions/safe-assessment'
import { toast } from 'sonner'

interface Question {
    id: string
    title: string
    question_text: string
    question_type: string
    points: number
    question_metadata?: any
}

interface Answer {
    id: string
    question_id: string
    answer_text?: string
    answer_file_url?: string
    is_correct?: boolean | null
    points_awarded?: number | null
    feedback?: string | null
    graded_at?: string | null
    answer_metadata?: any
}

interface AssessmentResultViewProps {
    courseId: string
    courseSlug: string
    assessment: {
        id: string
        title: string
        passing_score: number
        max_attempts: number
    }
    attempt: {
        id: string
        score: number
        passed: boolean
        submitted_at: string
        graded_at?: string // Optional, as it might not be graded yet
        status: string
        attempt_number: number
    }
    questions: Question[]
    answers: Answer[]
    isPartiallyGraded: boolean
    isPendingReview: boolean
    attemptsRemaining: number | null
    totalPoints: number
}

export function AssessmentResultView({
    courseId,
    courseSlug,
    assessment,
    attempt,
    questions,
    answers,
    isPartiallyGraded,
    isPendingReview,
    attemptsRemaining,
    totalPoints,
}: AssessmentResultViewProps) {
    const router = useRouter()
    const [isRetrying, setIsRetrying] = React.useState(false)

    // Handle Retry
    const handleRetry = async () => {
        try {
            setIsRetrying(true)
            const result = await startAssessmentAction(courseId, assessment.id, true) // forceNew = true

            if (result.success && result.attemptId) {
                toast.success("Starting new attempt...")
                // Redirect directly to the attempt page to avoid ambiguity
                router.push(`/courses/${courseSlug}/assessments/${assessment.id}/attempt/${result.attemptId}`)
                router.refresh()
            } else {
                toast.error(result.error || "Failed to start new attempt")
                setIsRetrying(false)
            }
        } catch (error) {
            console.error("Retry error:", error)
            toast.error("Something went wrong")
            setIsRetrying(false)
        }
    }

    const totalAwardedPoints = answers.reduce((sum, a) => sum + (a.points_awarded || 0), 0)

    // Derive graded date:
    // 1. Try to find the latest graded_at from answers (for manual grading)
    // 2. If no answers have graded_at but attempt is done, use submitted_at (for auto-grading)
    const latestAnswerGradedAt = answers
        .map(a => a.graded_at ? new Date(a.graded_at).getTime() : 0)
        .reduce((max, current) => Math.max(max, current), 0)

    const effectiveGradedAt = latestAnswerGradedAt > 0
        ? new Date(latestAnswerGradedAt).toISOString()
        : (attempt.status === 'graded' || attempt.status === 'submitted' ? attempt.submitted_at : null)

    if (isPendingReview) {
        return (
            <div className="max-w-4xl mx-auto p-6 space-y-8">
                <div className="rounded-2xl border-2 border-blue-200 bg-blue-50/50 overflow-hidden shadow-sm">
                    <div className="p-8 text-center space-y-6">
                        <h1 className="text-3xl font-bold text-slate-900">
                            {assessment.title}
                        </h1>

                        <div className="flex justify-center">
                            <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-blue-100 text-blue-700 font-bold text-lg border border-blue-200">
                                <Clock className="w-6 h-6" />
                                <span>PENDING REVIEW</span>
                            </div>
                        </div>

                        <div className="space-y-4 max-w-md mx-auto">
                            <p className="text-slate-600 font-medium text-lg leading-relaxed">
                                Your assessment has been submitted and is currently awaiting teacher review.
                            </p>
                            <p className="text-slate-500 text-sm">
                                You will receive your grade and feedback once the review is complete.
                            </p>
                        </div>

                        <div className="flex flex-col items-center gap-2 text-sm text-slate-500 pt-6 border-t border-slate-200/60 max-w-2xl mx-auto">
                            <div className="flex items-center gap-1.5">
                                <Clock className="w-4 h-4" />
                                Submitted: {new Date(attempt.submitted_at).toLocaleString()}
                            </div>
                        </div>

                        <div className="pt-6">
                            <Link
                                href={`/courses/${courseSlug}`}
                                className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors shadow-sm hover:shadow"
                            >
                                Return to Course
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="max-w-4xl mx-auto p-6 space-y-8">
            {/* Header / Result Card */}
            <div className={`rounded-2xl border-2 overflow-hidden shadow-sm ${attempt.passed ? 'border-green-200 bg-green-50/50' : 'border-red-200 bg-red-50/50'
                }`}>
                <div className="p-8 text-center space-y-6">
                    {/* Assessment Title */}
                    <h1 className="text-3xl font-bold text-slate-900">
                        {assessment.title}
                    </h1>

                    {/* Status Badge */}
                    <div className="flex justify-center">
                        {attempt.passed ? (
                            <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-green-100 text-green-700 font-bold text-lg border border-green-200">
                                <CheckCircle2 className="w-6 h-6" />
                                <span>PASSED</span>
                            </div>
                        ) : (
                            <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-red-100 text-red-700 font-bold text-lg border border-red-200">
                                <XCircle className="w-6 h-6" />
                                <span>FAILED</span>
                            </div>
                        )}
                    </div>

                    {/* Score */}
                    <div className="space-y-1">
                        <div className={`text-5xl font-black tracking-tight ${attempt.passed ? 'text-green-900' : 'text-red-900'
                            }`}>
                            {Math.round(attempt.score)}%
                        </div>
                        <div className="text-slate-600 font-medium text-lg">
                            {totalAwardedPoints} / {totalPoints} points
                        </div>
                        {isPartiallyGraded && (
                            <div className="inline-block mt-2 px-3 py-1 bg-amber-100 text-amber-800 text-xs font-bold uppercase tracking-wider rounded border border-amber-200">
                                Preliminary Score - Awaiting Review
                            </div>
                        )}
                    </div>

                    {/* Meta Data */}
                    <div className="flex flex-col items-center gap-2 text-sm text-slate-500 pt-4 border-t border-slate-200/60 max-w-2xl mx-auto">
                        <div className="flex flex-wrap justify-center gap-6">
                            <div className="flex items-center gap-1.5">
                                <Clock className="w-4 h-4" />
                                Submitted: {new Date(attempt.submitted_at).toLocaleString()}
                            </div>
                            {effectiveGradedAt && (
                                <div className="flex items-center gap-1.5">
                                    <CheckCircle2 className="w-4 h-4" />
                                    Graded: {new Date(effectiveGradedAt).toLocaleString()}
                                </div>
                            )}
                        </div>
                        <div className="flex flex-wrap justify-center gap-6 font-medium text-slate-700">
                            <span className="flex items-center gap-1.5">
                                <span>Passing Score: {assessment.passing_score}%</span>
                            </span>
                            <span className="flex items-center gap-1.5 text-slate-500">
                                <span>•</span>
                                <span>Attempt {attempt.attempt_number}{assessment.max_attempts ? ` of ${assessment.max_attempts}` : ''}</span>
                            </span>
                        </div>
                    </div>

                    {/* Message & Actions */}
                    <div className="pt-6">
                        {attempt.passed ? (
                            <div className="space-y-4">
                                <h3 className="text-xl font-bold text-green-800">
                                    Congratulations! You passed this assessment.
                                </h3>
                                {/* Determine next link - for now just go back to course */}
                                <Link
                                    href={`/courses/${courseSlug}`}
                                    className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors shadow-sm hover:shadow"
                                >
                                    Continue to Next Module
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <h3 className="text-xl font-bold text-red-800">
                                        You scored below the passing grade.
                                    </h3>
                                    <p className="text-red-600">Review the feedback below and try again when ready.</p>
                                </div>

                                <div className="space-y-3">
                                    <div className="text-sm font-medium text-slate-500 uppercase tracking-widest">
                                        Attempt {attempt.attempt_number}{assessment.max_attempts ? ` of ${assessment.max_attempts}` : ''}
                                        {attemptsRemaining !== null && ` • ${attemptsRemaining} Remaining`}
                                    </div>
                                    <button
                                        onClick={handleRetry}
                                        disabled={isRetrying || (attemptsRemaining !== null && attemptsRemaining <= 0)}
                                        className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-slate-400"
                                    >
                                        <RotateCcw className={`w-4 h-4 ${isRetrying ? 'animate-spin' : ''}`} />
                                        {isRetrying ? 'Starting New Attempt...' : 'Retry Assessment'}
                                    </button>

                                    {attemptsRemaining !== null && attemptsRemaining <= 0 && (
                                        <div className="p-4 bg-slate-100 text-slate-600 rounded-lg inline-block font-medium border border-slate-200 mt-2">
                                            Maximum attempts reached. Contact your teacher for help.
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Question Breakdown */}
            <div className="space-y-6">
                <h2 className="text-2xl font-bold text-slate-800 px-1 border-b pb-4">Question Breakdown</h2>

                {questions.map((question, index) => {
                    const answer = answers.find(a => a.question_id === question.id)
                    // Determine status logic
                    let status: 'correct' | 'incorrect' | 'partial' | 'pending' = 'incorrect'

                    if (answer?.is_correct === true) status = 'correct'
                    else if (answer?.is_correct === false) status = 'incorrect'
                    else if (answer?.graded_at) {
                        if ((answer.points_awarded || 0) === question.points) status = 'correct'
                        else if ((answer.points_awarded || 0) > 0) status = 'partial'
                        else status = 'incorrect'
                    } else if (question.question_type !== 'mcq' && question.question_type !== 'true_false') {
                        status = 'pending'
                    }

                    // Helper to resolve option text for MCQs
                    const getOptionText = (val: string) => {
                        const options = question.question_metadata?.options || []
                        if (!options.length) return val

                        // Check if val is a label like 'A', 'B', etc.
                        if (val.length === 1 && val.match(/[A-Z]/)) {
                            const idx = val.charCodeAt(0) - 65 // 'A' is 65
                            if (options[idx]) {
                                return `${val}) ${options[idx]}`
                            }
                        }

                        // Fallback: If options are objects {id, text} or just strings
                        const match = options.find((o: any) => o.id === val || o.text === val || o === val)
                        if (typeof match === 'string') return match
                        return match?.text || match?.label || val
                    }

                    const userAnswerText = answer?.answer_text ||
                        (answer?.answer_metadata?.selectedOption ? getOptionText(answer.answer_metadata.selectedOption) : null)

                    const correctAnswerText = question.question_metadata?.correctAnswer ? getOptionText(question.question_metadata.correctAnswer) : null

                    // For visual correctness badge
                    const BadgeIcon = {
                        correct: CheckCircle2,
                        incorrect: XCircle,
                        partial: AlertCircle,
                        pending: Clock
                    }[status] || XCircle

                    const badgeColor = {
                        correct: 'text-green-600',
                        incorrect: 'text-red-500',
                        partial: 'text-orange-500',
                        pending: 'text-slate-400'
                    }[status]

                    const borderColor = {
                        correct: 'border-green-200 bg-green-50/30',
                        incorrect: 'border-red-200 bg-red-50/30',
                        partial: 'border-orange-200 bg-orange-50/30',
                        pending: 'border-slate-200 bg-slate-50/50'
                    }[status]

                    return (
                        <div key={question.id} className={`rounded-xl border p-6 space-y-4 ${borderColor}`}>
                            {/* Question Header */}
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex gap-3">
                                    <div className={`mt-0.5 ${badgeColor}`}>
                                        <BadgeIcon className="w-6 h-6" />
                                    </div>
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <h4 className={`font-bold text-lg ${status === 'correct' ? 'text-green-900' : status === 'incorrect' ? 'text-red-900' : 'text-slate-800'}`}>
                                                Question {index + 1}
                                            </h4>
                                            <span className="text-slate-400 font-normal text-xs uppercase tracking-wider bg-white/50 px-2 py-0.5 rounded border border-slate-200/50">
                                                {question.question_type.replace('_', ' ')}
                                            </span>
                                        </div>
                                        <div className="text-slate-800 leading-relaxed font-medium" dangerouslySetInnerHTML={{ __html: question.question_text }} />
                                    </div>
                                </div>
                                <div className="font-bold text-slate-500 whitespace-nowrap bg-white/60 px-3 py-1 rounded-lg border border-slate-200/50 text-sm">
                                    {answer?.points_awarded ?? 0} / {question.points} points
                                </div>
                            </div>

                            {/* Answer Section */}
                            <div className="space-y-3 pl-9">
                                {/* Your Answer / Correct Answer (if correct) */}
                                <div className={`p-4 rounded-lg border border-slate-200/60 ${status === 'correct' ? 'bg-green-100/50' : 'bg-white'}`}>
                                    <div className={`text-xs font-bold uppercase tracking-wider mb-2 ${status === 'correct' ? 'text-green-700' : 'text-slate-400'}`}>
                                        {status === 'correct' ? 'Correct Answer' : 'Your Answer'}
                                    </div>
                                    {answer ? (
                                        <div>
                                            {answer.answer_file_url ? (
                                                <a
                                                    href={answer.answer_file_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-2 text-indigo-600 hover:underline font-medium"
                                                >
                                                    <FileText className="w-4 h-4" />
                                                    View Submitted File
                                                </a>
                                            ) : (
                                                <div className="flex items-start justify-between gap-4">
                                                    <div className={`font-medium ${status === 'correct' ? 'text-green-800' : 'text-slate-800'}`}>
                                                        {userAnswerText || <span className="italic text-slate-400">No answer provided</span>}
                                                    </div>
                                                    {userAnswerText && (
                                                        <div className={`text-sm font-bold flex items-center gap-1 ${status === 'correct' ? 'text-green-600' :
                                                            status === 'incorrect' ? 'text-red-500' : 'text-slate-400'
                                                            }`}>
                                                            {status === 'correct' && <><CheckCircle2 className="w-4 h-4" /> Correct</>}
                                                            {status === 'incorrect' && <><XCircle className="w-4 h-4" /> Incorrect</>}
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="italic text-slate-400">Question skipped</div>
                                    )}
                                </div>

                                {/* Correct Answer (Shown if incorrect & MCQ/TF) */}
                                {status === 'incorrect' && (question.question_type === 'mcq' || question.question_type === 'true_false') && correctAnswerText && (
                                    <div className="p-4 bg-green-50 rounded-lg border border-green-200 space-y-1">
                                        <div className="text-xs font-bold text-green-700 uppercase tracking-wider">Correct Answer</div>
                                        <div className="text-green-900 font-medium">
                                            {correctAnswerText}
                                        </div>
                                    </div>
                                )}

                                {/* Feedback */}
                                {answer?.feedback && (
                                    <div className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-400 space-y-1">
                                        <div className="text-xs font-bold text-blue-700 uppercase tracking-wider">Teacher Feedback</div>
                                        <div className="text-blue-900 italic">
                                            "{answer.feedback}"
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
