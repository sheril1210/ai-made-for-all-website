
'use client'

import { useState } from 'react'
import { QuestionList } from './QuestionList'
import { AskQuestionModal } from './AskQuestionModal'

interface QASectionProps {
    courseId: string
}

export function QASection({ courseId }: QASectionProps) {
    // Simple refresh mechanism: change key to re-mount list and trigger fetch
    const [refreshKey, setRefreshKey] = useState(0)

    const handleQuestionSubmitted = () => {
        setRefreshKey(prev => prev + 1)
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Q&A & Discussion</h2>
                    <p className="text-slate-500">Ask questions and learn from your peers.</p>
                </div>
                <AskQuestionModal courseId={courseId} onSuccess={handleQuestionSubmitted} />
            </div>

            <QuestionList key={refreshKey} courseId={courseId} />
        </div>
    )
}
