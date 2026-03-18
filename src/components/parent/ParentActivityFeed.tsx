'use client';

import React from 'react';
import { Bell, Award, CheckCircle, ArrowUpRight, Clock, MessageSquare, AlertTriangle } from 'lucide-react';
import { useNotifications } from '@/hooks/notifications/useNotifications';
import { useAuth } from '@/contexts/auth';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

/**
 * ParentActivityFeed Component
 * 
 * Displays a list of recent activities for all linked children.
 * Fetches data from the notifications table for the current parent user.
 */
export function ParentActivityFeed() {
    const { user } = useAuth();
    const { data: notifications, isLoading, error } = useNotifications(user?.id ?? '', 10, 0, 'all', { enabled: !!user });

    if (isLoading) {
        return (
            <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="h-24 w-full bg-slate-100 animate-pulse rounded-2xl" />
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6 bg-rose-50 border border-rose-100 rounded-2xl text-rose-700 text-sm font-bold flex items-center gap-3">
                <AlertTriangle className="w-5 h-5" />
                Failed to load recent activity.
            </div>
        );
    }

    // Filter for parent-relevant notifications if needed, 
    // but usually parent's notifications ARE these child activities.
    const activityNotifications = notifications?.filter(n => 
        ['course_completed', 'certificate_earned', 'stage_advanced', 'child_activity', 'reminder'].includes(n.type)
    ) || [];

    if (activityNotifications.length === 0) {
        return (
            <div className="bg-white rounded-[2rem] p-12 text-center border-2 border-dashed border-slate-100">
                <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Bell className="w-8 h-8 text-slate-200" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-1">No recent activity</h3>
                <p className="text-slate-500 text-sm font-medium">
                    When your children complete courses or earn certificates, they'll appear here.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {activityNotifications.map((notification) => (
                <div 
                    key={notification.id}
                    className={cn(
                        "group p-6 rounded-[2rem] border transition-all hover:shadow-lg hover:shadow-slate-200/50",
                        !notification.read ? "bg-white border-blue-100 ring-2 ring-blue-50/50" : "bg-white/50 border-slate-100"
                    )}
                >
                    <div className="flex items-start gap-5">
                        <div className={cn(
                            "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm",
                            notification.type === 'certificate_earned' ? "bg-amber-50 text-amber-600" :
                            notification.type === 'course_completed' ? "bg-emerald-50 text-emerald-600" :
                            notification.type === 'stage_advanced' ? "bg-blue-50 text-blue-600" :
                            "bg-slate-50 text-slate-600"
                        )}>
                            {notification.type === 'certificate_earned' ? <Award className="w-6 h-6" /> :
                             notification.type === 'course_completed' ? <CheckCircle className="w-6 h-6" /> :
                             notification.type === 'stage_advanced' ? <ArrowUpRight className="w-6 h-6" /> :
                             <Bell className="w-6 h-6" />}
                        </div>

                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-1">
                                <h4 className={cn(
                                    "text-lg font-black truncate",
                                    !notification.read ? "text-slate-900" : "text-slate-600"
                                )}>
                                    {notification.title}
                                </h4>
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap ml-4 mt-1">
                                    {formatRelativeTime(notification.created_at)}
                                </span>
                            </div>
                            <p className={cn(
                                "text-sm font-medium leading-relaxed mb-4",
                                !notification.read ? "text-slate-600" : "text-slate-500"
                            )}>
                                {notification.message}
                            </p>
                            
                            {notification.link && (
                                <Link href={notification.link}>
                                    <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        className="h-9 rounded-xl font-bold text-xs uppercase tracking-wider text-blue-600 hover:text-blue-700 hover:bg-blue-50 px-4 -ml-2"
                                    >
                                        View Details <ArrowUpRight className="w-3.5 h-3.5 ml-1.5" />
                                    </Button>
                                </Link>
                            )}
                        </div>
                        
                        {!notification.read && (
                            <div className="w-3 h-3 bg-blue-600 rounded-full mt-2 ring-4 ring-blue-100" />
                        )}
                    </div>
                </div>
            ))}

            <Link href="/notifications" className="block text-center mt-6">
                <Button variant="ghost" className="font-black text-slate-400 hover:text-slate-600 uppercase tracking-[0.2em] text-xs">
                    View All Activity History
                </Button>
            </Link>
        </div>
    );
}

function formatRelativeTime(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
