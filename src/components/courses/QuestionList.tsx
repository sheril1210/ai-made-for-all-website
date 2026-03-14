import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { MessageSquare, Search, Loader2 } from 'lucide-react'
import { QuestionItem } from './QuestionItem'
import { AskQuestionModal } from './AskQuestionModal'
import { getQuestionsAction } from '@/app/actions/qa'
import { Button } from '@/components/ui/button'
import { useDebounce } from '../../hooks/use-debounce'
import { QAQuestion } from '@/types/qa'

interface QuestionListProps {
    courseId: string
    courseSlug: string
    search?: string
    filter?: 'all' | 'answered' | 'unanswered'
    sort?: 'recent' | 'upvotes' | 'replies'
    onAskQuestion?: () => void
}

interface QuestionWithProfile extends QAQuestion {
    user?: {
        id: string
        username: string
        avatar_url?: string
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
    const [questionsState, setQuestionsState] = useState<QuestionWithProfile[]>([])
    const [page, setPage] = useState(1)
    const [totalCount, setTotalCount] = useState(0)
    const [hasMoreData, setHasMoreData] = useState(false)

    const debouncedSearch = useDebounce(search, 300)

    const {
        data,
        isLoading,
        isFetching,
        refetch
    } = useQuery({
        queryKey: ['questions', courseId, filter, sort, debouncedSearch, page],
        queryFn: async () => {
            const result = await getQuestionsAction(courseId, {
                page,
                limit: 10,
                filter,
                sort,
                search: debouncedSearch
            })
            return result
        },
        staleTime: 60 * 1000,
    })
    useEffect(() => {
        if (data && !('error' in data)) {
            const newQuestions = (data.questions || []) as unknown as QuestionWithProfile[]
            if (page === 1) {
                setQuestionsState(newQuestions)
            } else {
                setQuestionsState(prev => [...prev, ...newQuestions])
            }
            setTotalCount(data.total || 0)
            setHasMoreData((data.page || 1) < (data.pages || 1))
        }
    }, [data, page])

    const currentQuestions = questionsState

    const handleLoadMore = () => {
        setPage(prev => prev + 1)
    }

    if (isLoading && page === 1) {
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

    if (currentQuestions.length === 0) {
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
                    <AskQuestionModal courseId={courseId} onSuccess={() => refetch()} />
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-8 mt-4">
            <div className="flex items-center justify-between px-2">
                <span className="text-base font-black text-slate-400 tracking-tight">
                    {debouncedSearch ? (
                        <>Showing <span className="text-slate-900">{currentQuestions.length}</span> questions matching <span className="text-indigo-600">"{debouncedSearch}"</span></>
                    ) : (
                        <>Showing <span className="text-slate-900">{currentQuestions.length}</span> questions</>
                    )}
                </span>
            </div>

            <div className="grid gap-8">
                {currentQuestions.map((question) => (
                    <QuestionItem
                        key={question.id}
                        question={question}
                        courseSlug={courseSlug}
                    />
                ))}
            </div>

            {hasMoreData && (
                <div className="flex justify-center pt-10">
                    <Button
                        variant="outline"
                        size="lg"
                        onClick={handleLoadMore}
                        disabled={isFetching}
                        className="min-w-[240px] h-16 rounded-[2rem] border-4 border-indigo-50 font-black text-indigo-600 hover:bg-indigo-50 hover:border-indigo-100 transition-all gap-3 text-lg shadow-sm"
                    >
                        {isFetching ? (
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
