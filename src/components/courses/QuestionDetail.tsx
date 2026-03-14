
'use client'

import { useState, useEffect } from 'react'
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
    GraduationCap,
    Bell,
    BellOff,
    Loader2
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { getRepliesAction } from '@/app/actions/qa'
import { formatDistanceToNow } from 'date-fns'
import { toast } from 'sonner'
import Link from 'next/link'
import { FlagModal } from './FlagModal'
import {
    AlertTriangle,
    Flag,
} from 'lucide-react'
import {
    upvoteQuestionAction,
    upvoteReplyAction,
    markReplyAsHelpfulAction,
    postReplyAction,
    followQuestionAction,
    unfollowQuestionAction
} from '@/app/actions/qa'
import { sanitizeHTML } from '@/lib/sanitization'

interface QuestionDetailProps {
    courseId: string
    courseSlug: string
    question: any // Question with profile and module
    replies: any[] // Replies with profile and roles
    myPendingReplies?: any[]
    currentUserId?: string
    isTeacher?: boolean
    initialReportedIds?: string[]
    initialIsFollowing?: boolean
}

export function QuestionDetail({
    courseId,
    courseSlug,
    question,
    replies: initialReplies,
    myPendingReplies: initialMyPendingReplies,
    currentUserId,
    isTeacher,
    initialReportedIds,
    initialIsFollowing = false
}: QuestionDetailProps) {
    const [replyBody, setReplyBody] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [replies, setReplies] = useState<any[]>([])
    const [myReplies, setMyReplies] = useState<any[]>([])

    const { data: repliesData, isLoading: repliesLoading } = useQuery({
        queryKey: ['replies', question.id],
        queryFn: () => getRepliesAction(question.id),
        staleTime: 60 * 1000,
    })

    useEffect(() => {
        if (repliesData && !('error' in repliesData)) {
            setReplies(repliesData.replies || [])
            setMyReplies(repliesData.myPendingReplies || [])
            if (repliesData.reportedIds) {
                setReportedIds(prev => new Set([...prev, ...repliesData.reportedIds]))
            }
        }
    }, [repliesData])
    const [questionUpvotes, setQuestionUpvotes] = useState(question.upvotes)
    const [hasUpvotedQuestion, setHasUpvotedQuestion] = useState(question.hasUpvoted || false)
    const [isAnswered, setIsAnswered] = useState(question.is_answered)
    const [isFollowing, setIsFollowing] = useState(initialIsFollowing)
    const [followingLoading, setFollowingLoading] = useState(false)

    // Flagging state
    const [isFlagModalOpen, setIsFlagModalOpen] = useState(false)
    const [flagTarget, setFlagTarget] = useState<{ type: 'question' | 'reply', id: string } | null>(null)
    const [reportedIds, setReportedIds] = useState<Set<string>>(new Set(initialReportedIds || []))

    // Handle state sync if props change without unmount (fallback)
    useEffect(() => {
        setReportedIds(new Set(initialReportedIds || []))
        setQuestionUpvotes(question.upvotes)
        setHasUpvotedQuestion(question.hasUpvoted || false)
        setIsAnswered(question.is_answered)
        setIsFollowing(initialIsFollowing)
    }, [initialReportedIds, question.id, initialIsFollowing, question.upvotes, question.hasUpvoted, question.is_answered])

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
        const reply = replies.find(r => r.id === replyId) || myReplies.find(r => r.id === replyId)
        if (reply?.hasUpvoted) {
            toast.error('You already upvoted this reply')
            return
        }

        const result = await upvoteReplyAction(replyId, question.id)
        if (result.success) {
            setReplies((prev: any[]) => prev.map(r =>
                r.id === replyId ? { ...r, upvotes: (r.upvotes || 0) + 1, hasUpvoted: true } : r
            ))
            setMyReplies((prev: any[]) => prev.map(r =>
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
            // Optimistically add to myReplies
            const newPendingReply = {
                id: Math.random().toString(), // Temp ID
                body: replyBody.trim(),
                status: 'pending_moderation',
                upvotes: 0,
                is_helpful: false,
                created_at: new Date().toISOString(),
                user: {
                    username: 'Me', // Placeholder since it's pending
                    avatar_url: null
                }
            }
            setMyReplies(prev => [newPendingReply, ...prev])
        } else {
            toast.error(result.error || 'Failed to submit reply')
        }
        setSubmitting(false)
    }

    const isQuestionAuthor = currentUserId === question.user_id
    const canMarkHelpful = isQuestionAuthor

    const handleOpenFlagModal = (type: 'question' | 'reply', id: string) => {
        if (reportedIds.has(id)) {
            toast.error('You already reported this content')
            return
        }
        setFlagTarget({ type, id })
        setIsFlagModalOpen(true)
    }

    const handleFlagSuccess = () => {
        if (flagTarget) {
            setReportedIds(prev => new Set([...prev, flagTarget.id]))
        }
    }

    const handleToggleFollow = async () => {
        if (!currentUserId) {
            toast.error('You must be logged in to follow questions')
            return
        }

        setFollowingLoading(true)
        try {
            if (isFollowing) {
                const result = await unfollowQuestionAction(question.id)
                if (result.success) {
                    setIsFollowing(false)
                    toast.success('You unfollowed this question')
                } else {
                    toast.error(result.error || 'Failed to unfollow')
                }
            } else {
                const result = await followQuestionAction(question.id)
                if (result.success) {
                    setIsFollowing(true)
                    toast.success('You are now following this question')
                } else {
                    toast.error(result.error || 'Failed to follow')
                }
            }
        } catch (error) {
            toast.error('An unexpected error occurred')
        } finally {
            setFollowingLoading(false)
        }
    }

    return (
        <div className="space-y-12 max-w-5xl mx-auto py-12 px-4 sm:px-6">
            {/* Back Navigation */}
            <Link
                href={`/courses/${courseSlug}?tab=qa`}
                className="inline-flex items-center gap-4 text-sm font-black uppercase tracking-[0.2em] text-slate-400 hover:text-indigo-600 transition-all group"
                aria-label="Back to Q&A list"
            >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 group-hover:border-indigo-200 group-hover:bg-indigo-50/50 group-hover:scale-110 transition-all duration-500">
                    <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                </div>
                <span className="hidden sm:inline">Back to Q&A</span>
                <span className="sm:hidden text-xs">Returns</span>
            </Link>

            {/* Follow Toggle (Floating/Top Right) */}
            <div className="flex justify-end -mb-8 relative z-30">
                <Button
                    variant="outline"
                    size="lg"
                    onClick={handleToggleFollow}
                    disabled={followingLoading}
                    className={`h-14 px-8 rounded-2xl font-black gap-3 transition-all border-2 shadow-lg hover:shadow-xl active:scale-95 ${isFollowing ? 'border-indigo-100 bg-indigo-50 text-indigo-600 hover:bg-white hover:text-slate-400 hover:border-slate-100' : 'border-slate-100 bg-white text-slate-400 hover:text-indigo-600 hover:border-indigo-100'}`}
                >
                    {followingLoading ? (
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    ) : isFollowing ? (
                        <>
                            <Bell className="fill-current" size={20} />
                            Following
                        </>
                    ) : (
                        <>
                            <BellOff size={20} />
                            Follow Question
                        </>
                    )}
                </Button>
            </div>

            {/* Question Section */}
            <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-[3rem] blur opacity-5 group-hover:opacity-10 transition duration-1000 group-hover:duration-200"></div>
                <div className="relative overflow-hidden rounded-[2.5rem] sm:rounded-[3.5rem] border border-slate-100 bg-white/80 backdrop-blur-xl p-8 sm:p-14 shadow-[0_20px_50px_rgba(0,0,0,0.03)] transition-all hover:shadow-[0_20px_50px_rgba(0,0,0,0.08)]">
                    <div className="space-y-10">
                        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-10">
                            <div className="space-y-6 flex-1">
                                <h1 className="text-3xl sm:text-5xl font-black text-slate-900 leading-[1.1] tracking-tight break-words">
                                    {question.title}
                                </h1>

                                <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-slate-400 tracking-tight">
                                    <div className="flex items-center gap-3 bg-slate-50/50 py-2 pl-2 pr-4 rounded-2xl border border-slate-100">
                                        <Avatar className="h-10 w-10 ring-4 ring-white shadow-md">
                                            <AvatarImage src={question.user?.avatar_url} />
                                            <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-black">
                                                {question.user?.username?.charAt(0) || 'U'}
                                            </AvatarFallback>
                                        </Avatar>
                                        <span className="text-slate-600">Posted by <span className="font-black text-slate-900">{question.user?.username || 'Anonymous'}</span></span>
                                    </div>
                                    <div className="flex items-center gap-2 bg-slate-50/50 py-2 px-4 rounded-2xl border border-slate-100">
                                        <Clock size={16} className="text-indigo-400" />
                                        {formatDistanceToNow(new Date(question.created_at))} ago
                                    </div>
                                    {question.module?.title && (
                                        <Badge variant="outline" className="text-indigo-600 border-indigo-100 bg-indigo-50/50 py-2.5 px-5 rounded-2xl font-black uppercase tracking-widest text-[10px] sm:text-[11px] truncate max-w-[250px] shadow-sm">
                                            {question.module.title}
                                        </Badge>
                                    )}
                                </div>
                            </div>

                            <div className="flex sm:flex-row lg:flex-col items-center lg:items-end gap-4 shrink-0">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleUpvoteQuestion}
                                    disabled={hasUpvotedQuestion}
                                    className={`h-16 px-8 rounded-3xl font-black gap-4 transition-all shadow-lg ${hasUpvotedQuestion ? 'bg-indigo-600 text-white shadow-indigo-200' : 'bg-slate-900 text-white hover:bg-slate-800'}`}
                                    aria-label="Upvote this question"
                                >
                                    <ThumbsUp className={hasUpvotedQuestion ? 'fill-current' : ''} size={22} />
                                    <span className="text-xl">{questionUpvotes}</span>
                                </Button>

                                {isAnswered ? (
                                    <Badge className="bg-emerald-500 text-white border-none flex gap-2 py-3 px-6 rounded-2xl font-black uppercase tracking-[0.15em] text-[10px] shadow-lg shadow-emerald-100 animate-in fade-in zoom-in duration-500">
                                        <CheckCircle2 size={16} />
                                        Answered
                                    </Badge>
                                ) : (
                                    <Badge variant="secondary" className="bg-amber-500 text-white border-none flex gap-2 py-3 px-6 rounded-2xl font-black uppercase tracking-[0.15em] text-[10px] shadow-lg shadow-amber-100 animate-pulse">
                                        <Clock size={16} />
                                        Unanswered
                                    </Badge>
                                )}

                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={(e) => {
                                        e.preventDefault()
                                        e.stopPropagation()
                                        handleOpenFlagModal('question', question.id)
                                    }}
                                    disabled={reportedIds.has(question.id)}
                                    className={`h-12 px-6 rounded-2xl font-black gap-2 transition-all group ${reportedIds.has(question.id) ? 'bg-slate-100 text-slate-400' : 'text-slate-400 hover:text-amber-500 hover:bg-amber-50'}`}
                                >
                                    <Flag size={18} className={reportedIds.has(question.id) ? 'fill-current' : 'group-hover:scale-110 transition-transform'} />
                                    <span className="text-xs uppercase tracking-widest">{reportedIds.has(question.id) ? 'Reported' : 'Report'}</span>
                                </Button>
                            </div>
                        </div>

                        <div className="pt-10 border-t border-slate-100">
                            <div 
                                className="prose prose-slate max-w-none text-xl sm:text-2xl leading-relaxed text-slate-600 font-medium break-words selection:bg-indigo-100 selection:text-indigo-900"
                                dangerouslySetInnerHTML={{ __html: sanitizeHTML(question.body) }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Replies Section */}
            <div className="space-y-10">
                <div className="flex items-center justify-between px-4">
                    <div className="flex items-center gap-4">
                        <div className="h-10 w-3 bg-gradient-to-b from-indigo-600 to-purple-600 rounded-full shadow-lg" />
                        <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">
                            {replies.length + myReplies.length} {replies.length + myReplies.length === 1 ? 'REPLY' : 'REPLIES'}
                        </h2>
                    </div>
                </div>

                <div className="grid gap-10">
                    {repliesLoading ? (
                        <div className="flex flex-col items-center justify-center py-20 px-10 rounded-[4rem] border-4 border-dashed border-slate-50 bg-white/50 backdrop-blur-sm text-center">
                            <Loader2 className="h-12 w-12 text-indigo-500 animate-spin mb-4" />
                            <p className="text-xl text-slate-500 font-medium">Loading replies...</p>
                        </div>
                    ) : replies.length > 0 ? (
                        replies.map((reply, idx) => {
                            const isReplyTeacher = reply.user?.role?.some((pr: any) =>
                                ['teacher', 'admin'].includes(pr.role?.name)
                            )

                            return (
                                <div
                                    key={reply.id}
                                    className={`relative overflow-hidden rounded-[2.5rem] sm:rounded-[3.5rem] border-2 p-8 sm:p-12 shadow-sm transition-all hover:shadow-[0_30px_60px_rgba(0,0,0,0.06)] group ${reply.is_helpful ? 'border-emerald-400 bg-emerald-50/50 ring-4 ring-emerald-500/10' : 'border-slate-50 bg-white/60 backdrop-blur-sm'}`}
                                    style={{ animationDelay: `${idx * 100}ms` }}
                                >
                                    {reply.is_helpful && (
                                        <div className="absolute top-0 left-0 z-20">
                                            <Badge className="bg-emerald-500 text-white border-none rounded-br-3xl px-8 py-3 font-black uppercase tracking-[0.2em] text-[10px] shadow-lg shadow-emerald-200/50" aria-label="Marked as helpful answer">
                                                ✓ Helpful Answer
                                            </Badge>
                                        </div>
                                    )}

                                    <div className="flex flex-col sm:flex-row sm:items-start gap-10">
                                        <div className="flex flex-col items-center gap-6 shrink-0">
                                            <Avatar className="h-16 w-16 border-4 border-white shadow-xl ring-2 ring-slate-100 group-hover:scale-110 transition-transform duration-500">
                                                <AvatarImage src={reply.user?.avatar_url} />
                                                <AvatarFallback className="bg-slate-100 text-slate-400 font-black text-xl">
                                                    {reply.user?.username?.charAt(0) || 'U'}
                                                </AvatarFallback>
                                            </Avatar>

                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleUpvoteReply(reply.id)}
                                                disabled={reply.hasUpvoted}
                                                className={`h-14 px-5 rounded-2xl font-black gap-3 transition-all shadow-sm ${reply.hasUpvoted ? 'bg-indigo-600 text-white shadow-indigo-200' : 'text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 bg-slate-50'}`}
                                                aria-label="Upvote this reply"
                                            >
                                                <ThumbsUp className={reply.hasUpvoted ? 'fill-current' : ''} size={18} />
                                                <span className="text-lg">{reply.upvotes || 0}</span>
                                            </Button>
                                        </div>

                                        <div className="flex-1 space-y-8">
                                            <div className="flex flex-wrap items-center justify-between gap-6">
                                                <div className="flex items-center gap-4">
                                                    <span className="font-black text-xl text-slate-900 tracking-tight">{reply.user?.username}</span>
                                                    {isReplyTeacher && (
                                                        <Badge variant="secondary" className="bg-slate-900 text-white border-none flex gap-2 py-2 px-5 rounded-full font-black text-[10px] uppercase tracking-[0.15em] shadow-lg" aria-label="Teacher response">
                                                            <GraduationCap size={16} />
                                                            Teacher
                                                        </Badge>
                                                    )}
                                                    <div className="flex items-center gap-2 text-sm font-bold text-slate-400">
                                                        <Clock size={14} className="text-slate-300" />
                                                        {formatDistanceToNow(new Date(reply.created_at))} ago
                                                    </div>
                                                </div>
                                            </div>

                                            <div 
                                                className="prose prose-slate max-w-none text-xl text-slate-600 font-medium leading-relaxed break-words"
                                                dangerouslySetInnerHTML={{ __html: sanitizeHTML(reply.body) }}
                                            />

                                            <div className="flex items-center gap-4 pt-8 border-t border-slate-100/50">
                                                {canMarkHelpful && !reply.is_helpful && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleMarkHelpful(reply.id)}
                                                        className="rounded-2xl border-emerald-100 text-emerald-600 font-black hover:bg-emerald-600 hover:text-white transition-all border-2 h-14 px-8 shadow-sm hover:shadow-emerald-100"
                                                    >
                                                        Mark as Helpful
                                                    </Button>
                                                )}

                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={(e) => {
                                                        e.preventDefault()
                                                        e.stopPropagation()
                                                        handleOpenFlagModal('reply', reply.id)
                                                    }}
                                                    disabled={reportedIds.has(reply.id)}
                                                    className={`h-14 px-6 rounded-2xl font-black gap-2 transition-all group ml-auto ${reportedIds.has(reply.id) ? 'bg-slate-50 text-slate-300' : 'text-slate-300 hover:text-amber-500 hover:bg-amber-50'}`}
                                                >
                                                    <Flag size={16} className={reportedIds.has(reply.id) ? 'fill-current' : 'group-hover:translate-y-[-2px] transition-transform'} />
                                                    <span className="text-[10px] uppercase tracking-[0.2em]">{reportedIds.has(reply.id) ? 'Reported' : 'Report'}</span>
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )
                        })
                    ) : myReplies.length > 0 ? null : (
                        <div className="flex flex-col items-center justify-center py-32 px-10 rounded-[4rem] border-4 border-dashed border-slate-100 bg-white/40 backdrop-blur-sm text-center">
                            <div className="mb-10 flex h-28 w-28 items-center justify-center rounded-[2.5rem] bg-indigo-50 text-indigo-500 shadow-xl shadow-indigo-100/50 group-hover:scale-110 transition-transform duration-700">
                                <MessageSquare size={48} className="animate-float" />
                            </div>
                            <h3 className="mb-4 text-3xl font-black text-slate-900 tracking-tight">No replies yet</h3>
                            <p className="text-xl text-slate-500 font-medium max-w-sm">Be the first to help answer this question and earn a "Teacher's Choice" badge!</p>
                        </div>
                    )}

                </div>
            </div>

            {/* My Pending Replies Section */}
            {myReplies.length > 0 && (
                <div className="space-y-10 pt-10 border-t border-slate-100">
                    <div className="flex items-center gap-4 px-4">
                        <div className="h-10 w-3 bg-amber-400 rounded-full shadow-lg" />
                        <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">
                            MY REPLIES
                        </h2>
                    </div>

                    <div className="grid gap-10">
                        {myReplies.map((reply) => (
                            <div
                                key={reply.id}
                                className="relative overflow-hidden rounded-[2.5rem] sm:rounded-[3.5rem] border-2 border-amber-100 bg-amber-50/10 p-10 shadow-sm opacity-90 transition-all hover:opacity-100"
                            >
                                <div className="absolute top-0 right-0 z-20">
                                    <Badge className="bg-amber-500 text-white border-none rounded-bl-3xl px-8 py-3 font-black uppercase tracking-[0.2em] text-[10px] shadow-lg shadow-amber-200/50">
                                        ⏳ Pending Review
                                    </Badge>
                                </div>

                                <div className="flex flex-col sm:flex-row sm:items-start gap-10">
                                    <Avatar className="h-16 w-16 border-4 border-white shadow-xl opacity-80">
                                        <AvatarImage src={reply.user?.avatar_url} />
                                        <AvatarFallback className="bg-slate-100 text-slate-400 font-black text-xl">
                                            {reply.user?.username?.charAt(0) || 'U'}
                                        </AvatarFallback>
                                    </Avatar>

                                    <div className="flex-1 space-y-6">
                                        <div className="flex flex-wrap items-center justify-between gap-4">
                                            <div className="flex items-center gap-4">
                                                <span className="font-black text-xl text-slate-900 tracking-tight">{reply.user?.username || 'You'}</span>
                                                {isTeacher && (
                                                    <Badge variant="secondary" className="bg-slate-900 text-white border-none flex gap-2 py-2 px-5 rounded-full font-black text-[10px] uppercase tracking-[0.15em] shadow-lg" aria-label="Teacher response">
                                                        <GraduationCap size={16} />
                                                        Teacher
                                                    </Badge>
                                                )}
                                                <div className="flex items-center gap-2 text-sm font-bold text-slate-400">
                                                    <Clock size={14} className="text-slate-300" />
                                                    {formatDistanceToNow(new Date(reply.created_at))} ago
                                                </div>
                                            </div>
                                        </div>

                                        <div 
                                            className="prose prose-slate max-w-none text-xl text-slate-600 font-medium leading-relaxed break-words italic selection:bg-amber-100"
                                            dangerouslySetInnerHTML={{ __html: sanitizeHTML(reply.body) }}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Post Reply Section */}
            <div className="space-y-10 pt-10 border-t border-slate-100">
                <div className="flex items-center gap-4 px-4">
                    <div className="h-10 w-3 bg-slate-900 rounded-full shadow-lg" />
                    <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">POST YOUR REPLY</h2>
                </div>

                <div className="relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-[3.5rem] blur opacity-10 group-hover:opacity-20 transition duration-1000"></div>
                    <div className="relative rounded-[3rem] border border-slate-100 bg-white p-10 sm:p-16 shadow-[0_30px_70px_rgba(0,0,0,0.05)] transition-all">
                        <div className="space-y-10">
                            <div className="relative">
                                <Textarea
                                    placeholder="Write your reply..."
                                    className="min-h-[250px] rounded-[2.5rem] resize-none border-4 border-slate-50 bg-slate-50/30 focus:bg-white focus:border-indigo-100 focus:ring-[1.5rem] focus:ring-indigo-50/50 transition-all duration-500 font-medium p-10 text-xl sm:text-2xl placeholder:text-slate-300 shadow-inner"
                                    value={replyBody}
                                    onChange={(e) => setReplyBody(e.target.value)}
                                    maxLength={2000}
                                />
                                <div className="absolute bottom-8 right-10 flex items-center gap-4">
                                    <div className={`h-4 w-4 rounded-full shadow-sm transition-colors duration-500 ${replyBody.length > 1900 ? 'bg-rose-500 animate-pulse' : replyBody.length > 0 ? 'bg-indigo-400' : 'bg-slate-200'}`} />
                                    <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${replyBody.length > 1900 ? 'text-rose-500' : 'text-slate-400'}`}>
                                        {replyBody.length} / 2000
                                    </span>
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <Button
                                    onClick={handleSubmitReply}
                                    disabled={submitting || !replyBody.trim()}
                                    className="h-20 px-16 rounded-[2rem] bg-indigo-600 hover:bg-slate-900 text-white font-black shadow-[0_20px_50px_rgba(79,70,229,0.3)] hover:shadow-[0_20px_50px_rgba(15,23,42,0.3)] transition-all duration-500 gap-6 text-2xl min-w-[280px] group"
                                >
                                    {submitting ? (
                                        <div className="h-8 w-8 animate-spin rounded-full border-4 border-white border-t-transparent" />
                                    ) : (
                                        <>
                                            <Send size={28} className="group-hover:translate-x-2 group-hover:-translate-y-2 transition-transform duration-500" />
                                            Post Reply
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Flag Modal */}
            {flagTarget && (
                <FlagModal
                    isOpen={isFlagModalOpen}
                    onClose={() => setIsFlagModalOpen(false)}
                    flaggableType={flagTarget.type}
                    flaggableId={flagTarget.id}
                    courseId={courseId}
                    onSuccess={handleFlagSuccess}
                />
            )}
        </div>
    )
}
