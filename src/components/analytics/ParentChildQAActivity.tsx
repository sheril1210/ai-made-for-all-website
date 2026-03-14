'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { MessageSquare, Reply, CheckCircle, Clock, AlertTriangle, Info, Calendar } from 'lucide-react';
import { useParentChildQAActivity } from '@/hooks/analytics/useParentAnalytics';

interface ParentChildQAActivityProps {
    parentId: string;
    childId: string;
    childName: string;
}

/**
 * Parent Child Q&A Activity Component (Story 7.7)
 * 
 * Displays:
 * - Metrics (Questions, Replies, Helpful)
 * - Timeline of recent Q&A actions
 * - Moderation notices (high-level reasons)
 *
 * Privacy boundaries (FR61/FR96) are respected:
 * - No full content body shown
 * - Only course titles and action types
 */
export function ParentChildQAActivity({ parentId, childId, childName }: ParentChildQAActivityProps) {
    const { data, isLoading, error } = useParentChildQAActivity(parentId, childId);

    if (isLoading) {
        return <QAActivityLoadingSkeleton />;
    }

    if (error) {
        return (
            <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>Failed to load Q&A activity data. Original error: {error instanceof Error ? error.message : String(error)}</AlertDescription>
            </Alert>
        );
    }

    const { summary, timeline, notices } = data || {
        summary: { questionsPosted: 0, repliesPosted: 0, helpfulRepliesReceived: 0, lastActivityDate: null },
        timeline: [],
        notices: []
    };

    const hasNoActivity = summary.questionsPosted === 0 && summary.repliesPosted === 0;

    if (hasNoActivity) {
        return (
            <div className="text-center py-20 bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100">
                <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                    <MessageSquare className="w-10 h-10 text-slate-200" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">No Q&A activity yet</h3>
                <p className="text-slate-500 font-medium max-w-sm mx-auto mb-6">
                    {childName} hasn't participated in course Q&A discussions yet.
                    Encourage them to ask questions and help peers!
                </p>
            </div>
        );
    }

    // Group timeline by date
    const groupedTimeline = timeline.reduce((acc: any, activity: any) => {
        const date = new Date(activity.createdAt).toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'short',
            day: 'numeric'
        });
        if (!acc[date]) acc[date] = [];
        acc[date].push(activity);
        return acc;
    }, {});

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Activity Metrics Section */}
            <section>
                <h2 className="text-2xl font-black text-slate-900 mb-6 tracking-tight uppercase text-sm tracking-[0.2em] text-slate-400">Activity Metrics</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <MetricCard
                        title="Questions Posted"
                        value={summary.questionsPosted}
                        icon={<MessageSquare className="w-5 h-5 text-blue-600" />}
                        color="blue"
                    />
                    <MetricCard
                        title="Replies Posted"
                        value={summary.repliesPosted}
                        icon={<Reply className="w-5 h-5 text-indigo-600" />}
                        color="indigo"
                    />
                    <MetricCard
                        title="Helpful Replies"
                        value={summary.helpfulRepliesReceived}
                        icon={<CheckCircle className="w-5 h-5 text-emerald-600" />}
                        color="emerald"
                    />
                </div>
                {summary.lastActivityDate && (
                    <p className="mt-4 text-sm font-bold text-slate-400 flex items-center gap-2">
                        <Clock className="w-4 h-4" /> Last Activity: {formatRelativeTime(new Date(summary.lastActivityDate))}
                    </p>
                )}
            </section>

            {/* Recent Activity Timeline */}
            <section>
                <Card className="border-none shadow-xl shadow-slate-200/50 rounded-[2rem] overflow-hidden">
                    <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-8">
                        <CardTitle className="text-xl font-black text-slate-900">Recent Q&A Activity</CardTitle>
                    </CardHeader>
                    <CardContent className="p-8">
                        <div className="space-y-10">
                            {Object.entries(groupedTimeline).map(([date, activities]: [string, any]) => (
                                <div key={date}>
                                    <h3 className="font-black text-slate-900 mb-4 flex items-center gap-2">
                                        <Calendar className="w-4 h-4 text-slate-300" />
                                        {date}
                                    </h3>
                                    <ul className="space-y-4 ml-6 border-l-2 border-slate-50 pl-6">
                                        {activities.map((activity: any, idx: number) => (
                                            <li key={idx} className="relative group">
                                                <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-white border-4 border-slate-200 group-hover:border-blue-500 transition-colors" />
                                                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                                                    <p className="text-slate-700 font-bold">
                                                        {formatActivityLabel(activity.type, childName)}{' '}
                                                        <span className="text-blue-600">in {activity.courseTitle}</span>
                                                    </p>
                                                    <span className="text-xs font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">
                                                        {formatRelativeTime(new Date(activity.createdAt))}
                                                    </span>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                        {timeline.length >= 10 && (
                            <Button variant="outline" className="w-full mt-8 rounded-xl font-bold border-2 border-slate-100 hover:bg-slate-50 text-slate-600 h-12">
                                View More Activity
                            </Button>
                        )}
                    </CardContent>
                </Card>
            </section>

            {/* Moderation Notices */}
            {notices.length > 0 && (
                <section>
                    <div className="space-y-4">
                        <h2 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Moderation Notices</h2>
                        {notices.map((notice: any, idx: number) => (
                            <Alert key={idx} variant={notice.type === 'rejected' ? 'destructive' : 'default'} className="bg-white border-2 border-rose-100 rounded-3xl p-6 shadow-lg shadow-rose-100/20">
                                <AlertTriangle className="h-5 w-5 text-rose-500" />
                                <div className="ml-2">
                                    <AlertTitle className="text-lg font-black text-rose-900 mb-1 leading-tight">
                                        One of {childName}'s {notice.contentType}s was {notice.type === 'rejected' ? 'removed by a moderator' : 'flagged for review'}
                                    </AlertTitle>
                                    <AlertDescription className="text-rose-700 font-medium">
                                        <p className="mb-2">Reason: <span className="font-bold underline">{notice.reason}</span></p>
                                        <p className="text-xs font-bold uppercase tracking-widest text-rose-400">Date: {new Date(notice.date).toLocaleDateString()}</p>
                                    </AlertDescription>
                                </div>
                            </Alert>
                        ))}

                        <Alert className="bg-blue-50 border-none rounded-3xl p-6 flex items-start gap-4">
                            <Info className="h-6 w-6 text-blue-600 mt-1" />
                            <div>
                                <AlertTitle className="text-lg font-black text-blue-900 mb-1 leading-tight">Helping Maintain Quality</AlertTitle>
                                <AlertDescription className="text-blue-700 font-medium leading-relaxed">
                                    This is normal - moderators ensure all content stays on-topic and helpful for learning.
                                    Consider discussing appropriate online communication with {childName}.
                                </AlertDescription>
                            </div>
                        </Alert>
                    </div>
                </section>
            )}
        </div>
    );
}

function MetricCard({ title, value, icon, color }: { title: string, value: number, icon: React.ReactNode, color: string }) {
    const colorMap: any = {
        blue: 'border-blue-500 text-blue-600 bg-blue-50/30',
        indigo: 'border-indigo-500 text-indigo-600 bg-indigo-50/30',
        emerald: 'border-emerald-500 text-emerald-600 bg-emerald-50/30'
    };

    return (
        <Card className="border-none shadow-xl shadow-slate-200/50 rounded-[2rem] overflow-hidden group hover:-translate-y-1 transition-all duration-300">
            <div className={`h-2 w-full ${color === 'blue' ? 'bg-blue-500' : color === 'indigo' ? 'bg-indigo-500' : 'bg-emerald-500'}`} />
            <CardContent className="p-8">
                <div className="flex items-center justify-between mb-4">
                    <div className="p-3 rounded-2xl bg-slate-50 group-hover:scale-110 transition-transform">{icon}</div>
                </div>
                <div className="text-4xl font-black text-slate-900 mb-1">{value}</div>
                <p className="text-sm font-black text-slate-400 uppercase tracking-widest">{title}</p>
            </CardContent>
        </Card>
    );
}

function QAActivityLoadingSkeleton() {
    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-40 rounded-[2rem]" />)}
            </div>
            <Skeleton className="h-[400px] rounded-[2rem]" />
        </div>
    );
}

function formatActivityLabel(type: string, childName: string) {
    switch (type) {
        case 'posted_question': return 'Posted a question';
        case 'replied_to_question': return 'Replied to a question';
        case 'reply_marked_helpful': return 'Reply was marked helpful';
        default: return 'Active';
    }
}

function formatRelativeTime(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
}
