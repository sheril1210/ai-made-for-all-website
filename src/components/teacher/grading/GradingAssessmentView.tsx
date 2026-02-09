'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { ChevronLeft, ChevronRight, Save, CheckCircle, Zap } from 'lucide-react'
import { ShortAnswerGradingView } from './questions/ShortAnswerGradingView'
import { McqGradingView } from './questions/McqGradingView'
import { FileUploadGradingView } from './questions/FileUploadGradingView'
import { updateAnswerGrade, finalizeAssessmentGrading } from '@/lib/actions/teacher-grading'
import { toast } from 'sonner'
import { GradingCompleteModal } from './GradingCompleteModal'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

interface GradingAssessmentViewProps {
    attemptId: string
    initialData: any
}

export function GradingAssessmentView({ attemptId, initialData }: GradingAssessmentViewProps) {
    const router = useRouter()

    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
    const [isSaving, setIsSaving] = useState(false)
    const [questions, setQuestions] = useState(() => {
        return initialData.questions.map((q: any) => {
            if (q.question_type !== 'mcq' && !q.answer?.graded_by) {
                return {
                    ...q,
                    answer: {
                        ...q.answer,
                        points_awarded: ''
                    }
                }
            }
            return q
        })
    })

    // Grading Summary State
    const [showSummary, setShowSummary] = useState(false)
    const [gradingSummary, setGradingSummary] = useState<any>(null)

    // Helper to calculate and show summary
    const calculateAndShowSummary = useCallback(() => {
        const totalScore = questions.reduce((acc: number, q: any) => acc + (q.answer?.points_awarded || 0), 0)
        const maxScore = questions.reduce((acc: number, q: any) => acc + (q.points || 0), 0)
        const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0

        setGradingSummary({
            totalStudents: 1, // Placeholder
            averageScore: percentage,
            passRate: percentage >= 60 ? 100 : 0,
            passedCount: percentage >= 60 ? 1 : 0,
            distribution: {
                gt90: percentage >= 90 ? 1 : 0,
                gt80: percentage >= 80 && percentage < 90 ? 1 : 0,
                gt70: percentage >= 70 && percentage < 80 ? 1 : 0,
                gt60: percentage >= 60 && percentage < 70 ? 1 : 0,
                lt60: percentage < 60 ? 1 : 0,
            }
        })
        setShowSummary(true)
    }, [questions])

    // Keyboard Shortcuts State
    const [quickGradeMode, setQuickGradeMode] = useState(true)

    const isReadOnly = initialData.status === 'graded'

    const currentQuestion = questions[currentQuestionIndex]
    const totalQuestions = questions.length

    const gradedCount = questions.filter((q: any) => {
        if (q.question_type === 'mcq') return true
        return !!q.answer?.graded_by && (q.answer?.points_awarded !== '' && q.answer?.points_awarded !== null)
    }).length
    const progress = totalQuestions > 0 ? (gradedCount / totalQuestions) * 100 : 100

    const isLastQuestion = currentQuestionIndex === totalQuestions - 1

    // Handlers
    const handleGradeChange = (points: number | null, feedback: string) => {
        if (isReadOnly) return
        const updatedQuestions = [...questions]
        const currentQ = { ...updatedQuestions[currentQuestionIndex] }
        if (!currentQ.answer) currentQ.answer = {}

        currentQ.answer = {
            ...currentQ.answer,
            points_awarded: points,
            feedback: feedback,
            graded_by: 'me'
        }
        updatedQuestions[currentQuestionIndex] = currentQ
        setQuestions(updatedQuestions)
    }

    const saveCurrentGrade = async (shouldRevalidate: boolean = false) => {
        if (isReadOnly) return true // Treat as success to allow navigation

        if (!currentQuestion?.answer?.id) return

        if (currentQuestion.answer.points_awarded === null || currentQuestion.answer.points_awarded === undefined || currentQuestion.answer.points_awarded === '') return

        setIsSaving(true)
        const result = await updateAnswerGrade(
            currentQuestion.answer.id,
            currentQuestion.answer.points_awarded,
            currentQuestion.answer.feedback,
            shouldRevalidate
        )
        setIsSaving(false)

        if (!result.success) {
            toast.error("Error saving grade", { description: result.error })
            return false
        }
        return true
    }

    const handleNext = async () => {
        const success = await saveCurrentGrade(false)
        if (success !== false && currentQuestionIndex < totalQuestions - 1) {
            setCurrentQuestionIndex(prev => prev + 1)
        }
    }

    const handlePrevious = async () => {
        await saveCurrentGrade(false)
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(prev => prev - 1)
        }
    }

    // Verify imports: make sure useSearchParams is imported from 'next/navigation' at the top if not already (it will be added by the tool user mentally or I should check imports first)
    // Actually, I need to check imports. The file view previously showed imports.
    // I need to add useSearchParams to imports.

    const handleFinalize = async () => {
        if (isReadOnly) {
            router.push('/teacher/grading-queue')
            return
        }

        await saveCurrentGrade()

        const ungraded = questions.find((q: any) => {
            if (q.question_type === 'mcq') return false
            return q.answer?.points_awarded === null || q.answer?.points_awarded === undefined || q.answer?.points_awarded === ''
        })

        if (ungraded) {
            toast.error("Grading Incomplete", {
                description: `Question ${questions.indexOf(ungraded) + 1} is not graded.`
            })
            const index = questions.findIndex((q: any) => q.id === ungraded.id)
            if (index !== -1) setCurrentQuestionIndex(index)
            return
        }

        setIsSaving(true)
        const result = await finalizeAssessmentGrading(attemptId)
        setIsSaving(false)

        if (result.success) {
            // Persist state in sessionStorage to survive revalidation/remounts
            try {
                sessionStorage.setItem(`grading_complete_${attemptId}`, 'true')
            } catch (e) {
                console.error('Session storage error:', e)
            }

            calculateAndShowSummary()
        } else {
            toast.error("Error finalizing", { description: result.error })
        }
    }

    // Check for persisted state on mount
    useEffect(() => {
        try {
            const isJustGraded = sessionStorage.getItem(`grading_complete_${attemptId}`) === 'true'
            if (isJustGraded && !showSummary) {
                calculateAndShowSummary()
            }
        } catch (e) {
            // ignore
        }
    }, [attemptId, calculateAndShowSummary, showSummary])

    const handleSummaryOpenChange = (open: boolean) => {
        setShowSummary(open)
        if (!open) {
            // Clear the flag when closing the modal so it doesn't pop up again on refresh
            try {
                sessionStorage.removeItem(`grading_complete_${attemptId}`)
            } catch (e) {
                // ignore
            }
        }
    }

    // Keyboard Shortcuts
    useEffect(() => {
        if (!quickGradeMode || isReadOnly) return

        const handleKeyDown = (e: KeyboardEvent) => {
            // Check if user is typing in a text field (ignore shortcuts except special combos)
            const target = e.target as HTMLElement
            const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA'
            const isNumberInput = target.tagName === 'INPUT' && (target as HTMLInputElement).type === 'number'

            if (e.key === 'Enter') {
                if (e.ctrlKey || e.metaKey) {
                    // Ctrl+Enter always submits
                    e.preventDefault()
                    if (isLastQuestion) handleFinalize()
                    else handleNext()
                } else if (!isInput) {
                    // Enter only navigates if not typing
                    e.preventDefault()
                    if (isLastQuestion) handleFinalize()
                    else handleNext()
                }
            }

            // Shortcuts for Full/Half points
            // Allow if validation is not an input OR if it is a number input (points field)
            // We specifically want to allow F/H while inside the points field
            if ((!isInput || isNumberInput) && (e.key === 'f' || e.key === 'F')) {
                e.preventDefault()
                if (currentQuestion.question_type !== 'mcq') {
                    handleGradeChange(currentQuestion.points, currentQuestion.answer?.feedback || '')
                    toast.info("Full Points Assigned", { duration: 1000 })
                }
                return
            }

            if ((!isInput || isNumberInput) && (e.key === 'h' || e.key === 'H')) {
                e.preventDefault()
                if (currentQuestion.question_type !== 'mcq') {
                    handleGradeChange(Math.floor(currentQuestion.points / 2), currentQuestion.answer?.feedback || '')
                    toast.info("Half Points Assigned", { duration: 1000 })
                }
                return
            }

            if (isInput) return // Don't trigger navigation shortcuts while typing

            if (e.key === 'ArrowRight') {
                if (!isLastQuestion) handleNext()
            }

            if (e.key === 'ArrowLeft') {
                if (currentQuestionIndex > 0) handlePrevious()
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [quickGradeMode, currentQuestionIndex, questions, isLastQuestion, isReadOnly])


    if (questions.length === 0) {
        return (
            <div className="max-w-4xl mx-auto space-y-6 pt-10 text-center">
                {/* ... (existing empty state) ... */}
                <div className="bg-white p-8 rounded-lg border shadow-sm">
                    <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                    <h2 className="text-xl font-bold mb-2">No Grading Required</h2>
                    <Button onClick={() => router.push('/teacher/grading-queue')}>Return to Grading Queue</Button>
                </div>
            </div>
        )
    }

    return (
        <TooltipProvider>
            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header with Student Context */}
                <div className="bg-white p-6 rounded-lg border shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <h2 className="text-2xl font-bold text-slate-900">{initialData.student_name}</h2>
                            {initialData.student_age_group && (
                                <Badge variant="secondary" className="text-xs">
                                    Age: {initialData.student_age_group}
                                </Badge>
                            )}
                            {initialData.student_dreyfus_stage && (
                                <Badge variant="outline" className="text-xs capitalize border-indigo-200 text-indigo-700 bg-indigo-50">
                                    Dreyfus: {initialData.student_dreyfus_stage}
                                </Badge>
                            )}
                        </div>
                        <p className="text-muted-foreground text-sm">{initialData.assessment_title}</p>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                        <div className="flex items-center gap-2">
                            {!isReadOnly && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className={`text-xs ${quickGradeMode ? 'text-amber-600 bg-amber-50' : 'text-muted-foreground'}`}
                                    onClick={() => setQuickGradeMode(!quickGradeMode)}
                                >
                                    <Zap className="w-3 h-3 mr-1" />
                                    Quick Grade: {quickGradeMode ? 'ON' : 'OFF'}
                                </Button>
                            )}
                        </div>
                        <div className="flex gap-2">
                            <Button variant="outline" onClick={async () => {
                                await saveCurrentGrade(true)
                                router.push('/teacher/grading-queue')
                            }}>
                                Exit
                            </Button>
                            {!isReadOnly && (
                                <Button
                                    onClick={() => saveCurrentGrade(false)}
                                    disabled={isSaving}
                                >
                                    <Save className="w-4 h-4 mr-2" />
                                    Save
                                </Button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Progress */}
                <div className="bg-white p-4 rounded-lg border shadow-sm">
                    <div className="flex justify-between text-sm mb-2">
                        <span className="font-medium text-muted-foreground">Grading Progress</span>
                        <span className="font-bold">{gradedCount} of {totalQuestions} graded</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                </div>

                {/* Question Viewer */}
                <div className="bg-white p-8 rounded-lg border shadow-sm min-h-[400px]">
                    <div className="mb-6 flex justify-between items-center border-b pb-4">
                        <span className="font-bold text-slate-500 uppercase tracking-widest text-sm">Question {currentQuestionIndex + 1}</span>
                        <div className="flex items-center gap-4">
                            {quickGradeMode && !isReadOnly && (
                                <div className="hidden lg:flex items-center gap-3 text-xs text-muted-foreground bg-slate-50 px-3 py-1 rounded-full">
                                    <span>[F] Full</span>
                                    <span>[H] Half</span>
                                    <span>[Enter] Next</span>
                                </div>
                            )}
                            <Badge variant="outline">{currentQuestion.question_type.replace('_', ' ')}</Badge>
                        </div>
                    </div>

                    {currentQuestion.question_type === 'mcq' && (
                        <div>
                            <div className="mb-4 bg-blue-50 p-4 rounded text-blue-800 text-sm border border-blue-100 flex justify-between items-center">
                                <span>Auto-graded Question (Review & Override if needed)</span>
                            </div>
                            <McqGradingView
                                question={currentQuestion}
                                answer={currentQuestion.answer}
                                isReadOnly={isReadOnly}
                            />
                        </div>
                    )}

                    {currentQuestion.question_type === 'short_answer' && (
                        <ShortAnswerGradingView
                            question={currentQuestion}
                            answer={currentQuestion.answer}
                            onGradeChange={handleGradeChange}
                            isReadOnly={isReadOnly}
                        />
                    )}

                    {currentQuestion.question_type === 'file_upload' && (
                        <FileUploadGradingView
                            question={currentQuestion}
                            answer={currentQuestion.answer}
                            onGradeChange={handleGradeChange}
                            isReadOnly={isReadOnly}
                        />
                    )}
                </div>

                {/* Navigation */}
                <div className="flex justify-between items-center pt-4">
                    <Button
                        variant="ghost"
                        onClick={handlePrevious}
                        disabled={currentQuestionIndex === 0 || isSaving}
                        className="w-32"
                    >
                        <ChevronLeft className="w-4 h-4 mr-2" />
                        Previous
                    </Button>

                    {isLastQuestion ? (
                        <Button
                            onClick={handleFinalize}
                            disabled={isSaving}
                            className={`w-48 ${isReadOnly ? 'bg-slate-800' : 'bg-green-600 hover:bg-green-700'}`}
                        >
                            {isReadOnly ? (
                                <>
                                    <ChevronLeft className="w-4 h-4 mr-2" />
                                    Back to Queue
                                </>
                            ) : (
                                <>
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    Complete Review
                                </>
                            )}
                        </Button>
                    ) : (
                        <Button
                            onClick={handleNext}
                            disabled={isSaving}
                            className="w-32"
                        >
                            Next
                            <ChevronRight className="w-4 h-4 ml-2" />
                        </Button>
                    )}
                </div>

                {/* Summary Modal */}
                {gradingSummary && (
                    <GradingCompleteModal
                        isOpen={showSummary}
                        onOpenChange={handleSummaryOpenChange}
                        summary={gradingSummary}
                        courseId={initialData.course_id || 'unknown'}
                        assessmentId={initialData.assessment_id || 'unknown'}
                    />
                )}
            </div>
        </TooltipProvider>
    )
}
