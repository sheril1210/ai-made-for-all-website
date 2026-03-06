'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Check } from 'lucide-react'
import {
    Assessment,
    Question,
    StudentAssessmentAttempt,
    StudentAnswer
} from '@/types/assessment'
import { saveAnswerAction, submitAssessmentAction } from '@/lib/actions/safe-assessment'
import { AssessmentTimer } from './AssessmentTimer'
import { QuestionCard } from './QuestionCard'
import { AssessmentNavigation } from './AssessmentNavigation'
import { SubmitConfirmationModal } from './SubmitConfirmationModal'
import { toast } from 'sonner' // Assuming existing toast setup or replace with alert/custom

interface QuizInterfaceProps {
    courseId: string
    courseSlug: string
    assessment: Assessment
    attempt: StudentAssessmentAttempt
    questions: Question[]
    initialAnswers: StudentAnswer[]
}

export function QuizInterface({
    courseId,
    courseSlug,
    assessment,
    attempt,
    questions,
    initialAnswers,
}: QuizInterfaceProps) {
    const router = useRouter()
    // State for current question
    const [currentIndex, setCurrentIndex] = useState(0)

    // State for answers (optimistic UI)
    const [answers, setAnswers] = useState<Record<string, any>>(() => {
        // Map initial answers to a key-value store
        const map: Record<string, any> = {}
        initialAnswers.forEach(ans => {
            if (ans.answer_metadata) {
                map[ans.question_id] = ans.answer_metadata
            } else if (ans.answer_text) {
                map[ans.question_id] = { text: ans.answer_text }
            }
        })
        return map
    })

    // State for saving status
    const [savingStatus, setSavingStatus] = useState<Record<string, { isSaving: boolean; lastSavedAt: Date | null }>>({})

    // State for submission
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [showSubmitModal, setShowSubmitModal] = useState(false)
    // State for time up
    const [isTimeUp, setIsTimeUp] = useState(false)
    const [isSubmitted, setIsSubmitted] = useState(false)

    // Debounce timers ref
    const debounceTimersRef = useRef<Record<string, NodeJS.Timeout>>({})

    // Track unsaved changes relative to last successful save
    const [dirtyAnswers, setDirtyAnswers] = useState<Record<string, any>>({})

    // Save Logic
    const saveAnswer = async (questionId: string, answerData: any) => {
        // Clear timer if exists
        if (debounceTimersRef.current[questionId]) {
            clearTimeout(debounceTimersRef.current[questionId])
            delete debounceTimersRef.current[questionId]
        }

        setSavingStatus(prev => ({
            ...prev,
            [questionId]: { isSaving: true, lastSavedAt: prev[questionId]?.lastSavedAt || null }
        }))

        try {
            // Remove forceSave flag
            const { forceSave, ...cleanAnswerData } = answerData

            const result = await saveAnswerAction(attempt.id, questionId, {
                answer_text: cleanAnswerData.text,
                answer_file_url: cleanAnswerData.fileUrl,
                answer_metadata: cleanAnswerData
            })

            if (!result.success) throw new Error(result.error)

            setSavingStatus(prev => ({
                ...prev,
                [questionId]: { isSaving: false, lastSavedAt: new Date() }
            }))

            // Clear dirty state for this question
            setDirtyAnswers(prev => {
                const next = { ...prev }
                delete next[questionId]
                return next
            })

        } catch (error) {
            console.error('Failed to save answer:', error)
            toast.error('Failed to save answer.')
            setSavingStatus(prev => ({
                ...prev,
                [questionId]: { isSaving: false, lastSavedAt: prev[questionId]?.lastSavedAt || null }
            }))
        }
    }

    // Handlers
    const handleAnswerChange = useCallback((questionId: string, answerData: any) => {
        // 1. Optimistic Update
        setAnswers(prev => ({
            ...prev,
            [questionId]: answerData
        }))

        // Mark as dirty
        setDirtyAnswers(prev => ({
            ...prev,
            [questionId]: answerData
        }))

        // 2. Debounce Logic
        if (debounceTimersRef.current[questionId]) {
            clearTimeout(debounceTimersRef.current[questionId])
        }

        if (answerData.forceSave) {
            saveAnswer(questionId, answerData)
        } else {
            debounceTimersRef.current[questionId] = setTimeout(() => {
                saveAnswer(questionId, answerData)
            }, 3000)
        }
    }, [attempt.id])

    // Clean up timers
    useEffect(() => {
        return () => {
            Object.values(debounceTimersRef.current).forEach(timer => clearTimeout(timer))
        }
    }, [])

    // State for result
    const [gradingResult, setGradingResult] = useState<{
        requiresManualGrading: boolean;
        score: number | null;
        passed: boolean | null;
    } | null>(null)

    // ... existing code ...

    // Submit Handler
    const handleSubmit = useCallback(async () => {
        setIsSubmitting(true)
        try {
            // 1. Force save all dirty answers
            const dirtyQuestionIds = Object.keys(dirtyAnswers)
            if (dirtyQuestionIds.length > 0) {
                toast.loading('Saving answers...')
                await Promise.all(dirtyQuestionIds.map(qId => saveAnswer(qId, dirtyAnswers[qId])))
                toast.dismiss()
            }

            // 2. Submit
            const result = await submitAssessmentAction(courseId, assessment.id, attempt.id)

            if (result.success) {
                toast.success('Assessment submitted successfully!')
                router.push(`/courses/${courseSlug}/assessments/${assessment.id}/results/${attempt.id}`)
            } else {
                throw new Error(result.error)
            }
        } catch (error: any) {
            console.error('Submission failed:', error)
            toast.error(error.message || 'Failed to submit assessment. Please try again.')
            setIsSubmitting(false)
            setShowSubmitModal(false)
        }
    }, [courseId, assessment.id, attempt.id, courseSlug, router, dirtyAnswers])

    const handleTimeExpire = useCallback(() => {
        // Auto-submit
        setIsTimeUp(true)
        toast('Time is up! Submitting your assessment...', { icon: '⏰' })
        handleSubmit()
    }, [handleSubmit])


    const currentQuestion = questions[currentIndex]
    const answeredCount = Object.keys(answers).length

    if (isSubmitted) {
        const isPending = gradingResult?.requiresManualGrading ?? true // Default to pending if no result (safety)

        return (
            <div className="max-w-2xl mx-auto px-4 py-16 text-center">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    {/* Header Banner matching user request style concept */}
                    <div className="bg-slate-50 border-b border-slate-100 p-6">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Check className="w-8 h-8 text-green-600" />
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900 uppercase tracking-tight">
                            {isPending ? 'Assessment Submitted' : 'Assessment Completed'}
                        </h1>
                        {isPending && (
                            <span className="inline-block mt-2 px-3 py-1 bg-blue-100 text-blue-700 text-xs font-bold uppercase tracking-widest rounded-full">
                                Pending Review
                            </span>
                        )}
                    </div>

                    <div className="p-8 md:p-12 space-y-6">
                        <div className="space-y-2">
                            <p className="text-xl text-slate-800 font-medium">
                                Your assessment has been submitted successfully!
                            </p>
                            {isPending ? (
                                <>
                                    <p className="text-slate-600">
                                        Results will be available after teacher review.
                                    </p>
                                    <p className="text-slate-500 text-sm">
                                        You will receive a notification when grading is complete.
                                    </p>
                                </>
                            ) : (
                                <div className="py-4">
                                    <p className="text-slate-600 mb-2">You scored:</p>
                                    <div className="text-4xl font-black text-slate-900 mb-2">
                                        {gradingResult?.score} <span className="text-lg text-slate-400 font-medium">points</span>
                                    </div>
                                    <p className={`text-lg font-bold ${gradingResult?.passed ? 'text-green-600' : 'text-red-600'}`}>
                                        {gradingResult?.passed ? 'PASSED' : 'DID NOT PASS'}
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="pt-6 border-t border-slate-100">
                            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-6">
                                Submitted: {new Date().toLocaleString()}
                            </p>

                            <button
                                onClick={() => router.push(`/courses/${courseSlug}`)}
                                className="inline-flex items-center justify-center px-8 py-4 bg-slate-900 text-white rounded-xl font-bold shadow-lg hover:bg-slate-800 hover:shadow-xl hover:-translate-y-1 transition-all w-full md:w-auto"
                            >
                                Return to Dashboard
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    if (questions.length === 0) {
        return (
            <div className="max-w-2xl mx-auto px-4 py-16 text-center">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12">
                    <h2 className="text-xl font-bold text-slate-900 mb-4">No Questions Found</h2>
                    <p className="text-slate-600 mb-8">This assessment doesn't have any questions yet. Please contact your instructor.</p>
                    <button
                        onClick={() => router.push(`/courses/${courseSlug}`)}
                        className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold"
                    >
                        Return to Course
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <h1 className="text-2xl font-bold text-slate-900">{assessment.title}</h1>
                        {assessment.max_attempts && (
                            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-bold uppercase tracking-wider border border-slate-200">
                                Attempt {attempt.attempt_number} of {assessment.max_attempts}
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                        <div className="w-full max-w-[200px] h-2 bg-slate-200 rounded-full md:w-32">
                            <div
                                className="h-2 bg-purple-600 rounded-full transition-all duration-500"
                                style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                            />
                        </div>
                        <span className="text-sm text-slate-500 font-medium">
                            {currentIndex + 1} of {questions.length}
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-4 bg-white px-4 py-2 rounded-lg shadow-sm border border-slate-200">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Time Remaining</span>
                    <AssessmentTimer
                        timeLimitMinutes={assessment.time_limit_minutes}
                        startedAt={attempt.started_at}
                        onExpire={handleTimeExpire}
                    />
                </div>
            </div>

            {/* Main Content */}
            <div className="mb-24 md:mb-0">
                <QuestionCard
                    question={currentQuestion}
                    questionIndex={currentIndex}
                    totalQuestions={questions.length}
                    selectedAnswer={answers[currentQuestion.id]}
                    onAnswerChange={(ans) => handleAnswerChange(currentQuestion.id, ans)}
                    isSaving={savingStatus[currentQuestion.id]?.isSaving || false}
                    lastSavedAt={savingStatus[currentQuestion.id]?.lastSavedAt || null}
                    disabled={isTimeUp}
                    attemptId={attempt.id}
                    userId={attempt.user_id}
                />

                <AssessmentNavigation
                    currentIndex={currentIndex}
                    totalQuestions={questions.length}
                    onPrevious={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                    onNext={() => setCurrentIndex(prev => Math.min(questions.length - 1, prev + 1))}
                    onSubmit={() => setShowSubmitModal(true)}
                    canGoNext={currentIndex < questions.length - 1}
                    canGoPrevious={currentIndex > 0}
                    isSubmitting={isSubmitting}
                    disabled={isTimeUp}
                />
            </div>

            {/* Submit Modal */}
            <SubmitConfirmationModal
                isOpen={showSubmitModal}
                onClose={() => setShowSubmitModal(false)}
                onConfirm={handleSubmit}
                answeredCount={answeredCount}
                totalCount={questions.length}
                isSubmitting={isSubmitting}
            />
        </div>
    )
}
