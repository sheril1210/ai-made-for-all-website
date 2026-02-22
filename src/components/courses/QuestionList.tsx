'use client'

import { useEffect, useState, useCallback } from 'react'
import { QAQuestion } from '@/types/qa'
import { MessageSquare, Search, Loader2 } from 'lucide-react'
import { QuestionItem } from './QuestionItem'
import { AskQuestionModal } from './AskQuestionModal'
import { getQuestionsAction } from '@/app/actions/qa'
import { Button } from '@/components/ui/button'
import { useDebounce } from '../../hooks/use-debounce'

interface QuestionListProps {
    courseId: string
    courseSlug: string
    search?: string
    filter?: 'all' | 'answered' | 'unanswered'
    sort?: 'recent' | 'upvotes' | 'replies'
    onAskQuestion?: () => void
}

interface QuestionWithProfile extends QAQuestion {
    profiles: {
        full_name: string
        avatar_url: string
    }
}

export function QuestionList({
    courseId,
    courseSlug,
    search = '',
    filter = 'all',
    sort = 'recent',
    onAskQuestion
}: QuestionListProps) {
    const [questions, setQuestions] = useState<QuestionWithProfile[]>([])
    const [loading, setLoading] = useState(true)
    const [loadingMore, setLoadingMore] = useState(false)
    const [page, setPage] = useState(1)
    const [hasMore, setHasMore] = useState(false)
    const [total, setTotal] = useState(0)

    const debouncedSearch = useDebounce(search, 300)

    const fetchQuestions = useCallback(async (pageNum: number, isInitial: boolean = false) => {
        try {
            if (isInitial) setLoading(true)
            else setLoadingMore(true)

            const result = await getQuestionsAction(courseId, {
                page: pageNum,
                limit: 10,
                filter,
                sort,
                search: debouncedSearch
            })

            if (result.questions) {
                const newQuestions = result.questions as unknown as QuestionWithProfile[]
                if (isInitial) {
                    setQuestions(newQuestions)
                } else {
                    setQuestions(prev => [...prev, ...newQuestions])
                }
                setTotal(result.total || 0)
                setHasMore((result.page || 1) < (result.pages || 1))
            }
        } catch (error) {
            console.error('Error fetching questions:', error)
        } finally {
            setLoading(false)
            setLoadingMore(false)
        }
    }, [courseId, filter, sort, debouncedSearch])

    useEffect(() => {
        setPage(1)
        fetchQuestions(1, true)
    }, [fetchQuestions])

    const handleLoadMore = () => {
        const nextPage = page + 1
        setPage(nextPage)
        fetchQuestions(nextPage)
    }

    if (loading) {
        return (
            <div className="space-y-8 pt-8">
                <div className="h-6 w-48 bg-slate-100 animate-pulse rounded-lg" />
                <div className="space-y-6">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-56 animate-pulse rounded-[3rem] bg-slate-50 border-2 border-slate-50" />
                    ))}
                </div>
            </div>
        )
    }

    if (questions.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center rounded-[4rem] border-4 border-dashed border-slate-50 bg-white/50 backdrop-blur-sm p-20 text-center shadow-inner mt-8">
                <div className="mb-8 flex h-32 w-32 items-center justify-center rounded-[3rem] bg-indigo-50 text-indigo-500 shadow-xl shadow-indigo-100/50">
                    {debouncedSearch ? <Search size={54} /> : <MessageSquare size={54} />}
                </div>
                <h3 className="mb-4 text-3xl font-black text-slate-900">
                    {debouncedSearch ? 'No matching questions' : 'No questions yet'}
                </h3>
                <p className="max-w-md text-xl text-slate-500 font-medium leading-relaxed mb-10">
                    {debouncedSearch
                        ? `No questions match your search for "${debouncedSearch}". Try different keywords or adjust your filters.`
                        : 'Be the first to ask a question in this course! Discussion helps everyone learn better.'}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-4">
                    {debouncedSearch && (
                        <Button
                            variant="outline"
                            className="h-14 px-8 rounded-2xl font-black border-2 border-slate-200 hover:bg-slate-50"
                            onClick={() => window.location.reload()}
                        >
                            Clear Search
                        </Button>
                    )}
                    <AskQuestionModal courseId={courseId} onSuccess={() => fetchQuestions(1, true)} trigger={
                        <Button
                            className="h-14 px-10 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black shadow-lg shadow-indigo-200 transition-all gap-2"
                        >
                            <MessageSquare size={20} />
                            Ask a Question
                        </Button>
                    } />
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-8 mt-4">
            <div className="flex items-center justify-between px-2">
                <span className="text-base font-black text-slate-400 tracking-tight">
                    {debouncedSearch ? (
                        <>Showing <span className="text-slate-900">{questions.length}</span> questions matching <span className="text-indigo-600">"{debouncedSearch}"</span></>
                    ) : (
                        <>Showing <span className="text-slate-900">{questions.length}</span> questions</>
                    )}
                </span>
            </div>

            <div className="grid gap-8">
                {questions.map((question) => (
                    <QuestionItem
                        key={question.id}
                        question={question}
                        courseSlug={courseSlug}
                    />
                ))}
            </div>

            {hasMore && (
                <div className="flex justify-center pt-10">
                    <Button
                        variant="outline"
                        size="lg"
                        onClick={handleLoadMore}
                        disabled={loadingMore}
                        className="min-w-[240px] h-16 rounded-[2rem] border-4 border-indigo-50 font-black text-indigo-600 hover:bg-indigo-50 hover:border-indigo-100 transition-all gap-3 text-lg shadow-sm"
                    >
                        {loadingMore ? (
                            <Loader2 className="animate-spin" size={24} />
                        ) : (
                            'Load More Questions'
                        )}
                    </Button>
                </div>
            )}
        </div>
    )
}
