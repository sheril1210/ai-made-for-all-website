'use client'

import { Question, QuestionType } from '@/types/assessment'
import { Check, CloudUpload, Type } from 'lucide-react'

interface QuestionCardProps {
    question: Question
    questionIndex: number
    totalQuestions: number
    selectedAnswer: any
    onAnswerChange: (answer: any) => void
    isSaving: boolean
    lastSavedAt: Date | null
}

export function QuestionCard({
    question,
    questionIndex,
    totalQuestions,
    selectedAnswer,
    onAnswerChange,
    isSaving,
    lastSavedAt,
}: QuestionCardProps) {
    const metadata = question.question_metadata || {}
    const options = metadata.options || []

    const renderInput = () => {
        switch (question.question_type) {
            case 'mcq':
                return (
                    <div className="space-y-3 mt-4">
                        {options.map((option: string, idx: number) => {
                            // Determine option label A, B, C...
                            const optionLabel = String.fromCharCode(65 + idx)
                            const isSelected = selectedAnswer?.selectedOption === optionLabel || selectedAnswer?.selectedOption === option // Handle logic if stored as label or value. Usually label 'A' is stored but UI might show text. 
                            // Actually the schema comments say: 
                            // "options: [...]", "correctAnswer: A"
                            // So options are just strings in array.
                            // We should map them to A, B, C... values for storage to match correctAnswer format.

                            return (
                                <label
                                    key={idx}
                                    className={`flex items-center p-4 border rounded-xl cursor-pointer transition-all duration-200 group
                    ${isSelected
                                            ? 'border-purple-600 bg-purple-50 ring-1 ring-purple-600'
                                            : 'border-slate-200 hover:border-purple-300 hover:bg-slate-50'
                                        }`}
                                >
                                    <input
                                        type="radio"
                                        name={`question-${question.id}`}
                                        className="sr-only"
                                        checked={isSelected}
                                        onChange={() => onAnswerChange({ selectedOption: optionLabel })}
                                    />
                                    <div className={`
                    w-6 h-6 rounded-full border flex items-center justify-center mr-4 transition-colors
                    ${isSelected
                                            ? 'border-purple-600 bg-purple-600 text-white'
                                            : 'border-slate-300 group-hover:border-purple-400'
                                        }
                  `}>
                                        {isSelected ? <div className="w-2.5 h-2.5 bg-white rounded-full" /> : null}
                                    </div>
                                    <div className="flex-1">
                                        <span className={`font-mono font-medium text-sm mr-2 ${isSelected ? 'text-purple-700' : 'text-slate-500'}`}>
                                            {optionLabel})
                                        </span>
                                        <span className={`${isSelected ? 'text-purple-900 font-medium' : 'text-slate-700'}`}>
                                            {option}
                                        </span>
                                    </div>
                                </label>
                            )
                        })}
                    </div>
                )

            case 'short_answer':
                return (
                    <div className="mt-4">
                        <div className="flex items-center gap-2 text-slate-500 mb-2 text-sm italic">
                            <Type className="w-4 h-4" /> Short Answer
                        </div>
                        <textarea
                            className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none min-h-[100px]"
                            placeholder="Type your answer here..."
                            value={selectedAnswer?.text || ''}
                            onChange={(e) => onAnswerChange({ text: e.target.value })}
                        />
                    </div>
                )

            case 'file_upload':
                return (
                    <div className="mt-4 border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors cursor-pointer">
                        <CloudUpload className="mx-auto w-10 h-10 text-slate-400 mb-2" />
                        <p className="text-slate-600 font-medium">Click to upload file</p>
                        <p className="text-sm text-slate-400">PDF, DOCX, or Images up to 10MB</p>
                        {/* File input implementation would go here */}
                        <div className="mt-4 text-xs text-amber-600">File upload implementation pending</div>
                    </div>
                )

            default:
                return <div className="text-red-500">Unknown question type</div>
        }
    }

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            {/* Header with points */}
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                <span className="font-semibold text-slate-700">
                    Question {questionIndex + 1}
                    <span className="text-slate-400 font-normal ml-1">of {totalQuestions}</span>
                </span>
                <span className="text-xs font-medium px-2.5 py-1 bg-slate-200 text-slate-600 rounded-full">
                    {question.points} Point{question.points !== 1 ? 's' : ''}
                </span>
            </div>

            <div className="p-6 md:p-8">
                <h2 className="text-xl md:text-2xl font-medium text-slate-900 mb-6 leading-relaxed">
                    {question.question_text}
                </h2>

                {renderInput()}
            </div>

            {/* Footer with autosave status */}
            <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-end h-12">
                {isSaving ? (
                    <span className="text-xs text-slate-400 flex items-center gap-1.5 animate-pulse">
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full" /> Saving...
                    </span>
                ) : lastSavedAt ? (
                    <span className="text-xs text-green-600 flex items-center gap-1.5 font-medium transition-all duration-500">
                        <Check className="w-3.5 h-3.5" /> Answer saved
                    </span>
                ) : null}
            </div>
        </div>
    )
}
