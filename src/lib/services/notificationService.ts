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

export type NotificationType = 
  | 'certificate_earned' 
  | 'assessment_graded' 
  | 'course_completed' 
  | 'child_activity' 
  | 'question_posted' 
  | 'stage_advanced' 
  | 'reminder'
  | 'teacher_message' // Keep for legacy/internal
  | 'system'
  | 'question_reply' 
  | 'reply_helpful' 
  | 'question_upvote' 
  | 'content_moderated';

export interface NotificationPayload {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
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
      console.log(`Creating default notification preferences for user ${userId}`);
      // Create defaults
      await supabase.from('notification_preferences').insert({
        user_id: userId,
        email_notifications: true,
        assessment_results: true,
        certificate_earned: true,
        child_activity: true,
        teacher_messages: true,
      });
      return true; // Default is ON
    }

    if (!preferences) {
      console.warn(`No notification preferences found for user ${userId}, defaulting to true`);
      return true; 
    }

    if (!preferences.email_notifications) {
      console.log(`Email notifications disabled for user ${userId}`);
      return false;
    }

    // Check specific types
    switch (type) {
      case 'assessment_graded':
        return !!preferences.assessment_results;
      case 'certificate_earned':
        return !!preferences.certificate_earned;
      case 'child_activity':
        return !!preferences.child_activity;
      case 'teacher_message':
        return !!preferences.teacher_messages;
      case 'question_reply':
      case 'reply_helpful':
      case 'question_upvote':
      case 'content_moderated':
        return !!preferences.qa_notifications;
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
    // Story 9.8 Schema Alignment:
    // The database may still have old column names if migration 20260317150000 hasn't been applied.
    // We try the NEW schema first, then fallback to OLD schema if it fails.
    
    // Attempt 1: New Schema (type, message, link, read)
    const { data: newData, error: newError } = await supabase
      .from('notifications')
      .insert({
        user_id: payload.userId,
        type: payload.type,
        title: payload.title,
        message: payload.message,
        link: payload.link || null,
        read: false
      })
      .select('id')
      .single();

    if (!newError) {
      console.log(`Notification created (New Schema) ID: ${newData?.id} for user ${payload.userId}`);
      
      if (payload.sendEmail) {
        const allowed = await shouldSendEmail(payload.userId, payload.type);
        if (allowed) {
          await sendEmailNotification(payload);
        }
      }
      return newData?.id || null;
    }

    // Attempt 2: Old Schema fallback (notification_type, body, link_url, read_at)
    // We fall back if NEW columns are missing OR if Attempt 1 failed for any reason that might be schema-related
    console.log(`New schema insert failed (${newError.code}): ${newError.message}. Trying old schema fallback...`);
    
    // Type Fallback: If 'assessment_graded' or other new types are not in the DB enum yet, 
    // we use legacy naming conventions.
    // Migration 20251211 used 'assessment_result'. Migration 20260317 adds 'assessment_graded'.
    let legacyType: string = payload.type;
    
    if (payload.type === 'assessment_graded') {
      // Try 'assessment_result' first as it was the original Epic 9 name
      legacyType = 'assessment_result';
    } else if (['course_completed', 'stage_advanced'].includes(payload.type)) {
      legacyType = 'certificate_earned'; // Nearest match for old schema
    } else if (payload.type === 'reminder') {
      legacyType = 'system'; // Old schema used 'system' for reminders
    }

    const { data: oldData, error: oldError } = await supabase
      .from('notifications')
      .insert({
        user_id: payload.userId,
        notification_type: legacyType,
        title: payload.title,
        body: payload.message,
        link_url: payload.link || null,
        read_at: null // In old schema, read_at IS NULL means unread
      })
      .select('id')
      .single();

    if (!oldError) {
      console.log(`Notification created (Old Schema fallback with type ${legacyType}) ID: ${oldData?.id} for user ${payload.userId}`);
      if (payload.sendEmail) {
        const allowed = await shouldSendEmail(payload.userId, payload.type);
        if (allowed) {
          await sendEmailNotification(payload);
        }
      }
      return oldData?.id || null;
    }

    console.error('Failed to insert notification into database (both schemas failed):', {
      newError,
      oldError
    });
    return null;
  } catch (error) {
    console.error('Unexpected error in createNotification:', error);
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
  link: string
): Promise<string | null> {
  return createNotification({
    userId,
    type: 'assessment_graded',
    title: `Assessment Graded: ${assessmentTitle}`,
    message: `Your ${assessmentTitle} has been graded. Score: ${score}%`,
    link,
    sendEmail: true,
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
  link: string
): Promise<string | null> {
  return createNotification({
    userId,
    type: 'certificate_earned',
    title: `Certificate Earned: ${courseTitle}`,
    message: `Congratulations! You've earned your ${courseTitle} certificate.`,
    link,
    sendEmail: true,
  });
}

/**
 * Create notification for course completion (Student FR107)
 *
 * @param userId - Student user ID
 * @param courseTitle - Course title
 * @param link - Link to course
 * @returns Created notification ID
 */
export async function notifyCourseCompleted(
  userId: string,
  courseTitle: string,
  link: string
): Promise<string | null> {
  return createNotification({
    userId,
    type: 'course_completed',
    title: 'Course Completed!',
    message: `Congratulations! You've successfully completed "${courseTitle}".`,
    link,
    sendEmail: true,
  });
}

/**
 * Create notification for stage advanced (Student FR107)
 *
 * @param userId - Student user ID
 * @param newStage - New Dreyfus stage
 * @param link - Link to profile/dashboard
 * @returns Created notification ID
 */
export async function notifyStageAdvanced(
  userId: string,
  newStage: string,
  link: string
): Promise<string | null> {
  return createNotification({
    userId,
    type: 'stage_advanced',
    title: 'Stage Advanced',
    message: `You've advanced to ${newStage}! Keep up the great work.`,
    link,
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
    type: 'reminder',
    title: 'Continue Your Learning',
    message: "You haven't logged in for 7 days. Continue your learning journey!",
    sendEmail: false,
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
  link: string
): Promise<string | null> {
  return createNotification({
    userId: parentUserId,
    type: 'child_activity',
    title: `${childName} Activity`,
    message: activity,
    link,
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
  link: string
): Promise<string | null> {
  return createNotification({
    userId: parentUserId,
    type: 'course_completed',
    title: 'Course Completed',
    message: `Your child ${childName} completed ${courseTitle}!`,
    link,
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
  link: string
): Promise<string | null> {
  return createNotification({
    userId: parentUserId,
    type: 'certificate_earned',
    title: 'Child Certificate Earned',
    message: `Your child ${childName} earned a certificate for ${courseTitle}!`,
    link,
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
  link: string
): Promise<string | null> {
  return createNotification({
    userId: parentUserId,
    type: 'stage_advanced',
    title: 'Child Stage Advanced',
    message: `Your child ${childName} advanced to ${newStage}!`,
    link,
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
  link: string
): Promise<string | null> {
  return createNotification({
    userId: teacherId,
    type: 'question_posted',
    title: 'Question Review Needed',
    message: `A new question in ${courseTitle} requires your review.`,
    link,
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
  link: string
): Promise<string | null> {
  return createNotification({
    userId: teacherId,
    type: 'reminder',
    title: 'Assessments Pending Review',
    message: `You have ${count} assessment(s) waiting for review.`,
    link,
    sendEmail: true,
  });
}

/**
 * Identify and notify relevant teachers when an assessment is submitted
 * FR108 Alignment
 */
export async function notifyRelevantTeachersOfSubmission(
  studentId: string,
  courseId: string,
  assessmentTitle: string
): Promise<void> {
  try {
    const supabase = createAdminClient();
    
    // 1. Find teachers of classes this student is in where this course is shared
    const { data: sharedTeachers } = await supabase
      .from('teacher_shared_courses')
      .select('shared_by, class_id, teacher_class_students!inner(student_id)')
      .eq('course_id', courseId)
      .eq('teacher_class_students.student_id', studentId)
      .is('deleted_at', null);

    // 2. Find course creator (if they are a teacher)
    const { data: course } = await supabase
      .from('courses')
      .select('created_by')
      .eq('id', courseId)
      .single();

    const teacherIds = new Set<string>();
    
    if (sharedTeachers) {
      sharedTeachers.forEach(s => teacherIds.add(s.shared_by));
    }
    
    if (course?.created_by) {
      teacherIds.add(course.created_by);
    }

    // 3. Trigger notification for each unique teacher
    if (teacherIds.size > 0) {
      console.log(`[Notification] Notifying ${teacherIds.size} teachers about submission of "${assessmentTitle}"`);
      await Promise.all(
        Array.from(teacherIds).map(tId => 
          notifyAssessmentsPending(tId, 1, '/teacher/grading-queue')
        )
      );
    }
  } catch (error) {
    console.error('Error in notifyRelevantTeachersOfSubmission:', error);
  }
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
  link: string
): Promise<string | null> {
  return createNotification({
    userId: teacherId,
    type: 'reminder',
    title: 'Student At Risk',
    message: `${studentName} has been inactive for 7 days.`,
    link,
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
      to: payload.userId,
      subject: payload.title,
      content: {
        title: payload.title,
        body: payload.message,
        actions: [
          { text: "View Details", url: payload.link },
        ]
      }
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
/**
 * Mark a notification as read
 *
 * @param notificationId - Notification ID
 * @returns Updated notification record or null
 */
export async function markNotificationAsRead(notificationId: string): Promise<any | null> {
  const supabase = createAdminClient();
  try {
    const { data, error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', notificationId)
      .select()
      .single();

    if (error) {
      console.error('Failed to mark notification as read:', error);
      return null;
    }

    return data;
  } catch (err) {
    console.error('Error in markNotificationAsRead:', err);
    return null;
  }
}

/**
 * Get unread notifications for a user
 *
 * @param userId - User ID
 * @returns Array of unread notifications
 */
export async function getUnreadNotifications(userId: string): Promise<any[]> {
  const supabase = createAdminClient();
  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .eq('read', false)
      .is('deleted_at', null)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Failed to fetch unread notifications:', error);
      return [];
    }

    return data || [];
  } catch (err) {
    console.error('Error in getUnreadNotifications:', err);
    return [];
  }
}

/**
 * Get unread notification count
 *
 * @param userId - User ID
 * @returns Count of unread notifications
 */
export async function getUnreadNotificationCount(userId: string): Promise<number> {
  const supabase = createAdminClient();
  try {
    const { count, error } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('read', false)
      .is('deleted_at', null);

    if (error) {
      console.error('Failed to get unread count:', error);
      return 0;
    }

    return count || 0;
  } catch (err) {
    console.error('Error in getUnreadNotificationCount:', err);
    return 0;
  }
}

/**
 * Get notification preferences for a user
 *
 * @param userId - User ID
 * @returns Notification preferences or null
 */
export async function getNotificationPreferences(userId: string): Promise<any | null> {
  const supabase = createAdminClient();
  try {
    const { data, error } = await supabase
      .from('notification_preferences')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      console.error('Failed to get notification preferences:', error);
      return null;
    }

    return data;
  } catch (err) {
    console.error('Error in getNotificationPreferences:', err);
    return null;
  }
}

/**
 * Update notification preferences for a user
 *
 * @param userId - User ID
 * @param preferences - Partial preferences to update
 * @returns Updated preferences or null
 */
export async function updateNotificationPreferences(
  userId: string,
  preferences: any
): Promise<any | null> {
  const supabase = createAdminClient();
  try {
    // Map camelCase to snake_case for common fields if they exist
    const mappedPrefs: any = { ...preferences };
    if (preferences.emailEnabled !== undefined) mappedPrefs.email_enabled = preferences.emailEnabled;
    if (preferences.assessmentResults !== undefined) mappedPrefs.assessment_results = preferences.assessmentResults;
    if (preferences.certificateEarned !== undefined) mappedPrefs.certificate_earned = preferences.certificateEarned;
    if (preferences.stageAdvancement !== undefined) mappedPrefs.stage_advancement = preferences.stageAdvancement;
    if (preferences.childActivityUpdates !== undefined) mappedPrefs.child_activity_updates = preferences.childActivityUpdates;
    if (preferences.qaNotifications !== undefined) mappedPrefs.qa_notifications = preferences.qaNotifications;

    const { data, error } = await supabase
      .from('notification_preferences')
      .upsert({
        user_id: userId,
        ...mappedPrefs,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error('Failed to update notification preferences:', error);
      return null;
    }

    return data;
  } catch (err) {
    console.error('Error in updateNotificationPreferences:', err);
    return null;
  }
}

/**
 * Create notification for new reply to question (Student FR107)
 *
 * @param userId - Question author ID
 * @param questionTitle - Title of the question
 * @param replyAuthorName - Name of the user who replied
 * @param linkUrl - Link to the question
 */
export async function notifyQuestionReply(
  userId: string,
  questionTitle: string,
  replyAuthorName: string,
  linkUrl: string
): Promise<string | null> {
  return createNotification({
    userId,
    type: 'question_reply',
    title: 'New Reply to Your Question',
    message: `${replyAuthorName} replied to "${truncateText(questionTitle, 50)}"`,
    link: linkUrl,
    sendEmail: true,
  });
}

/**
 * Create notification for reply marked helpful (Student FR107)
 *
 * @param userId - Reply author ID
 * @param questionTitle - Title of the question
 * @param linkUrl - Link to the question
 */
export async function notifyReplyHelpful(
  userId: string,
  questionTitle: string,
  linkUrl: string
): Promise<string | null> {
  return createNotification({
    userId,
    type: 'reply_helpful',
    title: 'Your Reply Was Marked Helpful!',
    message: `Your reply to "${truncateText(questionTitle, 50)}" was marked as helpful.`,
    link: linkUrl,
    sendEmail: true,
  });
}

/**
 * Create notification for question upvote milestone (Student FR107)
 *
 * @param userId - Question author ID
 * @param questionTitle - Title of the question
 * @param upvoteCount - New upvote count
 * @param linkUrl - Link to the question
 */
export async function notifyQuestionUpvote(
  userId: string,
  questionTitle: string,
  upvoteCount: number,
  linkUrl: string
): Promise<string | null> {
  // Only notify on milestones
  if (![5, 10, 25, 50, 100].includes(upvoteCount)) {
    return null;
  }

  // Milestone messages as per Story 7.9
  let title = `Your Question has ${upvoteCount} Upvotes!`;
  let body = `Congratulations! Your question "${truncateText(questionTitle, 50)}" is popular.`;

  if (upvoteCount === 5) {
    title = 'Your question has 5 upvotes! 👍';
    body = `Your question "${truncateText(questionTitle, 50)}" is gaining traction!`;
  } else if (upvoteCount === 10) {
    title = 'Popular question! 10 upvotes';
    body = `Great job! Your question "${truncateText(questionTitle, 50)}" has reached 10 upvotes.`;
  }

  return createNotification({
    userId,
    type: 'question_upvote',
    title,
    message: body,
    link: linkUrl,
    sendEmail: false,
  });
}

/**
 * Create notification for content approved (Student FR107)
 *
 * @param userId - Content author ID
 * @param contentType - Type of content (question/reply)
 * @param linkUrl - Link to the content
 */
export async function notifyContentApproved(
  userId: string,
  contentType: string,
  linkUrl: string
): Promise<string | null> {
  return createNotification({
    userId,
    type: 'content_moderated',
    title: 'Content Approved',
    message: `Your ${contentType} has been approved and is now visible.`,
    link: linkUrl,
    sendEmail: true,
  });
}

/**
 * Create notification for content rejected (Student FR107)
 *
 * @param userId - Content author ID
 * @param contentType - Type of content (question/reply)
 * @param reason - Rejection reason
 * @param linkUrl - Link to Q&A section
 */
export async function notifyContentRejected(
  userId: string,
  contentType: string,
  reason: string,
  linkUrl: string
): Promise<string | null> {
  return createNotification({
    userId,
    type: 'content_moderated',
    title: 'Content Not Approved',
    message: `Your ${contentType} was not approved. Reason: ${reason}`,
    link: linkUrl,
    sendEmail: true,
  });
}

/**
 * Create notification for content removed (Student FR107)
 *
 * @param userId - Content author ID
 * @param contentType - Type of content (question/reply)
 * @param linkUrl - Link to Q&A section
 */
export async function notifyContentRemoved(
  userId: string,
  contentType: string,
  linkUrl: string
): Promise<string | null> {
  return createNotification({
    userId,
    type: 'content_moderated',
    title: 'Content Removed',
    message: `Your ${contentType} was removed due to community flags.`,
    link: linkUrl,
    sendEmail: true,
  });
}

/**
 * Create notification for content flagged (Moderator/Teacher)
 *
 * @param moderatorIds - List of moderator user IDs
 * @param contentType - Type of content (question/reply)
 * @param linkUrl - Link to moderation queue
 */
export async function notifyContentFlagged(
  moderatorIds: string[],
  contentType: string,
  linkUrl: string
): Promise<void> {
  // Create notification for each moderator
  // In a real app, this might go to a shared inbox or specific role
  // For now, we iterate
  await Promise.all(
    moderatorIds.map((userId) =>
      createNotification({
        userId,
        type: 'reminder',
        title: 'Content Flagged for Review',
        message: `A ${contentType} has been flagged by users and requires moderation.`,
        link: linkUrl,
        sendEmail: true,
      })
    )
  );
}

/**
 * Create notification for teacher message (Student FR107)
 * 
 * @param studentId - Student user ID
 * @param teacherName - Name of the teacher sending the message
 * @param subject - Message subject
 * @param message - Message body
 * @param linkUrl - Optional link to conversation/inbox
 */
export async function sendTeacherMessage(
  studentId: string,
  teacherName: string,
  subject: string,
  message: string,
  linkUrl?: string
): Promise<string | null> {
  return createNotification({
    userId: studentId,
    type: 'teacher_message',
    title: subject,
    message: message,
    link: linkUrl || undefined,
    sendEmail: true, // Teachers messages usually high priority
  });
}

function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + '...';
}

export async function notifyParentsOfChildMilestone(
  childId: string,
  milestoneType: 'course_completed' | 'certificate_earned' | 'stage_advanced',
  data: {
    courseTitle?: string;
    newStage?: string;
    link: string;
    childName?: string;
  }
): Promise<void> {
  try {
    const adminSupabase = createAdminClient();

    // 1. Fetch child details if name is missing
    let childName = data.childName;
    if (!childName) {
      const { data: profile } = await adminSupabase
        .from('profiles')
        .select('full_name')
        .eq('id', childId)
        .single();
      childName = profile?.full_name || 'Student';
    }

    // 2. Check if student is < 18 (Parent links are for minors)
    const { data: studentData } = await adminSupabase
      .from('students')
      .select('age_group')
      .eq('id', childId)
      .single();

    if (studentData && (studentData.age_group === '10-13' || studentData.age_group === '14-17')) {
      // 3. Find active parent links
      const { data: parentLinks } = await adminSupabase
        .from('parent_child_links')
        .select('parent_id')
        .eq('child_id', childId)
        .eq('status', 'active')
        .is('deleted_at', null);

      if (parentLinks && parentLinks.length > 0) {
        const notifications = parentLinks.map(async (link) => {
          switch (milestoneType) {
            case 'course_completed':
              return notifyChildCourseCompleted(
                link.parent_id,
                childName!,
                data.courseTitle || 'Course',
                data.link || `/dashboard/parent?childId=${childId}`
              );
            case 'certificate_earned':
              return notifyChildCertificateEarned(
                link.parent_id,
                childName!,
                data.courseTitle || 'Course',
                data.link || `/my-learning/certificates`
              );
            case 'stage_advanced':
              return notifyChildStageAdvanced(
                link.parent_id,
                childName!,
                data.newStage || 'Next',
                data.link || `/dashboard/parent?childId=${childId}`
              );
          }
        });

        await Promise.all(notifications);
      }
    }
  } catch (error) {
    console.error(`[Notification Service] Failed to notify parents of ${milestoneType}:`, error);
  }
}

