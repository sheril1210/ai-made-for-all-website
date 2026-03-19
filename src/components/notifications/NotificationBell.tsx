/**
 * NotificationBell Component
 *
 * Displays notification bell icon with unread count badge in the navigation bar.
 * Opens a dropdown showing the last 10 notifications when clicked.
 *
 * Features:
 * - Unread count badge (e.g., "🔔 3")
 * - Dropdown with last 10 notifications (newest first)
 * - "Mark All as Read" button
 * - "View All Notifications" link
 * - Real-time updates via polling (30 seconds)
 *
 * @see Story 9.8: Notification System for Activity Alerts
 */

'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, X, Link as LinkIcon, Award, Check, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import {
  useNotifications,
  useUnreadNotificationCount,
  useMarkNotificationAsRead,
  useMarkAllNotificationsAsRead,
  type Notification,
} from '@/hooks/notifications/useNotifications';
import { useAuth } from '@/contexts/auth';
import { cn } from '@/lib/utils';

export function NotificationBell() {
  const router = useRouter();
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch notifications and unread count
  // MOVED UP: Hooks must be called unconditionally
  const { data: notifications = [] } = useNotifications(user?.id ?? '', 10, 0, 'all', { enabled: !!user });

  const { data: unreadCount = 0 } = useUnreadNotificationCount(user?.id ?? '', { enabled: !!user });
  const markAsReadMutation = useMarkNotificationAsRead();
  const markAllAsReadMutation = useMarkAllNotificationsAsRead();

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  // Conditional early return AFTER hooks
  if (!user) return null;

  const handleNotificationClick = async (notification: Notification) => {
    // Mark as read
    if (!notification.read) {
      await markAsReadMutation.mutateAsync(notification.id);
    }

    // Navigate to link if provided
    if (notification.link) {
      router.push(notification.link);
      setIsOpen(false);
    }
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsReadMutation.mutateAsync(user.id);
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

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Notification Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative h-11 w-11 flex items-center justify-center text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 rounded-lg transition-colors"
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={isOpen}
      >
        <Bell className="w-6 h-6" />

        {/* Unread Badge */}
        {unreadCount > 0 && (
          <span aria-hidden="true" className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
          {/* Header */}
          <div className="px-4 py-3 border-b border-gray-200 flex justify-between items-center bg-gray-50/50 rounded-t-lg">
            <h3 className="text-sm font-semibold text-gray-900">Notifications</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="h-11 w-11 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Close notifications"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Notifications List */}
          <div className="max-h-96 overflow-y-auto">
            {notifications.length > 0 ? (
              <ul className="divide-y divide-gray-200">
                {notifications.map((notification) => (
                  <li
                    key={notification.id}
                    onClick={() => handleNotificationClick(notification)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Notification: ${notification.title}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        handleNotificationClick(notification);
                      }
                    }}
                    className={cn(
                      'px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors border-l-4 focus:outline-none focus:bg-gray-50',
                      !notification.read ? 'bg-indigo-50/50 border-indigo-600' : 'bg-transparent border-transparent'
                    )}
                  >
                    <div className="flex gap-3">
                      <div className={cn(
                        "mt-1 p-2 rounded-full",
                        !notification.read ? (
                          notification.type === 'certificate_earned' ? "bg-amber-100 text-amber-600" : 
                          (notification.type === 'assessment_graded' || notification.type === 'course_completed') ? "bg-emerald-100 text-emerald-600" :
                          "bg-indigo-100 text-indigo-600"
                        ) : "bg-gray-100 text-gray-500"
                      )}>
                        {notification.type === 'certificate_earned' ? <Award className="w-4 h-4" aria-hidden="true" /> : 
                         (notification.type === 'assessment_graded') ? <Check className="w-4 h-4" aria-hidden="true" /> :
                         <Bell className="w-4 h-4" aria-hidden="true" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start">
                          <p className={cn(
                            'text-sm',
                            !notification.read ? 'font-bold text-slate-900' : 'font-medium text-slate-700'
                          )}>
                            {notification.title}
                          </p>
                          {!notification.read && (
                            <div className="w-2 h-2 bg-indigo-600 rounded-full flex-shrink-0 mt-1.5" />
                          )}
                        </div>
                        {notification.message && (
                          <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">
                            {notification.message}
                          </p>
                        )}
                        <div className="flex justify-between items-center mt-2">
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                            {formatRelativeTime(notification.created_at)}
                          </p>
                           {notification.type === 'certificate_earned' && (
                            <span className="text-[10px] font-bold text-indigo-600 flex items-center gap-1 hover:underline">
                              View Certificate <ExternalLink className="w-3 h-3" aria-hidden="true" />
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-4 py-8 text-center text-slate-600">
                <p className="text-sm">No notifications yet</p>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="px-4 py-3 border-t border-gray-200 flex flex-col gap-2">
            <Link
              href="/notifications"
              onClick={() => setIsOpen(false)}
              className="block w-full text-sm text-center font-bold text-gray-600 hover:text-gray-700 py-3 rounded hover:bg-gray-50 transition-colors"
            >
              View All Notifications
            </Link>

            {(unreadCount > 0 || notifications.some(n => !n.read)) && (
              <button
                onClick={handleMarkAllAsRead}
                disabled={markAllAsReadMutation.isPending}
                className="w-full text-xs font-bold text-indigo-600 hover:text-indigo-700 disabled:opacity-50 transition-colors py-3 border border-transparent hover:border-indigo-100 rounded"
              >
                {markAllAsReadMutation.isPending ? 'Marking...' : 'Mark all as read'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
