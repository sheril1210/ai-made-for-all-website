/**
 * Notification System
 * Handles notification creation, retrieval, and management
 * Story 6.7: Certificate Notification & Celebration
 */

import { supabaseClient } from './supabase/client';
import { Database } from '@/types/supabase/database.types';

type Notification = Database['public']['Tables']['notifications']['Row'];
type NotificationType = Database['public']['Enums']['notification_type_enum'];

export interface CreateNotificationInput {
  userId: string;
  type: NotificationType;
  title: string;
  body?: string;
  linkUrl?: string;
}

/**
 * Create a new notification
 * Used when certificates are earned or other important events occur
 */
export async function createNotification(input: CreateNotificationInput) {
  const { data, error } = await supabaseClient
    .from('notifications')
    .insert({
      user_id: input.userId,
      notification_type: input.type,
      title: input.title,
      body: input.body,
      link_url: input.linkUrl,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating notification:', error);
    throw new Error(`Failed to create notification: ${error.message}`);
  }

  return data;
}

/**
 * Get unread notifications for a user
 */
export async function getUnreadNotifications(userId: string) {
  const { data, error } = await supabaseClient
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .is('read_at', null)
    .order('created_at', { ascending: false })
    .throwOnError();

  if (error) {
    console.error('Error fetching unread notifications:', error);
    return [];
  }

  return data as Notification[];
}

/**
 * Get all notifications for a user (paginated)
 */
export async function getNotifications(userId: string, page = 1, pageSize = 20) {
  const offset = (page - 1) * pageSize;

  const { data, error, count } = await supabaseClient
    .from('notifications')
    .select('*', { count: 'exact' })
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .range(offset, offset + pageSize - 1);

  if (error) {
    console.error('Error fetching notifications:', error);
    return { notifications: [], total: 0 };
  }

  return {
    notifications: data as Notification[],
    total: count || 0,
  };
}

/**
 * Mark a notification as read
 */
export async function markNotificationAsRead(notificationId: string) {
  const { data, error } = await supabaseClient
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('id', notificationId)
    .select()
    .single();

  if (error) {
    console.error('Error marking notification as read:', error);
    throw new Error(`Failed to mark notification as read: ${error.message}`);
  }

  return data;
}

/**
 * Mark all notifications as read for a user
 */
export async function markAllNotificationsAsRead(userId: string) {
  const { error } = await supabaseClient.rpc('mark_all_notifications_read', {
    p_user_id: userId,
  });

  if (error) {
    console.error('Error marking all notifications as read:', error);
    throw new Error(`Failed to mark notifications as read: ${error.message}`);
  }
}

/**
 * Get unread notification count
 */
export async function getUnreadNotificationCount(userId: string): Promise<number> {
  const { data, error } = await supabaseClient.rpc('get_unread_notification_count', {
    p_user_id: userId,
  });

  if (error) {
    console.error('Error getting unread count:', error);
    return 0;
  }

  return data || 0;
}

/**
 * Create a certificate earned notification
 * Story 6.7: Called when a certificate is generated
 */
export async function notifyCertificateEarned(
  userId: string,
  certificateId: string,
  courseTitle: string
) {
  return createNotification({
    userId,
    type: 'certificate_earned',
    title: `Certificate Earned: ${courseTitle}`,
    body: `Congratulations! You've completed ${courseTitle} and earned your certificate.`,
    linkUrl: `/my-learning/certificates/${certificateId}`,
  });
}

/**
 * Get notification preferences for a user
 */
export async function getNotificationPreferences(userId: string) {
  const { data, error } = await supabaseClient
    .from('notification_preferences')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error) {
    // Create default preferences if they don't exist
    if (error.code === 'PGRST116') {
      return createNotificationPreferences(userId);
    }
    console.error('Error fetching notification preferences:', error);
    return null;
  }

  return data;
}

/**
 * Create default notification preferences for a user
 */
async function createNotificationPreferences(userId: string) {
  const { data, error } = await supabaseClient
    .from('notification_preferences')
    .insert({
      user_id: userId,
      email_enabled: true,
      certificate_earned: true,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating notification preferences:', error);
    return null;
  }

  return data;
}

/**
 * Update notification preferences
 */
export async function updateNotificationPreferences(
  userId: string,
  preferences: {
    emailEnabled?: boolean;
    pushEnabled?: boolean;
    assessmentResults?: boolean;
    certificateEarned?: boolean;
    childActivity?: boolean;
    teacherMessages?: boolean;
  }
) {
  const updateData: Record<string, any> = {};

  if (preferences.emailEnabled !== undefined) {
    updateData.email_enabled = preferences.emailEnabled;
  }
  if (preferences.pushEnabled !== undefined) {
    updateData.push_enabled = preferences.pushEnabled;
  }
  if (preferences.assessmentResults !== undefined) {
    updateData.assessment_results = preferences.assessmentResults;
  }
  if (preferences.certificateEarned !== undefined) {
    updateData.certificate_earned = preferences.certificateEarned;
  }
  if (preferences.childActivity !== undefined) {
    updateData.child_activity = preferences.childActivity;
  }
  if (preferences.teacherMessages !== undefined) {
    updateData.teacher_messages = preferences.teacherMessages;
  }

  const { data, error } = await supabaseClient
    .from('notification_preferences')
    .update(updateData)
    .eq('user_id', userId)
    .select()
    .single();

  if (error) {
    console.error('Error updating notification preferences:', error);
    throw new Error(`Failed to update preferences: ${error.message}`);
  }

  return data;
}
