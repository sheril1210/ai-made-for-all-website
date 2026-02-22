
'use client'

import { useState } from 'react'
import { QAQuestion, QAReply } from '@/types/qa'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
    MessageSquare,
    ThumbsUp,
    Send,
    CheckCircle2,
    Clock,
    ChevronLeft,
    GraduationCap
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { toast } from 'sonner'
import Link from 'next/link'
import {
    upvoteQuestionAction,
    upvoteReplyAction,
    markReplyAsHelpfulAction,
    postReplyAction
} from '@/app/actions/qa'

interface QuestionDetailProps {
    courseId: string
    courseSlug: string
    question: any // Question with profile and module
    replies: any[] // Replies with profile and roles
    currentUserId?: string
    isTeacher?: boolean
}

export function QuestionDetail({
    courseId,
    courseSlug,
    question,
    replies: initialReplies,
    currentUserId,
    isTeacher
}: QuestionDetailProps) {
    const [replies, setReplies] = useState(initialReplies)
    const [replyBody, setReplyBody] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [questionUpvotes, setQuestionUpvotes] = useState(question.upvotes)
    const [hasUpvotedQuestion, setHasUpvotedQuestion] = useState(false)
    const [isAnswered, setIsAnswered] = useState(question.is_answered)

    const handleUpvoteQuestion = async () => {
        if (hasUpvotedQuestion) {
            toast.error('You already upvoted this question')
            return
        }

        const result = await upvoteQuestionAction(question.id)
        if (result.success) {
            setQuestionUpvotes((prev: number) => prev + 1)
            setHasUpvotedQuestion(true)
            toast.success('Question upvoted')
        } else {
            toast.error(result.error || 'Failed to upvote')
        }
    }

    const handleUpvoteReply = async (replyId: string) => {
        const result = await upvoteReplyAction(replyId, question.id)
        if (result.success) {
            setReplies((prev: any[]) => prev.map(r =>
                r.id === replyId ? { ...r, upvotes: (r.upvotes || 0) + 1, hasUpvoted: true } : r
            ))
            toast.success('Reply upvoted')
        } else {
            toast.error(result.error || 'Failed to upvote')
        }
    }

    const handleMarkHelpful = async (replyId: string) => {
        const result = await markReplyAsHelpfulAction(replyId, question.id)
        if (result.success) {
            setReplies((prev: any[]) => prev.map(r =>
                r.id === replyId ? { ...r, is_helpful: true } : r
            ))
            setIsAnswered(true)
            toast.success('Reply marked as helpful')
        } else {
            toast.error(result.error || 'Failed to mark as helpful')
        }
    }

    const handleSubmitReply = async () => {
        if (!replyBody.trim()) return
        if (replyBody.length > 2000) {
            toast.error('Reply is too long (max 2000 characters)')
            return
        }

        setSubmitting(true)
        const result = await postReplyAction(question.id, replyBody.trim())

        if (result.success) {
            toast.success(result.message || 'Reply submitted for moderation')
            setReplyBody('')
        } else {
            toast.error(result.error || 'Failed to submit reply')
        }
        setSubmitting(false)
    }

    const isQuestionAuthor = currentUserId === question.user?.id
    const canMarkHelpful = isTeacher || isQuestionAuthor

    return (
        <div className="space-y-12 max-w-5xl mx-auto py-8">
            {/* Back Navigation */}
            <Link
                href={`/courses/${courseSlug}?tab=qa`}
                className="inline-flex items-center gap-3 text-sm font-black uppercase tracking-widest text-slate-500 hover:text-indigo-600 transition-all group"
                aria-label="Back to Q&A list"
            >
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white shadow-sm border border-slate-100 group-hover:border-indigo-200 group-hover:bg-indigo-50 transition-all">
                    <ChevronLeft size={18} />
                </div>
                Back to Q&A
            </Link>

            {/* Question Section */}
            <div className="overflow-hidden rounded-3xl sm:rounded-[3rem] border-2 border-slate-50 bg-white p-6 sm:p-10 shadow-sm transition-all hover:shadow-2xl">
                <div className="space-y-8">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                            {isAnswered ? (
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

                            {question.module?.title && (
                                <Badge variant="outline" className="text-indigo-600 border-indigo-100 bg-indigo-50/30 py-1.5 px-3 sm:px-4 rounded-2xl font-black uppercase tracking-widest text-[10px] sm:text-[11px] truncate max-w-[200px]">
                                    {question.module.title}
                                </Badge>
                            )}
                        </div>

                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleUpvoteQuestion}
                            disabled={hasUpvotedQuestion}
                            className={`h-12 px-6 rounded-2xl font-black gap-3 transition-all shadow-sm ${hasUpvotedQuestion ? 'bg-indigo-600 text-white' : 'bg-indigo-50/50 text-indigo-600 hover:bg-indigo-600 hover:text-white'}`}
                            aria-label="Upvote this question"
                        >
                            <ThumbsUp size={18} fill={hasUpvotedQuestion ? "currentColor" : "none"} />
                            <span className="text-lg">{questionUpvotes}</span>
                        </Button>
                    </div>

                    <div className="space-y-4">
                        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 leading-tight break-words">
                            {question.title}
                        </h1>

                        <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-slate-400 tracking-tight">
                            <div className="flex items-center gap-2">
                                <Avatar className="h-10 w-10 ring-2 ring-white shadow-sm">
                                    <AvatarImage src={question.user?.avatar_url} />
                                    <AvatarFallback className="bg-indigo-50 text-indigo-600 font-black">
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
                        </div>
                    </div>

                    <div className="prose prose-slate max-w-none">
                        <p className="text-lg sm:text-xl leading-relaxed text-slate-600 font-medium whitespace-pre-wrap break-words">
                            {question.body}
                        </p>
                    </div>
                </div>
            </div>

            {/* Replies Section */}
            <div className="space-y-8">
                <div className="flex items-center gap-3 px-2">
                    <MessageSquare className="text-indigo-600" size={24} />
                    <h2 className="text-2xl font-black text-slate-900">
                        {replies.length} REPLIES
                    </h2>
                </div>

                <div className="grid gap-8">
                    {replies.length > 0 ? (
                        replies.map((reply) => {
                            const isReplyTeacher = reply.role?.some((pr: any) =>
                                ['teacher', 'admin'].includes(pr.role?.name)
                            )

                            return (
                                <div
                                    key={reply.id}
                                    className={`relative overflow-hidden rounded-3xl sm:rounded-[2.5rem] border-2 p-6 sm:p-8 shadow-sm transition-all hover:shadow-xl ${reply.is_helpful ? 'border-emerald-100 bg-emerald-50/30' : 'border-slate-50 bg-white'}`}
                                >
                                    {reply.is_helpful && (
                                        <div className="absolute top-0 right-0 z-20">
                                            <Badge className="bg-emerald-500 text-white border-none rounded-bl-2xl sm:rounded-bl-3xl px-4 sm:px-6 py-1.5 sm:py-2 font-black uppercase tracking-widest text-[9px] sm:text-[10px]" aria-label="Marked as helpful answer">
                                                ✓ Helpful Answer
                                            </Badge>
                                        </div>
                                    )}

                                    <div className="flex flex-col sm:flex-row sm:items-start gap-6">
                                        <Avatar className="h-12 w-12 border-2 border-white shadow-md">
                                            <AvatarImage src={reply.user?.avatar_url} />
                                            <AvatarFallback className="bg-slate-100 text-slate-400 font-black">
                                                {reply.user?.username?.charAt(0) || 'U'}
                                            </AvatarFallback>
                                        </Avatar>

                                        <div className="flex-1 space-y-4">
                                            <div className="flex flex-wrap items-center justify-between gap-4">
                                                <div className="flex items-center gap-3">
                                                    <span className="font-black text-slate-900">{reply.user?.username}</span>
                                                    {isReplyTeacher && (
                                                        <Badge variant="secondary" className="bg-indigo-600 text-white border-none flex gap-1.5 py-1 px-3 rounded-full font-black text-[10px]" aria-label="Teacher response">
                                                            <GraduationCap size={12} />
                                                            TEACHER
                                                        </Badge>
                                                    )}
                                                    <span className="text-xs font-bold text-slate-400">
                                                        {formatDistanceToNow(new Date(reply.created_at))} ago
                                                    </span>
                                                </div>

                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleUpvoteReply(reply.id)}
                                                    className={`h-10 px-4 rounded-xl font-black gap-2 transition-all ${reply.hasUpvoted ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-indigo-600 hover:bg-indigo-50'}`}
                                                    aria-label="Upvote this reply"
                                                >
                                                    <ThumbsUp size={16} fill={reply.hasUpvoted ? "currentColor" : "none"} />
                                                    <span>{reply.upvotes || 0}</span>
                                                </Button>
                                            </div>

                                            <p className="text-base sm:text-lg text-slate-600 font-medium leading-relaxed whitespace-pre-wrap break-words">
                                                {reply.body}
                                            </p>

                                            <div className="flex items-center gap-4 pt-2">
                                                {canMarkHelpful && !reply.is_helpful && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleMarkHelpful(reply.id)}
                                                        className="rounded-xl border-emerald-100 text-emerald-600 font-black hover:bg-emerald-50 hover:text-emerald-700 transition-all border-2"
                                                    >
                                                        Mark as Helpful
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )
                        })
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 px-6 rounded-[3rem] border-4 border-dashed border-slate-50 bg-white/50 backdrop-blur-sm text-center">
                            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-indigo-50 text-indigo-500 shadow-lg shadow-indigo-100/50">
                                <MessageSquare size={32} />
                            </div>
                            <h3 className="mb-2 text-2xl font-black text-slate-900">No replies yet</h3>
                            <p className="text-slate-500 font-medium">Be the first to help answer this question!</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Post Reply Section */}
            <div className="space-y-6 pt-12 border-t-4 border-slate-50">
                <div className="px-2">
                    <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">POST YOUR REPLY</h2>
                </div>

                <div className="rounded-[2.5rem] border-2 border-slate-50 bg-white p-8 shadow-sm">
                    <div className="space-y-4">
                        <div className="relative group">
                            <Textarea
                                placeholder="Write your reply..."
                                className="min-h-[160px] rounded-3xl resize-none border-2 border-slate-100 bg-slate-50/50 focus:bg-white focus:border-indigo-200 focus:ring-8 focus:ring-indigo-50 transition-all font-medium p-6 text-lg"
                                value={replyBody}
                                onChange={(e) => setReplyBody(e.target.value)}
                                maxLength={2000}
                            />
                        </div>
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                            <span className={`text-sm font-black uppercase tracking-widest ${replyBody.length > 1900 ? 'text-rose-500' : 'text-slate-400'}`}>
                                {replyBody.length} / 2000 characters
                            </span>
                            <Button
                                onClick={handleSubmitReply}
                                disabled={submitting || !replyBody.trim()}
                                className="h-14 px-10 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black shadow-lg shadow-indigo-200 hover:shadow-indigo-300 transition-all gap-3 text-lg min-w-[180px]"
                            >
                                {submitting ? (
                                    <div className="h-6 w-6 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                ) : (
                                    <>
                                        <Send size={20} />
                                        Post Reply
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
