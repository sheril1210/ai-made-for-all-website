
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

import { truncateText, sanitizeHTML, stripHTML } from '@/lib/sanitization'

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

export function QuestionItem({ question, courseSlug }: QuestionItemProps) {
    const plainBody = stripHTML(question.body)
    const truncatedBody = truncateText(plainBody, 100)
    const sanitizedTitle = sanitizeHTML(question.title)

    const username = question.user?.username || 'Anonymous'
    const avatarUrl = question.user?.avatar_url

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
                                className="h-12 px-6 rounded-2xl bg-indigo-50/50 text-indigo-600 font-black hover:bg-slate-50 transition-all gap-3 shadow-sm cursor-default"
                            >
                                <ThumbsUp size={18} />
                                <span className="text-lg">{question.upvotes}</span>
                            </Button>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <Link href={`/courses/${courseSlug.replace(/\s+/g, '-')}/qa/${question.id}`}>
                            <h4
                                className="text-xl sm:text-2xl font-black text-slate-900 leading-tight cursor-pointer hover:text-indigo-600 transition-colors decoration-indigo-200 underline-offset-8 hover:underline break-words"
                            >
                                {question.title}
                            </h4>
                        </Link>

                        <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-slate-400 tracking-tight">
                            <div className="flex items-center gap-2">
                                <Avatar className="h-8 w-8 ring-2 ring-white shadow-sm">
                                    <AvatarImage src={avatarUrl} />
                                    <AvatarFallback className="bg-indigo-50 text-indigo-600 font-black text-[10px]">
                                        {username.charAt(0)}
                                    </AvatarFallback>
                                </Avatar>
                                <span className="text-slate-600">Posted by <span className="font-black text-slate-900">{username}</span></span>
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
                        {truncatedBody}
                    </p>

                    <div className="pt-4 flex flex-wrap gap-4">
                        <Link href={`/courses/${courseSlug.replace(/\s+/g, '-')}/qa/${question.id}`} className="w-full sm:w-auto">
                            <Button
                                variant="default"
                                size="lg"
                                className="w-full sm:w-auto h-14 px-10 rounded-[1.5rem] bg-indigo-600 hover:bg-indigo-700 text-white font-black shadow-lg shadow-indigo-100 hover:shadow-indigo-200 transition-all gap-3 text-lg"
                            >
                                <MessageSquare size={20} />
                                <span>Join Discussion</span>
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}
