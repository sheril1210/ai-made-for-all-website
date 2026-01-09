'use client'

import { useState, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
    Assessment,
    Question,
    StudentAssessmentAttempt,
    StudentAnswer
} from '@/types/assessment'
import { saveAnswerAction, submitAssessmentAction } from '@/lib/actions/assessment'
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

    // Handlers
    const handleAnswerChange = useCallback(async (questionId: string, answerData: any) => {
        // 1. Optimistic Update
        setAnswers(prev => ({
            ...prev,
            [questionId]: answerData
        }))

        // 2. Set saving state
        setSavingStatus(prev => ({
            ...prev,
            [questionId]: { isSaving: true, lastSavedAt: prev[questionId]?.lastSavedAt || null }
        }))

        // 3. Call Server Action
        try {
            const result = await saveAnswerAction(attempt.id, questionId, {
                answer_metadata: answerData // For MCQ, we generally just send metadata. For Short Answer, text.
                // We might need to adjust based on structure. 
                // AssessmentAction expects { answer_text, answer_metadata }
                // For MCQ: answer_metadata = { selectedOption: 'A' }
            })

            if (!result.success) {
                throw new Error(result.error)
            }

            // 4. Update saved state
            setSavingStatus(prev => ({
                ...prev,
                [questionId]: { isSaving: false, lastSavedAt: new Date() }
            }))
        } catch (error) {
            console.error('Failed to save answer:', error)
            toast.error('Failed to save answer. Please check your connection.')
            setSavingStatus(prev => ({
                ...prev,
                [questionId]: { isSaving: false, lastSavedAt: prev[questionId]?.lastSavedAt || null } // Keep old valid time
            }))
        }
    }, [attempt.id])

    // Submit Handler
    const handleSubmit = useCallback(async () => {
        setIsSubmitting(true)
        try {
            const result = await submitAssessmentAction(courseId, assessment.id, attempt.id)

            if (result.success) {
                toast.success('Assessment submitted successfully!')
                router.push(`/courses/${courseSlug}/assessments/${assessment.id}/results/${attempt.id}`)
            } else {
                throw new Error(result.error)
            }
        } catch (error) {
            console.error('Submission failed:', error)
            toast.error('Failed to submit assessment. Please try again.')
            setIsSubmitting(false)
            setShowSubmitModal(false)
        }
    }, [courseId, assessment.id, attempt.id, router])

    const handleTimeExpire = useCallback(() => {
        // Auto-submit
        toast('Time is up! Submitting your assessment...', { icon: '⏰' })
        handleSubmit()
    }, [handleSubmit])


    const currentQuestion = questions[currentIndex]
    const answeredCount = Object.keys(answers).length

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">{assessment.title}</h1>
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
