
'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { QAQuestion } from '@/types/qa'
import { MessageSquare } from 'lucide-react'

import { QuestionItem } from './QuestionItem'

interface QuestionListProps {
    courseId: string
}

interface QuestionWithProfile extends QAQuestion {
    profiles: {
        full_name: string
        avatar_url: string
    }
}

export function QuestionList({ courseId }: QuestionListProps) {
    const [questions, setQuestions] = useState<QuestionWithProfile[]>([])
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    useEffect(() => {
        const fetchQuestions = async () => {
            try {
                setLoading(true)
                const { data, error } = await supabase
                    .from('qa_questions')
                    .select(`
                        *,
                        profiles:profiles!qa_questions_user_id_fkey (
                            full_name,
                            avatar_url
                        )
                    `)
                    .eq('course_id', courseId)
                    .is('deleted_at', null)
                    .order('created_at', { ascending: false })

                if (error) {
                    console.error('Error fetching questions:', error)
                } else {
                    setQuestions(data as unknown as QuestionWithProfile[])
                }
            } finally {
                setLoading(false)
            }
        }

        fetchQuestions()
    }, [courseId, supabase])

    if (loading) {
        return <div className="space-y-4">
            {[1, 2, 3].map(i => (
                <div key={i} className="h-32 animate-pulse rounded-3xl bg-slate-100" />
            ))}
        </div>
    }

    if (questions.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center rounded-[2rem] border border-slate-100 bg-white/50 p-12 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                    <MessageSquare size={32} />
                </div>
                <h3 className="mb-2 text-lg font-bold text-slate-900">No questions yet</h3>
                <p className="max-w-xs text-sm text-slate-500">Be the first to ask a question in this course!</p>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {questions.map((question) => (
                <QuestionItem
                    key={question.id}
                    question={question}
                />
            ))}
        </div>
    )
}
