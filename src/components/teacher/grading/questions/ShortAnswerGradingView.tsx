'use client'

import { useState, useEffect } from 'react'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { FeedbackTemplateSelector } from '../FeedbackTemplateSelector'

interface ShortAnswerGradingViewProps {
    question: any
    answer: any
    onGradeChange: (points: number | null, feedback: string) => void
    isReadOnly?: boolean
}

export function ShortAnswerGradingView({ question, answer, onGradeChange, isReadOnly = false }: ShortAnswerGradingViewProps) {
    const [points, setPoints] = useState<number | string>(answer?.points_awarded ?? '')
    const [feedback, setFeedback] = useState<string>(answer?.feedback ?? '')

    // Sync with parent when props change (e.g. navigation or shortcuts)
    useEffect(() => {
        setPoints(answer?.points_awarded ?? '')
        setFeedback(answer?.feedback ?? '')
    }, [answer?.points_awarded, answer?.feedback, answer?.id])

    const handlePointsChange = (val: string) => {
        if (isReadOnly) return
        if (val === '') {
            setPoints('')
            onGradeChange(null, feedback)
            return
        }
        const num = parseInt(val)
        if (!isNaN(num) && num >= 0 && num <= question.points) {
            setPoints(num)
            onGradeChange(num, feedback)
        }
    }

    const handleFeedbackChange = (val: string) => {
        if (isReadOnly) return
        setFeedback(val)
        const pointsNum = points === '' ? null : (typeof points === 'number' ? points : null)
        onGradeChange(pointsNum, val)
    }

    const handleTemplateSelect = (text: string) => {
        if (isReadOnly) return
        handleFeedbackChange(text)
    }

    return (
        <div className="space-y-8">
            <div className="prose max-w-none">
                <h3 className="text-lg font-medium mb-4">{question.question_text}</h3>

                <div className="bg-slate-50 p-4 rounded-lg border">
                    <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Student Answer</Label>
                    <div className="whitespace-pre-wrap font-serif text-lg leading-relaxed">
                        {answer?.answer_text || <span className="text-muted-foreground italic">No answer provided.</span>}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t">
                <div className="col-span-1">
                    <Label className="mb-2 block">Points (Max {question.points})</Label>
                    <div className="flex items-center gap-2">
                        <Input
                            type="number"
                            min={0}
                            max={question.points}
                            value={points}
                            onChange={(e) => handlePointsChange(e.target.value)}
                            disabled={isReadOnly}
                            className={`text-lg font-bold w-24 ${points === '' ? 'border-red-300 ring-red-200' : ''}`}
                        />
                        <span className="text-muted-foreground text-sm">/ {question.points}</span>
                    </div>
                </div>

                <div className="col-span-2 space-y-3">
                    <div className="flex justify-between items-center">
                        <Label className="block">Feedback (Optional)</Label>
                    </div>

                    <Textarea
                        placeholder="Enter feedback for the student..."
                        value={feedback}
                        onChange={(e) => handleFeedbackChange(e.target.value)}
                        disabled={isReadOnly}
                        className="min-h-[100px]"
                    />

                    {!isReadOnly && (
                        <div className="w-full">
                            <FeedbackTemplateSelector
                                onSelectTemplate={handleTemplateSelect}
                                currentFeedbackText={feedback}
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
