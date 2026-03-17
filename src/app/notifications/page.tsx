'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Bell, 
  Check, 
  Trash2, 
  ArrowLeft, 
  Filter, 
  Inbox, 
  ChevronLeft, 
  ChevronRight,
  Clock,
  ExternalLink,
  Award,
  BookOpen,
  MessageSquare,
  ArrowUpCircle,
  AlertCircle
} from 'lucide-react';
import {
  useNotifications,
  useUnreadNotificationCount,
  useMarkNotificationAsRead,
  useMarkAllNotificationsAsRead,
  useDeleteNotification,
  type Notification,
} from '@/hooks/notifications/useNotifications';
import { useAuth } from '@/contexts/auth';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const ITEMS_PER_PAGE = 20;

export default function NotificationsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
  const [filter, setFilter] = useState<'all' | 'read' | 'unread'>('all');
  const [page, setPage] = useState(0);

  // Hooks must be called unconditionally
  const { data: notifications = [], isLoading: dataLoading } = useNotifications(
    user?.id ?? '', 
    ITEMS_PER_PAGE, 
    page * ITEMS_PER_PAGE, 
    filter,
    { enabled: !!user }
  );
  
  const { data: unreadCount = 0 } = useUnreadNotificationCount(user?.id ?? '', { enabled: !!user });

  const markAsReadMutation = useMarkNotificationAsRead();
  const markAllAsReadMutation = useMarkAllNotificationsAsRead();
  const deleteNotificationMutation = useDeleteNotification();

  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.read) {
      await markAsReadMutation.mutateAsync(notification.id);
    }
    if (notification.link) {
      router.push(notification.link);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (user) {
      await markAllAsReadMutation.mutateAsync(user.id);
    }
  };

  const handleDelete = async (e: React.MouseEvent, notificationId: string) => {
    e.stopPropagation();
    await deleteNotificationMutation.mutateAsync(notificationId);
  };

  const formatRelativeTime = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'certificate_earned': return <Award className="w-5 h-5 text-amber-600" />;
      case 'assessment_graded':
      case 'assessment_result': return <Check className="w-5 h-5 text-emerald-600" />;
      case 'course_completed': return <BookOpen className="w-5 h-5 text-indigo-600" />;
      case 'question_posted':
      case 'question_reply': return <MessageSquare className="w-5 h-5 text-blue-600" />;
      case 'stage_advanced': return <ArrowUpCircle className="w-5 h-5 text-purple-600" />;
      case 'reminder': return <Clock className="w-5 h-5 text-slate-600" />;
      default: return <Bell className="w-5 h-5 text-slate-500" />;
    }
  };

  const getBgColor = (type: string) => {
    switch (type) {
      case 'certificate_earned': return "bg-amber-100";
      case 'assessment_graded':
      case 'assessment_result': return "bg-emerald-100";
      case 'course_completed': return "bg-indigo-100";
      case 'question_posted':
      case 'question_reply': return "bg-blue-100";
      case 'stage_advanced': return "bg-purple-100";
      case 'reminder': return "bg-slate-100";
      default: return "bg-slate-100";
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Please Sign In</h1>
        <p className="text-slate-600 mb-6">You need to be logged in to view your notifications.</p>
        <Button onClick={() => router.push('/login')}>Sign In</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <Button 
              variant="ghost" 
              size="sm" 
              className="px-0 mb-2 hover:bg-transparent text-slate-500 hover:text-slate-900"
              onClick={() => router.back()}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-3">
              Notifications
              {unreadCount > 0 && (
                <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full animate-pulse">
                  {unreadCount}
                </span>
              )}
            </h1>
            <p className="text-slate-500 mt-1">Stay updated with your learning progress and activities.</p>
          </div>
          <div className="flex items-center gap-3">
            {unreadCount > 0 && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleMarkAllAsRead}
                disabled={markAllAsReadMutation.isPending}
                className="bg-white"
              >
                <Check className="w-4 h-4 mr-2" />
                Mark all as read
              </Button>
            )}
          </div>
        </div>

        {/* Filters/Tabs Section */}
        <div className="bg-white p-1 rounded-xl shadow-sm border border-slate-200 mb-6 flex overflow-x-auto no-scrollbar">
          {[
            { id: 'all', label: 'All Activity', icon: Inbox },
            { id: 'unread', label: 'Unread', icon: Bell },
            { id: 'read', label: 'Archive', icon: Check }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setFilter(tab.id as any);
                setPage(0);
              }}
              className={cn(
                "flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold transition-all flex-1 whitespace-nowrap",
                filter === tab.id 
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-100" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
              {tab.id === 'unread' && unreadCount > 0 && (
                <span className={cn(
                  "ml-auto text-[10px] px-1.5 py-0.5 rounded-full",
                  filter === 'unread' ? "bg-white/20 text-white" : "bg-red-100 text-red-600"
                )}>
                  {unreadCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Notifications List Section */}
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200 overflow-hidden">
          {dataLoading ? (
            <div className="py-20 flex flex-col items-center justify-center">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mb-4"></div>
              <p className="text-slate-400 font-medium">Fetching notifications...</p>
            </div>
          ) : notifications.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {notifications.map((n) => (
                <div 
                  key={n.id}
                  onClick={() => handleNotificationClick(n)}
                  className={cn(
                    "group relative p-5 flex gap-4 cursor-pointer transition-all hover:bg-slate-50/50",
                    !n.read ? "bg-indigo-50/30" : "bg-white"
                  )}
                >
                  {/* Status Indicator Bar */}
                  {!n.read && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-600 rounded-r-full" />
                  )}

                  <div className={cn(
                    "flex-shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm",
                    getBgColor(n.type)
                  )}>
                    {getIcon(n.type)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className={cn(
                        "text-sm sm:text-base transition-colors",
                        !n.read ? "font-bold text-slate-900" : "font-medium text-slate-600"
                      )}>
                        {n.title}
                      </h3>
                      <span className="text-[10px] font-medium text-slate-400 flex items-center gap-1.5">
                        <Clock className="w-3 h-3" />
                        {formatRelativeTime(n.created_at)}
                      </span>
                    </div>
                    <p className={cn(
                      "text-xs sm:text-sm line-clamp-2 leading-relaxed mb-3",
                      !n.read ? "text-slate-700" : "text-slate-500"
                    )}>
                      {n.message}
                    </p>
                    
                    <div className="flex items-center gap-3">
                      {n.link && (
                        <span className="text-[10px] font-bold text-indigo-600 flex items-center gap-1 group-hover:underline">
                          View details <ExternalLink className="w-3 h-3" />
                        </span>
                      )}
                      {!n.read && (
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 ml-auto" />
                      )}
                    </div>
                  </div>

                  {/* Actions Column */}
                  <div className="flex flex-col items-center justify-start gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => handleDelete(e, n.id)}
                      className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all border border-transparent hover:border-red-100"
                      title="Delete notification"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-24 flex flex-col items-center justify-center text-center px-6">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                <Bell className="w-10 h-10 text-slate-200" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Clean Slate!</h3>
              <p className="text-slate-500 max-w-xs">
                {filter === 'unread' 
                  ? "You don't have any unread notifications at the moment." 
                  : "We'll let you know when something important happens."}
              </p>
            </div>
          )}

          {/* Pagination Section */}
          {(notifications.length >= ITEMS_PER_PAGE || page > 0) && (
            <div className="bg-slate-50/50 p-4 border-t border-slate-100 flex items-center justify-between">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 0}
                onClick={() => setPage(p => Math.max(0, p - 1))}
                className="bg-white shadow-sm"
              >
                <ChevronLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>
              <span className="text-xs font-bold text-slate-500">
                PAGE {page + 1}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={notifications.length < ITEMS_PER_PAGE}
                onClick={() => setPage(p => p + 1)}
                className="bg-white shadow-sm"
              >
                Next
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

