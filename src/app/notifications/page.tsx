'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, Check, Trash2, ArrowLeft } from 'lucide-react';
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

export default function NotificationsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [hasCheckedAuth, setHasCheckedAuth] = useState(false);

  useEffect(() => {
    if (!authLoading) {
      setHasCheckedAuth(true);
    }
  }, [authLoading]);

  // Hooks must be called unconditionally
  const { data: notifications = [], isLoading: dataLoading } = useNotifications(user?.id ?? '', 50, 0, { enabled: !!user });
  const { data: unreadCount = 0 } = useUnreadNotificationCount(user?.id ?? '', { enabled: !!user });

  const markAsReadMutation = useMarkNotificationAsRead();
  const markAllAsReadMutation = useMarkAllNotificationsAsRead();
  const deleteNotificationMutation = useDeleteNotification();

  console.log('[DEBUG] NotificationsPage render:', {
    userId: user?.id,
    email: user?.email,
    authLoading,
    hasCheckedAuth
  });

  // Show loading state while auth is being determined or data is fetching for the first time
  if (authLoading || (!hasCheckedAuth && !user)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Verifying access...</p>
          <p className="text-xs text-gray-400 mt-2">Debug: authLoading={String(authLoading)} hasCheckedAuth={String(hasCheckedAuth)}</p>
        </div>
      </div>
    );
  }

  // If not logged in after check, return persistent message instead of redirect
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-xl shadow-lg border border-red-100 max-w-md text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Logged Out</h1>
          <p className="text-gray-600 mb-6 font-medium">
            You reached the notifications page, but your session is not found on the client.
          </p>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => router.push('/login')}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors"
            >
              Sign In
            </button>
            <button
              onClick={() => router.push('/')}
              className="text-gray-500 underline text-sm"
            >
              Go to Homepage
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isLoading = dataLoading;

  const handleNotificationClick = async (notification: Notification) => {
    // Mark as read if not already
    if (!notification.read_at) {
      await markAsReadMutation.mutateAsync(notification.id);
    }

    // Navigate to link if provided
    if (notification.link_url) {
      router.push(notification.link_url);
    }
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsReadMutation.mutateAsync(user.id);
  };

  const handleDelete = async (e: React.MouseEvent, notificationId: string) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this notification?')) {
      await deleteNotificationMutation.mutateAsync(notificationId);
    }
  };

  const formatRelativeTime = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="md:flex md:items-center md:justify-between mb-8">
          <div className="flex-1 min-w-0">
            <button
              onClick={() => router.back()}
              className="group flex items-center text-sm text-gray-500 hover:text-gray-900 mb-2 transition-colors"
            >
              <ArrowLeft className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1" />
              Back
            </button>
            <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate flex items-center gap-3">
              Notifications
              {unreadCount > 0 && (
                <span className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-red-100 text-red-800">
                  {unreadCount} New
                </span>
              )}
            </h2>
          </div>
          <div className="mt-4 flex md:mt-0 md:ml-4">
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                disabled={markAllAsReadMutation.isPending}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                <Check className="mr-2 -ml-1 h-5 w-5 text-gray-500" />
                {markAllAsReadMutation.isPending ? 'Marking...' : 'Mark all as read'}
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          {isLoading ? (
            <div className="p-12 text-center text-gray-500">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
              <p>Loading notifications...</p>
            </div>
          ) : notifications.length > 0 ? (
            <ul className="divide-y divide-gray-200">
              {notifications.map((notification) => (
                <li key={notification.id}>
                  <div
                    onClick={() => handleNotificationClick(notification)}
                    className={cn(
                      'block hover:bg-gray-50 transition duration-150 ease-in-out cursor-pointer',
                      !notification.read_at && 'bg-blue-50'
                    )}
                  >
                    <div className="px-4 py-4 sm:px-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center overflow-hidden">
                          <div className={cn(
                            "flex-shrink-0 p-2 rounded-full mr-4",
                            !notification.read_at ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-500"
                          )}>
                            <Bell className="h-5 w-5" />
                          </div>
                          <div className="truncate">
                            <p className={cn(
                              "text-sm font-medium truncate",
                              !notification.read_at ? "text-blue-600" : "text-gray-900"
                            )}>
                              {notification.title}
                            </p>
                            {notification.body && (
                              <p className="mt-1 text-sm text-gray-500 truncate">{notification.body}</p>
                            )}
                          </div>
                        </div>
                        <div className="ml-2 flex-shrink-0 flex items-center gap-4">
                          <p className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                            {formatRelativeTime(notification.created_at)}
                          </p>
                          <button
                            onClick={(e) => handleDelete(e, notification.id)}
                            className="p-1 rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="Delete notification"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center py-16 px-4">
              <Bell className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No notifications</h3>
              <p className="mt-1 text-sm text-gray-500">You're all caught up! New updates will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

