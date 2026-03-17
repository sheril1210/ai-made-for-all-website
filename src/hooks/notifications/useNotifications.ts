/**
 * Notifications Hook (Real-time notification management)
 *
 * Features:
 * - Fetch user notifications with real-time polling (30 seconds)
 * - Mark notifications as read
 * - Delete notifications (soft delete)
 * - Mark all as read
 *
 * Data Source: notifications table
 * Polling Frequency: 30 seconds (AR37)
 *
 * @see Story 9.8: Notification System for Activity Alerts
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';

export interface Notification {
  id: string;
  user_id: string;
  type: 'certificate_earned' | 'assessment_graded' | 'course_completed' | 'child_activity' | 'question_posted' | 'stage_advanced' | 'reminder' | 'teacher_message' | 'system';
  title: string;
  message: string;
  link: string | null;
  read: boolean;
  created_at: string;
  deleted_at: string | null;
}

/**
 * Fetch user notifications (last 10 by default, paginated)
 *
 * @param userId - User ID
 * @param limit - Number of notifications to fetch (default: 10)
 * @param offset - Pagination offset (default: 0)
 * @param filter - Filter by read status ('all', 'read', 'unread')
 * @returns React Query result with notifications
 */
export function useNotifications(
  userId: string, 
  limit = 20, 
  offset = 0, 
  filter: 'all' | 'read' | 'unread' = 'all',
  options: { enabled?: boolean } = {}
) {
  return useQuery<Notification[]>({
    enabled: options.enabled,
    queryKey: ['notifications', userId, limit, offset, filter],
    queryFn: async () => {
      let query = supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .is('deleted_at', null);

      if (filter === 'unread') {
        query = query.eq('read', false);
      } else if (filter === 'read') {
        query = query.eq('read', true);
      }

      const { data, error } = await query
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) throw new Error(`Failed to fetch notifications: ${error.message}`);
      return data || [];
    },
    staleTime: 30 * 1000,       // 30 seconds
    refetchInterval: 30 * 1000, // Poll every 30 seconds (AR37)
    refetchOnWindowFocus: true,
  });
}

/**
 * Get unread notification count
 *
 * @param userId - User ID
 * @returns React Query result with unread count
 */
export function useUnreadNotificationCount(userId: string, options: { enabled?: boolean } = {}) {
  return useQuery<number>({
    enabled: options.enabled,
    queryKey: ['notifications-unread-count', userId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_unread_notification_count', {
        p_user_id: userId,
      });

      if (error) throw new Error(`Failed to fetch unread count: ${error.message}`);
      return data || 0;
    },
    staleTime: 10 * 1000,       // 10 seconds (more frequent for badge)
    refetchInterval: 10 * 1000, // Poll every 10 seconds
  });
}

/**
 * Mark a notification as read
 *
 * @param notificationId - Notification ID
 * @returns Mutation result
 */
export function useMarkNotificationAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (notificationId: string) => {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', notificationId);

      if (error) throw new Error(`Failed to mark notification as read: ${error.message}`);
    },
    onMutate: async (notificationId) => {
      await queryClient.cancelQueries({ queryKey: ['notifications'] });
      await queryClient.cancelQueries({ queryKey: ['notifications-unread-count'] });

      queryClient.setQueriesData({ queryKey: ['notifications'] }, (old: any) => {
        if (!Array.isArray(old)) return old;
        return old.map((n: Notification) => 
          n.id === notificationId ? { ...n, read: true } : n
        );
      });

      queryClient.setQueriesData({ queryKey: ['notifications-unread-count'] }, (old: any) => {
        if (typeof old !== 'number' || old <= 0) return old;
        return old - 1;
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] });
    },
  });
}

/**
 * Mark all notifications as read
 *
 * @param userId - User ID
 * @returns Mutation result
 */
export function useMarkAllNotificationsAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId: string) => {
      const { error } = await supabase.rpc('mark_all_notifications_read', {
        p_user_id: userId,
      });

      if (error) throw new Error(`Failed to mark all notifications as read: ${error.message}`);
    },
    onMutate: async (userId) => {
      await queryClient.cancelQueries({ queryKey: ['notifications'] });
      await queryClient.cancelQueries({ queryKey: ['notifications-unread-count'] });

      queryClient.setQueriesData({ queryKey: ['notifications'] }, (old: any) => {
        if (!Array.isArray(old)) return old;
        return old.map((n: Notification) => ({ ...n, read: true }));
      });

      queryClient.setQueriesData({ queryKey: ['notifications-unread-count'] }, 0);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] });
    },
  });
}

/**
 * Delete (soft delete) a notification
 *
 * @param notificationId - Notification ID
 * @returns Mutation result
 */
export function useDeleteNotification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (notificationId: string) => {
      const { error } = await supabase
        .from('notifications')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', notificationId);

      if (error) throw new Error(`Failed to delete notification: ${error.message}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}
