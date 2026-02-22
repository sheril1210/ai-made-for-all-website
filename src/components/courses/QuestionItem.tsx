
'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { QAQuestion, QAReply } from '@/types/qa'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { MessageSquare, ThumbsUp, Send, CheckCircle2, Clock } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { toast } from 'sonner'
import Link from 'next/link'

interface QuestionWithProfile extends QAQuestion {
    user?: {
        id: string
        username: string
        avatar_url?: string
    }
    module?: {
        id: string
        title: string
    }
}

interface QuestionItemProps {
    question: QuestionWithProfile
    courseSlug: string
}

interface ReplyWithProfile extends QAReply {
    user?: {
        id: string
        username: string
        avatar_url?: string
    }
}

export function QuestionItem({ question, courseSlug }: QuestionItemProps) {
    const [isExpanded, setIsExpanded] = useState(false)
    const [replies, setReplies] = useState<ReplyWithProfile[]>([])
    const [loadingReplies, setLoadingReplies] = useState(false)
    const [replyBody, setReplyBody] = useState('')
    const [submitting, setSubmitting] = useState(false)

    const supabase = createClient()

    const fetchReplies = async () => {
        if (loadingReplies) return
        setLoadingReplies(true)
        try {
            const { data, error } = await supabase
                .from('qa_replies')
                .select(`
                    *,
                    user:profiles(
                        id,
                        username:full_name,
                        avatar_url
                    )
                `)
                .eq('question_id', question.id)
                .is('deleted_at', null)
                .order('created_at', { ascending: true })

            if (error) {
                console.error('Error fetching replies:', error)
                toast.error('Failed to load replies')
            } else {
                const displayReplies = (data as any[]).filter(r => r.status === 'approved')
                setReplies(displayReplies as unknown as ReplyWithProfile[])
            }
        } finally {
            setLoadingReplies(false)
        }
    }

    const toggleExpand = () => {
        const newExpanded = !isExpanded
        setIsExpanded(newExpanded)
        if (newExpanded && replies.length === 0) {
            fetchReplies()
        }
    }

    const handleSubmitReply = async () => {
        if (!replyBody.trim()) return

        setSubmitting(true)
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) {
                toast.error('You must be signed in to reply')
                return
            }

            const { error } = await supabase
                .from('qa_replies')
                .insert({
                    question_id: question.id,
                    user_id: user.id,
                    body: replyBody.trim(),
                    status: 'pending_moderation'
                })

            if (error) throw error

            toast.success('Reply submitted for moderation')
            setReplyBody('')
        } catch (error) {
            console.error('Error submitting reply:', error)
            toast.error('Failed to submit reply')
        } finally {
            setSubmitting(false)
        }
    }

    const truncatedBody = question.body.length > 100
        ? question.body.substring(0, 100) + '...'
        : question.body

    return (
        <div className="group relative overflow-hidden rounded-3xl sm:rounded-[3rem] border-2 border-slate-50 bg-white p-6 sm:p-10 shadow-sm transition-all hover:border-indigo-100 hover:shadow-2xl hover:-translate-y-1">
            <div className="flex flex-col sm:flex-row items-start gap-6 sm:gap-8">
                <div className="flex-1 space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                            {question.is_answered ? (
                                <Badge className="bg-emerald-50 text-emerald-600 border-emerald-100 flex gap-2 py-1.5 px-3 sm:px-4 rounded-2xl font-black uppercase tracking-widest text-[10px] sm:text-[11px] ring-4 ring-emerald-50/50 whitespace-nowrap">
                                    <CheckCircle2 size={14} />
                                    Answered
                                </Badge>
                            ) : (
                                <Badge variant="secondary" className="bg-yellow-50 text-yellow-600 border-yellow-100 flex gap-2 py-1.5 px-3 sm:px-4 rounded-2xl font-black uppercase tracking-widest text-[10px] sm:text-[11px] ring-4 ring-yellow-50/50 whitespace-nowrap">
                                    <Clock size={14} />
                                    Unanswered
                                </Badge>
                            )}

                            {question.status === 'pending_moderation' && (
                                <Badge variant="outline" className="text-slate-400 border-slate-200 py-1.5 px-4 rounded-2xl font-black uppercase tracking-widest text-[11px]">
                                    Pending Review
                                </Badge>
                            )}
                        </div>

                        <div className="flex items-center gap-4">
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-12 px-6 rounded-2xl bg-indigo-50/50 text-indigo-600 font-black hover:bg-indigo-600 hover:text-white transition-all gap-3 shadow-sm"
                            >
                                <ThumbsUp size={18} />
                                <span className="text-lg">{question.upvotes}</span>
                            </Button>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <Link href={`/courses/${courseSlug}/qa/${question.id}`}>
                            <h4
                                className="text-xl sm:text-2xl font-black text-slate-900 leading-tight cursor-pointer hover:text-indigo-600 transition-colors decoration-indigo-200 underline-offset-8 hover:underline break-words"
                            >
                                {question.title}
                            </h4>
                        </Link>

                        <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-slate-400 tracking-tight">
                            <div className="flex items-center gap-2">
                                <Avatar className="h-8 w-8 ring-2 ring-white shadow-sm">
                                    <AvatarImage src={question.user?.avatar_url} />
                                    <AvatarFallback className="bg-indigo-50 text-indigo-600 font-black text-[10px]">
                                        {question.user?.username?.charAt(0) || 'U'}
                                    </AvatarFallback>
                                </Avatar>
                                <span className="text-slate-600">Posted by <span className="font-black text-slate-900">{question.user?.username || 'Anonymous'}</span></span>
                            </div>
                            <span>•</span>
                            <span className="flex items-center gap-1.5">
                                <Clock size={14} />
                                {formatDistanceToNow(new Date(question.created_at))} ago
                            </span>
                            <span>•</span>
                            <span className="text-indigo-600 font-black bg-indigo-50 px-3 py-1 rounded-full">{question.reply_count} replies</span>
                        </div>
                    </div>

                    <p className="text-base sm:text-lg leading-relaxed text-slate-600 font-medium break-words">
                        {isExpanded ? question.body : truncatedBody}
                    </p>

                    <div className="pt-4 flex flex-wrap gap-4">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={toggleExpand}
                            className={`h-12 px-8 rounded-2xl font-black gap-3 transition-all ${isExpanded ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-100' : 'bg-slate-50 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600'}`}
                        >
                            <MessageSquare size={18} />
                            <span>{isExpanded ? 'Hide Quick View' : 'Quick View'}</span>
                        </Button>

                        <Link href={`/courses/${courseSlug}/qa/${question.id}`}>
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-12 px-8 rounded-2xl font-black gap-3 border-2 border-indigo-50 text-indigo-600 hover:bg-indigo-50 transition-all"
                            >
                                <MessageSquare size={18} />
                                <span>Join Discussion</span>
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>

            {/* Replies Section */}
            {isExpanded && (
                <div className="mt-8 border-t-2 border-slate-50 pt-8 space-y-8 animate-in fade-in slide-in-from-top-4 duration-300">
                    {/* Reply List */}
                    <div className="space-y-6">
                        {loadingReplies ? (
                            <div className="space-y-4">
                                {[1, 2].map(i => (
                                    <div key={i} className="flex gap-4">
                                        <div className="h-10 w-10 rounded-2xl bg-slate-100 animate-pulse" />
                                        <div className="flex-1 space-y-2">
                                            <div className="h-4 w-32 rounded-lg bg-slate-100 animate-pulse" />
                                            <div className="h-4 w-full rounded-lg bg-slate-100 animate-pulse" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : replies.length > 0 ? (
                            replies.map(reply => (
                                <div key={reply.id} className="flex items-start gap-4">
                                    <Avatar className="h-10 w-10 border border-slate-100">
                                        <AvatarImage src={reply.user?.avatar_url} />
                                        <AvatarFallback className="font-bold text-slate-400">
                                            {reply.user?.username?.charAt(0) || 'U'}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 space-y-1">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-black text-slate-900">{reply.user?.username}</span>
                                            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                                                {formatDistanceToNow(new Date(reply.created_at))} ago
                                            </span>
                                        </div>
                                        <p className="text-sm text-slate-600 font-medium leading-relaxed break-words">{reply.body}</p>
                                        <div className="pt-2">
                                            <button className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-indigo-600 transition-colors">
                                                <ThumbsUp size={10} />
                                                <span>{reply.upvotes} Helpful</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="flex flex-col items-center justify-center py-10 px-6 rounded-3xl border-2 border-dashed border-slate-100 bg-slate-50/50">
                                <MessageSquare className="text-slate-200 mb-2" size={32} />
                                <p className="text-sm text-slate-400 font-black uppercase tracking-widest">No approved replies yet</p>
                            </div>
                        )}
                    </div>

                    {/* Reply Form */}
                    <div className="flex gap-4 pt-4 border-t border-slate-50">
                        <Avatar className="h-10 w-10 border border-slate-100 shadow-sm">
                            <AvatarFallback className="bg-slate-100 text-slate-400 font-black">Me</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-3">
                            <div className="relative group">
                                <Textarea
                                    placeholder="Write a helpful reply..."
                                    className="min-h-[120px] rounded-2xl resize-none border-2 border-slate-100 bg-slate-50/50 focus:bg-white focus:border-indigo-200 focus:ring-4 focus:ring-indigo-50 transition-all font-medium p-4"
                                    value={replyBody}
                                    onChange={(e) => setReplyBody(e.target.value)}
                                />
                            </div>
                            <div className="flex justify-end">
                                <Button
                                    onClick={handleSubmitReply}
                                    disabled={submitting || !replyBody.trim()}
                                    className="h-12 px-8 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black shadow-lg shadow-indigo-200 hover:shadow-indigo-300 transition-all gap-2"
                                >
                                    {submitting ? (
                                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                    ) : (
                                        <>
                                            <Send size={18} />
                                            Submit Reply
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
