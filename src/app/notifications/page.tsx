/**
 * Notifications Page
 *
 * Full list of user notifications with filters and actions.
 *
 * Features:
 * - Paginated notifications list
 * - Filters: All / Unread / Read
 * - Soft delete with confirmation
 * - Responsive design
 *
 * @see Story 9.8: Notification System for Activity Alerts
 */

'use client';

// Prevent static generation - requires user authentication
export const dynamic = 'force-dynamic';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import {
  useNotifications,
  useDeleteNotification,
  useMarkNotificationAsRead,
} from '@/hooks/notifications/useNotifications';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

type NotificationFilter = 'all' | 'unread' | 'read';

const ITEMS_PER_PAGE = 20;

export default function NotificationsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [filter, setFilter] = useState<NotificationFilter>('all');
  const [page, setPage] = useState(0);

  // Redirect if not authenticated
  useEffect(() => {
    if (!user) {
      router.push('/auth/login');
    }
  }, [user, router]);

  if (!user) {
    return <div>Redirecting...</div>;
  }

  // Fetch notifications with current filter and page
  const { data: allNotifications = [], isLoading, error } = useNotifications(
    user.id,
    ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  // Filter notifications
  const filteredNotifications = allNotifications.filter((n) => {
    if (filter === 'unread') return !n.read_at;
    if (filter === 'read') return !!n.read_at;
    return true;
  });

  const deleteNotificationMutation = useDeleteNotification();
  const markAsReadMutation = useMarkNotificationAsRead();

  const handleDelete = async (notificationId: string) => {
    if (confirm('Delete this notification?')) {
      await deleteNotificationMutation.mutateAsync(notificationId);
    }
  };

  const handleNotificationClick = async (notificationId: string, linkUrl: string | null) => {
    // Mark as read
    await markAsReadMutation.mutateAsync(notificationId);

    // Navigate if link provided
    if (linkUrl) {
      router.push(linkUrl);
    }
  };

  const formatRelativeTime = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  const getNotificationTypeColor = (type: string): string => {
    const colors: Record<string, string> = {
      assessment_result: 'bg-blue-100 text-blue-800',
      certificate_earned: 'bg-green-100 text-green-800',
      child_activity: 'bg-purple-100 text-purple-800',
      teacher_message: 'bg-orange-100 text-orange-800',
      system: 'bg-gray-100 text-gray-800',
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.back()}
              className="text-gray-600 hover:text-gray-900"
              aria-label="Go back"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
              <p className="text-gray-600 mt-1">Manage and view all your notifications</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200">
          {(['all', 'unread', 'read'] as const).map((filterOption) => (
            <button
              key={filterOption}
              onClick={() => {
                setFilter(filterOption);
                setPage(0);
              }}
              className={cn(
                'px-4 py-2 font-medium text-sm border-b-2 transition-colors',
                filter === filterOption
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              )}
            >
              {filterOption.charAt(0).toUpperCase() + filterOption.slice(1)}
            </button>
          ))}
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading notifications...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800 font-medium">Failed to load notifications</p>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && filteredNotifications.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-600 mb-2">No {filter !== 'all' ? filter : ''} notifications</p>
            <p className="text-gray-500 text-sm">
              You're all caught up! Check back later for new updates.
            </p>
          </div>
        )}

        {/* Notifications List */}
        {!isLoading && !error && filteredNotifications.length > 0 && (
          <div className="space-y-3">
            {filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className={cn(
                  'bg-white border rounded-lg p-4 hover:shadow-md transition-shadow',
                  !notification.read_at ? 'border-blue-200 bg-blue-50' : 'border-gray-200'
                )}
              >
                <div className="flex items-start justify-between gap-4">
                  {/* Content */}
                  <div
                    className="flex-1 cursor-pointer"
                    onClick={() => handleNotificationClick(notification.id, notification.link_url)}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <h3
                        className={cn(
                          'text-base',
                          !notification.read_at ? 'font-semibold text-gray-900' : 'font-normal text-gray-700'
                        )}
                      >
                        {notification.title}
                      </h3>
                      <span
                        className={cn(
                          'px-2 py-1 text-xs font-medium rounded',
                          getNotificationTypeColor(notification.notification_type)
                        )}
                      >
                        {notification.notification_type.replace('_', ' ')}
                      </span>
                    </div>

                    {notification.body && (
                      <p className="text-gray-600 text-sm mb-2">{notification.body}</p>
                    )}

                    <p className="text-gray-500 text-xs">{formatRelativeTime(notification.created_at)}</p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    {!notification.read_at && (
                      <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
                    )}

                    <button
                      onClick={() => handleDelete(notification.id)}
                      disabled={deleteNotificationMutation.isPending}
                      className="p-2 text-gray-400 hover:text-red-600 rounded hover:bg-red-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      aria-label="Delete notification"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!isLoading && !error && filteredNotifications.length > 0 && (
          <div className="mt-8 flex justify-center gap-2">
            <button
              onClick={() => setPage(Math.max(0, page - 1))}
              disabled={page === 0}
              className="p-2 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <span className="flex items-center px-4 text-sm text-gray-600">
              Page {page + 1}
            </span>

            <button
              onClick={() => setPage(page + 1)}
              className="p-2 rounded hover:bg-gray-200"
              aria-label="Next page"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
