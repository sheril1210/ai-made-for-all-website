'use client'

import { useState, useEffect } from 'react'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Download, FileIcon, ExternalLink } from 'lucide-react'
import { FeedbackTemplateSelector } from '../FeedbackTemplateSelector'

interface FileUploadGradingViewProps {
    question: any
    answer: any
    onGradeChange: (points: number | null, feedback: string) => void
    isReadOnly?: boolean
}

export function FileUploadGradingView({ question, answer, onGradeChange, isReadOnly = false }: FileUploadGradingViewProps) {
    const [points, setPoints] = useState<number | string>(answer?.points_awarded ?? '')
    const [feedback, setFeedback] = useState<string>(answer?.feedback ?? '')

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

    // Helper to determine file type for preview (simplified)
    const getFileType = (url: string) => {
        if (!url) return 'unknown'
        const ext = url.split('.').pop()?.toLowerCase()
        if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext || '')) return 'image'
        if (ext === 'pdf') return 'pdf'
        return 'other'
    }

    const fileType = getFileType(answer?.answer_file_url)

    return (
        <div className="space-y-8">
            <div className="prose max-w-none">
                <h3 className="text-lg font-medium mb-4">{question.question_text}</h3>

                <div className="bg-slate-50 p-6 rounded-lg border border-dashed border-slate-300">
                    <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-4 block">Student Submission</Label>

                    {answer?.answer_file_url ? (
                        <div className="flex flex-col gap-4">
                            {fileType === 'image' && (
                                <div className="rounded-lg overflow-hidden border shadow-sm max-w-md">
                                    <img src={answer.answer_file_url} alt="Student submission" className="w-full h-auto" />
                                </div>
                            )}

                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                                    <FileIcon className="w-5 h-5 text-indigo-600" />
                                </div>
                                <div className="flex-1 overflow-hidden">
                                    <p className="text-sm font-medium truncate">
                                        {answer.answer_file_url.split('/').pop()}
                                    </p>
                                </div>
                                <Button variant="outline" size="sm" asChild>
                                    <a href={answer.answer_file_url} target="_blank" rel="noopener noreferrer" download>
                                        <Download className="w-4 h-4 mr-2" />
                                        Download
                                    </a>
                                </Button>
                                <Button variant="ghost" size="icon" asChild>
                                    <a href={answer.answer_file_url} target="_blank" rel="noopener noreferrer">
                                        <ExternalLink className="w-4 h-4" />
                                    </a>
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-8 text-muted-foreground italic">
                            No file uploaded.
                        </div>
                    )}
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
