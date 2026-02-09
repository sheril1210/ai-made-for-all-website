/**
 * Notification Service
 *
 * Server-side service for creating notifications across the platform.
 * Triggered by various platform events (assessments graded, certificates earned, etc.)
 *
 * Features:
 * - Create notifications based on event type and user role
 * - Email notification support for high-priority events
 * - Template-based message generation
 *
 * @see Story 9.8: Notification System for Activity Alerts
 */

import { createAdminClient } from '@/lib/supabase/server';

export type NotificationType = 'assessment_result' | 'certificate_earned' | 'child_activity' | 'teacher_message' | 'system';

export interface NotificationPayload {
  userId: string;
  type: NotificationType;
  title: string;
  body?: string;
  linkUrl?: string;
  sendEmail?: boolean;
}

/**
 * Check if email should be sent based on user preferences
 */
async function shouldSendEmail(userId: string, type: NotificationType): Promise<boolean> {
  const supabase = createAdminClient();
  try {
    const { data: preferences, error } = await supabase
      .from('notification_preferences')
      .select('*')
      .eq('user_id', userId)
      .single();

    // If no preferences record exists, default to TRUE for important notifications
    if (error && error.code === 'PGRST116') {
      // Create defaults
      await supabase.from('notification_preferences').insert({
        user_id: userId,
        email_enabled: true,
        assessment_results: true,
        certificate_earned: true,
        child_activity: true,
        teacher_messages: true,
      });
      return true; // Default is ON
    }

    if (!preferences) return true; // Fallback default

    if (!preferences.email_enabled) return false;

    // Check specific types
    switch (type) {
      case 'assessment_result':
        return !!preferences.assessment_results;
      case 'certificate_earned':
        return !!preferences.certificate_earned;
      case 'child_activity':
        return !!preferences.child_activity;
      case 'teacher_message':
        return !!preferences.teacher_messages;
      default:
        return true;
    }
  } catch (err) {
    console.error('Error checking notification preferences:', err);
    return true; // Fail safe to sending important info
  }
}

/**
 * Create a notification for a user
 *
 * @param payload - Notification payload
 * @returns Created notification ID or null
 */
export async function createNotification(payload: NotificationPayload): Promise<string | null> {
  const supabase = createAdminClient();
  try {
    const { data, error } = await supabase
      .from('notifications')
      .insert({
        user_id: payload.userId,
        notification_type: payload.type,
        title: payload.title,
        body: payload.body || null,
        link_url: payload.linkUrl || null,
      })
      .select('id')
      .single();

    if (error) {
      console.error('Failed to create notification:', error);
      return null;
    }

    // Send email if requested AND allowed by preferences
    if (payload.sendEmail) {
      const allowed = await shouldSendEmail(payload.userId, payload.type);
      if (allowed) {
        await sendEmailNotification(payload);
      }
    }

    return data?.id || null;
  } catch (error) {
    console.error('Error creating notification:', error);
    return null;
  }
}

/**
 * Create notification for assessment graded (Student FR107)
 *
 * @param userId - Student user ID
 * @param assessmentTitle - Assessment title
 * @param score - Assessment score (percentage)
 * @param passed - Whether the student passed
 * @param linkUrl - Link to assessment results
 * @returns Created notification ID
 */
export async function notifyAssessmentGraded(
  userId: string,
  assessmentTitle: string,
  score: number,
  passed: boolean,
  linkUrl: string
): Promise<string | null> {
  return createNotification({
    userId,
    type: 'assessment_result',
    title: `Assessment Graded: ${assessmentTitle}`,
    body: `Your score: ${score}% - ${passed ? 'Passed' : 'Failed'}`,
    linkUrl,
    sendEmail: true, // High-priority assumption, filtered by createNotification
  });
}

/**
 * Create notification for certificate earned (Student FR107)
 *
 * @param userId - Student user ID
 * @param courseTitle - Course title
 * @param linkUrl - Link to certificate
 * @returns Created notification ID
 */
export async function notifyCertificateEarned(
  userId: string,
  courseTitle: string,
  linkUrl: string
): Promise<string | null> {
  return createNotification({
    userId,
    type: 'certificate_earned',
    title: 'Certificate Earned',
    body: `Congratulations! You've earned your ${courseTitle} certificate.`,
    linkUrl,
    sendEmail: true, // High-priority notification
  });
}

/**
 * Create notification for stage advanced (Student FR107)
 *
 * @param userId - Student user ID
 * @param newStage - New Dreyfus stage
 * @param linkUrl - Link to profile/dashboard
 * @returns Created notification ID
 */
export async function notifyStageAdvanced(
  userId: string,
  newStage: string,
  linkUrl: string
): Promise<string | null> {
  return createNotification({
    userId,
    type: 'assessment_result',
    title: 'Stage Advanced',
    body: `You've advanced to ${newStage}! Keep up the great work.`,
    linkUrl,
    sendEmail: true,
  });
}

/**
 * Create notification for course reminder (Student FR107)
 *
 * @param userId - Student user ID
 * @returns Created notification ID
 */
export async function notifyCourseReminder(userId: string): Promise<string | null> {
  return createNotification({
    userId,
    type: 'system',
    title: 'Continue Your Learning',
    body: "You haven't logged in for 7 days. Continue your learning journey!",
    sendEmail: false, // Low-priority - in-app only
  });
}

