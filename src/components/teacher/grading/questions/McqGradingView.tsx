'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckCircle2, XCircle } from 'lucide-react'

interface McqGradingViewProps {
    question: any
    answer: any
    isReadOnly?: boolean
}

export function McqGradingView({ question, answer, isReadOnly = false }: McqGradingViewProps) {
    const selectedOption = answer?.answer_metadata?.selectedOption
    const options = question.question_metadata?.options || []
    const correctAnswer = question.question_metadata?.correctAnswer

    // Calculate correctness based on content to ensure UI consistency
    // Case-insensitive comparison and string conversion to handle potential data mismatches
    const isActuallyCorrect = String(selectedOption || '').toUpperCase() === String(correctAnswer || '').toUpperCase()

    return (
        <div className="space-y-6">
            <div className="prose max-w-none">
                <h3 className="text-lg font-medium">{question.question_text}</h3>
            </div>

            <div className="space-y-3">
                {options.map((option: any, index: number) => {
                    const optionLabel = String.fromCharCode(65 + index) // A, B, C...
                    // Case-insensitive comparison for visual selection
                    const isSelected = String(selectedOption || '').toUpperCase() === optionLabel
                    const isCorrect = String(correctAnswer || '').toUpperCase() === optionLabel

                    let borderClass = 'border-slate-200'
                    let bgClass = 'bg-white'

                    if (isSelected) {
                        bgClass = isCorrect ? 'bg-green-50' : 'bg-red-50'
                        borderClass = isCorrect ? 'border-green-500' : 'border-red-500'
                    } else if (isCorrect) {
                        bgClass = 'bg-green-50'
                        borderClass = 'border-green-500' // Highlight correct answer even if not selected
                    }

                    return (
                        <div
                            key={index}
                            className={`p-4 rounded-lg border-2 flex items-center gap-3 ${borderClass} ${bgClass}`}
                        >
                            <div className={`
                w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
                ${isSelected || isCorrect ? 'bg-white shadow-sm' : 'bg-slate-100'}
              `}>
                                {optionLabel}
                            </div>
                            <span className="flex-1">
                                {typeof option === 'string' ? option : (option.text || option.value || option.label || JSON.stringify(option))}
                            </span>
                            {isSelected && isCorrect && <CheckCircle2 className="w-5 h-5 text-green-600" />}
                            {isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-600" />}
                            {!isSelected && isCorrect && <span className="text-xs font-medium text-green-700 uppercase">Correct Answer</span>}
                        </div>
                    )
                })}
            </div>

            <div className="flex items-center gap-4 pt-4 border-t">
                <div className="flex items-center gap-2">
                    <span className="font-medium">Status:</span>
                    {isActuallyCorrect ? (
                        <Badge className="bg-green-100 text-green-800 hover:bg-green-200 border-none">Correct</Badge>
                    ) : (
                        <Badge className="bg-red-100 text-red-800 hover:bg-red-200 border-none">Incorrect</Badge>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <span className="font-medium">Points:</span>
                    <span>{isActuallyCorrect ? (question.points || 0) : 0} / {question.points || 0}</span>
                </div>
            </div>
        </div>
    )
}
