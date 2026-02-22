
'use client'

import { useState } from 'react'
import { QuestionList } from './QuestionList'
import { AskQuestionModal } from './AskQuestionModal'
import { Input } from '@/components/ui/input'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface QASectionProps {
    courseId: string
    courseSlug: string
}

export function QASection({ courseId, courseSlug }: QASectionProps) {
    const [refreshKey, setRefreshKey] = useState(0)
    const [search, setSearch] = useState('')
    const [filter, setFilter] = useState<'all' | 'answered' | 'unanswered'>('all')
    const [sort, setSort] = useState<'recent' | 'upvotes' | 'replies'>('recent')

    const handleQuestionSubmitted = () => {
        setRefreshKey(prev => prev + 1)
    }

    const clearSearch = () => {
        setSearch('')
    }

    return (
        <div className="space-y-10">
            {/* Header section with Title and Ask Button */}
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <div className="space-y-1">
                    <h2 className="text-4xl font-black text-slate-900 tracking-tight">Course Q&A</h2>
                    <p className="text-lg text-slate-500 font-medium">Search existing questions or ask your own to learn together.</p>
                </div>
                <div className="flex shrink-0">
                    <AskQuestionModal courseId={courseId} onSuccess={handleQuestionSubmitted} />
                </div>
            </div>

            <div className="space-y-6">
                {/* Prominent Search Bar */}
                <div className="relative group max-w-4xl">
                    <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                        <Search size={22} />
                    </div>
                    <Input
                        type="search"
                        placeholder="Search questions..."
                        aria-label="Search questions"
                        className="pl-14 pr-14 h-16 rounded-[2rem] border-2 border-slate-100 bg-white shadow-sm focus:shadow-xl focus:border-indigo-100 focus:ring-8 focus:ring-indigo-50/50 transition-all text-lg font-medium placeholder:text-slate-400"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    {search && (
                        <button
                            onClick={clearSearch}
                            className="absolute inset-y-0 right-5 flex items-center text-slate-400 hover:text-indigo-500 transition-colors"
                            aria-label="Clear search"
                        >
                            <X size={22} />
                        </button>
                    )}
                </div>

                {/* Filters and Sort */}
                <div className="flex flex-wrap items-center justify-between gap-6 pt-2">
                    <div className="flex flex-wrap items-center gap-6">
                        <div className="flex items-center gap-3">
                            <span className="text-sm font-black text-slate-400 uppercase tracking-widest">Filter:</span>
                            <Select value={filter} onValueChange={(v: any) => setFilter(v)}>
                                <SelectTrigger className="w-[180px] h-12 rounded-2xl border-2 border-slate-50 bg-white font-bold text-slate-700 shadow-sm hover:border-slate-200 transition-all focus:ring-4 focus:ring-indigo-50">
                                    <SelectValue placeholder="All Questions" />
                                </SelectTrigger>
                                <SelectContent className="rounded-2xl border-slate-100 shadow-2xl p-1">
                                    <SelectItem value="all" className="rounded-xl py-3 font-bold text-slate-600 focus:bg-indigo-50 focus:text-indigo-600 cursor-pointer">All Questions</SelectItem>
                                    <SelectItem value="unanswered" className="rounded-xl py-3 font-bold text-slate-600 focus:bg-indigo-50 focus:text-indigo-600 cursor-pointer">Unanswered</SelectItem>
                                    <SelectItem value="answered" className="rounded-xl py-3 font-bold text-slate-600 focus:bg-indigo-50 focus:text-indigo-600 cursor-pointer">Answered</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex items-center gap-3">
                            <span className="text-sm font-black text-slate-400 uppercase tracking-widest">Sort:</span>
                            <Select value={sort} onValueChange={(v: any) => setSort(v)}>
                                <SelectTrigger className="w-[180px] h-12 rounded-2xl border-2 border-slate-50 bg-white font-bold text-slate-700 shadow-sm hover:border-slate-200 transition-all focus:ring-4 focus:ring-indigo-50">
                                    <SelectValue placeholder="Most Recent" />
                                </SelectTrigger>
                                <SelectContent className="rounded-2xl border-slate-100 shadow-2xl p-1">
                                    <SelectItem value="recent" className="rounded-xl py-3 font-bold text-slate-600 focus:bg-indigo-50 focus:text-indigo-600 cursor-pointer">Most Recent</SelectItem>
                                    <SelectItem value="upvotes" className="rounded-xl py-3 font-bold text-slate-600 focus:bg-indigo-50 focus:text-indigo-600 cursor-pointer">Most Upvoted</SelectItem>
                                    <SelectItem value="replies" className="rounded-xl py-3 font-bold text-slate-600 focus:bg-indigo-50 focus:text-indigo-600 cursor-pointer">Most Replies</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {(search !== '' || filter !== 'all' || sort !== 'recent') && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                setSearch('')
                                setFilter('all')
                                setSort('recent')
                            }}
                            className="h-10 px-6 text-indigo-600 font-bold hover:bg-indigo-50 rounded-xl transition-all"
                        >
                            Clear All Filters
                        </Button>
                    )}
                </div>
            </div>

            <QuestionList
                key={refreshKey}
                courseId={courseId}
                courseSlug={courseSlug}
                search={search}
                filter={filter}
                sort={sort}
            />
        </div>
    )
}
