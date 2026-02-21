
'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { QAQuestion, QAReply } from '@/types/qa'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { MessageSquare, ThumbsUp, Send } from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'sonner'

interface QuestionWithProfile extends QAQuestion {
    profiles: {
        full_name: string
        avatar_url: string
    }
}

interface QuestionItemProps {
    question: QuestionWithProfile
}

interface ReplyWithProfile extends QAReply {
    profiles: {
        full_name: string
        avatar_url: string
    }
}

export function QuestionItem({ question }: QuestionItemProps) {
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
                    profiles:profiles!qa_replies_user_id_fkey (
                        full_name,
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
                // Filter client side for approved or own replies if needed
                // For now, assume RLS or standard filtering. 
                // Requirement says "Fetch only status = 'approved'" basically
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
                    status: 'pending_moderation' // Default to pending
                })

            if (error) throw error

            toast.success('Reply submitted for moderation')
            setReplyBody('')
            // Optionally close expand or just show pending state?
            // Since we only show approved replies, it won't appear immediately.
        } catch (error) {
            console.error('Error submitting reply:', error)
            toast.error('Failed to submit reply')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="group relative overflow-hidden rounded-[2rem] border border-slate-100 bg-white p-6 shadow-sm transition-all hover:border-indigo-100 hover:shadow-md">
            <div className="flex items-start gap-4">
                <Avatar className="h-10 w-10 border border-slate-100">
                    <AvatarImage src={question.profiles?.avatar_url} />
                    <AvatarFallback>{question.profiles?.full_name?.charAt(0) || 'U'}</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-900">{question.profiles?.full_name || 'Anonymous'}</span>
                        <span className="text-xs font-medium text-slate-400">{format(new Date(question.created_at), 'MMM d, yyyy')}</span>
                    </div>
                    <h4 className="text-base font-bold text-slate-900">{question.title}</h4>
                    <p className="line-clamp-3 text-sm leading-relaxed text-slate-600">{question.body}</p>

                    <div className="mt-4 flex items-center gap-4 text-xs font-medium text-slate-500">
                        <button className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5 transition-colors hover:bg-indigo-50 hover:text-indigo-600">
                            <ThumbsUp size={14} />
                            <span>{question.upvotes}</span>
                        </button>

                        <button
                            onClick={toggleExpand}
                            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors ${isExpanded ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600'}`}
                        >
                            <MessageSquare size={14} />
                            <span>{question.reply_count} replies</span>
                        </button>

                        {question.is_answered && (
                            <Badge variant="secondary" className="bg-emerald-50 text-emerald-600 hover:bg-emerald-100">
                                Answered
                            </Badge>
                        )}
                        {question.status === 'pending_moderation' && (
                            <Badge variant="secondary" className="bg-yellow-50 text-yellow-600 hover:bg-yellow-100">
                                Pending Moderation
                            </Badge>
                        )}
                    </div>
                </div>
            </div>

            {/* Replies Section */}
            {isExpanded && (
                <div className="mt-6 border-t border-slate-100 pt-6 pl-14 space-y-6">
                    {/* Reply List */}
                    <div className="space-y-6">
                        {loadingReplies ? (
                            <div className="space-y-4">
                                {[1, 2].map(i => (
                                    <div key={i} className="flex gap-3">
                                        <div className="h-8 w-8 rounded-full bg-slate-100 animate-pulse" />
                                        <div className="flex-1 space-y-2">
                                            <div className="h-4 w-24 rounded bg-slate-100 animate-pulse" />
                                            <div className="h-4 w-full rounded bg-slate-100 animate-pulse" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : replies.length > 0 ? (
                            replies.map(reply => (
                                <div key={reply.id} className="flex items-start gap-3 text-sm">
                                    <Avatar className="h-8 w-8 border border-slate-100">
                                        <AvatarImage src={reply.profiles?.avatar_url} />
                                        <AvatarFallback>{reply.profiles?.full_name?.charAt(0) || 'U'}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 space-y-1">
                                        <div className="flex items-center justify-between">
                                            <span className="font-bold text-slate-900">{reply.profiles?.full_name}</span>
                                            <span className="text-xs text-slate-400">{format(new Date(reply.created_at), 'MMM d, yyyy')}</span>
                                        </div>
                                        <p className="text-slate-600 leading-relaxed">{reply.body}</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-sm text-slate-400 italic">No approved replies yet.</p>
                        )}
                    </div>

                    {/* Reply Form */}
                    <div className="flex gap-3 pt-2">
                        <Avatar className="h-8 w-8 border border-slate-100">
                            {/* Represents current user - placeholder or fetched? */}
                            <AvatarFallback>Me</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-2">
                            <Textarea
                                placeholder="Write a reply..."
                                className="min-h-[80px] resize-none border-slate-200 focus:border-indigo-300 focus:ring-indigo-100"
                                value={replyBody}
                                onChange={(e) => setReplyBody(e.target.value)}
                            />
                            <div className="flex justify-end">
                                <Button
                                    size="sm"
                                    onClick={handleSubmitReply}
                                    disabled={submitting || !replyBody.trim()}
                                    className="gap-2 bg-indigo-600 hover:bg-indigo-700"
                                >
                                    {submitting ? 'Sending...' : (
                                        <>
                                            <Send size={14} />
                                            Reply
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