/**
 * Create notification for child activity (Parent FR106)
 *
 * @param parentUserId - Parent user ID
 * @param childName - Child's name
 * @param activity - Activity description
 * @param linkUrl - Link to child's profile
 * @returns Created notification ID
 */
export async function notifyChildActivity(
  parentUserId: string,
  childName: string,
  activity: string,
  linkUrl: string
): Promise<string | null> {
  return createNotification({
    userId: parentUserId,
    type: 'child_activity',
    title: `${childName} Activity`,
    body: activity,
    linkUrl,
    sendEmail: false,
  });
}

/**
 * Create notification for child completed course (Parent FR106)
 *
 * @param parentUserId - Parent user ID
 * @param childName - Child's name
 * @param courseTitle - Course title
 * @param linkUrl - Link to course
 * @returns Created notification ID
 */
export async function notifyChildCourseCompleted(
  parentUserId: string,
  childName: string,
  courseTitle: string,
  linkUrl: string
): Promise<string | null> {
  return createNotification({
    userId: parentUserId,
    type: 'child_activity',
    title: 'Course Completed',
    body: `Your child ${childName} completed ${courseTitle}!`,
    linkUrl,
    sendEmail: true,
  });
}

/**
 * Create notification for child earned certificate (Parent FR106)
 *
 * @param parentUserId - Parent user ID
 * @param childName - Child's name
 * @param courseTitle - Course title
 * @param linkUrl - Link to certificate
 * @returns Created notification ID
 */
export async function notifyChildCertificateEarned(
  parentUserId: string,
  childName: string,
  courseTitle: string,
  linkUrl: string
): Promise<string | null> {
  return createNotification({
    userId: parentUserId,
    type: 'certificate_earned',
    title: 'Child Certificate Earned',
    body: `Your child ${childName} earned a certificate for ${courseTitle}!`,
    linkUrl,
    sendEmail: true,
  });
}

/**
 * Create notification for child stage advanced (Parent FR106)
 *
 * @param parentUserId - Parent user ID
 * @param childName - Child's name
 * @param newStage - New Dreyfus stage
 * @param linkUrl - Link to child's profile
 * @returns Created notification ID
 */
export async function notifyChildStageAdvanced(
  parentUserId: string,
  childName: string,
  newStage: string,
  linkUrl: string
): Promise<string | null> {
  return createNotification({
    userId: parentUserId,
    type: 'child_activity',
    title: 'Child Stage Advanced',
    body: `Your child ${childName} advanced to ${newStage}!`,
    linkUrl,
    sendEmail: true,
  });
}

/**
 * Create notification for question requires moderation (Teacher FR108)
 *
 * @param teacherId - Teacher user ID
 * @param courseTitle - Course title
 * @param linkUrl - Link to moderation queue
 * @returns Created notification ID
 */
export async function notifyQuestionModeration(
  teacherId: string,
  courseTitle: string,
  linkUrl: string
): Promise<string | null> {
  return createNotification({
    userId: teacherId,
    type: 'teacher_message',
    title: 'Question Review Needed',
    body: `A new question in ${courseTitle} requires your review.`,
    linkUrl,
    sendEmail: true,
  });
}

/**
 * Create notification for assessments pending grading (Teacher FR108)
 *
 * @param teacherId - Teacher user ID
 * @param count - Number of assessments pending
 * @param linkUrl - Link to grading queue
 * @returns Created notification ID
 */
export async function notifyAssessmentsPending(
  teacherId: string,
  count: number,
  linkUrl: string
): Promise<string | null> {
  return createNotification({
    userId: teacherId,
    type: 'teacher_message',
    title: 'Assessments Pending Review',
    body: `You have ${count} assessments waiting for review.`,
    linkUrl,
    sendEmail: true,
  });
}

/**
 * Create notification for student at risk (Teacher FR108)
 *
 * @param teacherId - Teacher user ID
 * @param studentName - Student name
 * @param linkUrl - Link to student profile
 * @returns Created notification ID
 */
export async function notifyStudentAtRisk(
  teacherId: string,
  studentName: string,
  linkUrl: string
): Promise<string | null> {
  return createNotification({
    userId: teacherId,
    type: 'teacher_message',
    title: 'Student At Risk',
    body: `${studentName} has been inactive for 7 days.`,
    linkUrl,
    sendEmail: true,
  });
}

/**
 * Send email notification (stub for email service integration)
 *
 * In production, integrate with SendGrid, Resend, or similar
 *
 * @param payload - Notification payload
 */
async function sendEmailNotification(payload: NotificationPayload): Promise<void> {
  try {
    // TODO: Integrate with email service (SendGrid, Resend, etc.)
    // For now, this is a stub that logs the email
    console.log('Email notification would be sent:', {
      userId: payload.userId,
      type: payload.type,
      title: payload.title,
      body: payload.body,
    });

    // Example implementation with Resend:
    // const response = await fetch('https://api.resend.com/emails', {
    //   method: 'POST',
    //   headers: {
    //     'Content-Type': 'application/json',
    //     Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
    //   },
    //   body: JSON.stringify({
    //     from: 'notifications@ai-made-for-all.com',
    //     to: userEmail,
    //     subject: payload.title,
    //     html: `<p>${payload.body}</p>`,
    //   }),
    // });
  } catch (error) {
    console.error('Failed to send email notification:', error);
  }
}
