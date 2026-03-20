/**
 * Supabase Q&A Service Functions
 * Epic 7: Course-Level Q&A & Peer Learning
 */

import { createClient } from '@/lib/supabase/client';
import type {
  QAQuestion,
  QAReply,
  QAVote,
  QAFlag,
  ModerationLog,
  PostQuestionRequest,
  PostReplyRequest,
  FlagContentRequest,
  ModerateContentRequest,
  QASearchParams,
  QAModerationStats,
  ModeratorPerformance,
  ParentQAActivity,
} from '@/types/qa';
import { sanitizeQAContent, checkRateLimit } from '@/lib/sanitization';
import {
  notifyQuestionReply,
  notifyReplyHelpful,
  notifyQuestionUpvote,
  notifyContentFlagged,
  notifyContentApproved,
  notifyContentRejected,
  notifyContentRemoved,
} from '@/lib/services/notificationService';

const supabase = createClient();

/**
 * Story 7.2: Post a new question
 */
export async function postQuestion(
  data: PostQuestionRequest,
  userAge: number
): Promise<{ success: boolean; data?: QAQuestion; error?: string }> {
  try {
    // Get current user
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;
    if (!user) {
      return { success: false, error: 'Not authenticated' };
    }

    // Check rate limit
    const rateLimit = checkRateLimit(user.id, 'question');
    if (!rateLimit.allowed) {
      return {
        success: false,
        error: `You're posting too quickly. Please wait ${rateLimit.remainingTime} minutes.`,
      };
    }

    // Validate title
    if (!data.title || data.title.length > 200) {
      return { success: false, error: 'Title must be between 1-200 characters' };
    }

    // Sanitize content
    const sanitized = sanitizeQAContent(data.body, userAge, 2000);
    if (!sanitized.isValid) {
      return { success: false, error: sanitized.errors.join('. ') };
    }

    // Insert question
    const { data: question, error } = await supabase
      .from('qa_questions')
      .insert({
        course_id: data.course_id,
        module_id: data.module_id,
        user_id: user.id,
        title: data.title.trim(),
        body: sanitized.sanitized,
        status: 'pending_moderation',
      })
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    // TODO Story 7.9: Send notification to teachers
    // await notifyTeachers(data.course_id, question.id);

    return { success: true, data: question };
  } catch (error) {
    return { success: false, error: 'Failed to post question' };
  }
}

/**
 * Story 7.2: Post a reply to a question
 */
export async function postReply(
  data: PostReplyRequest,
  userAge: number
): Promise<{ success: boolean; data?: QAReply; error?: string }> {
  try {
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;
    if (!user) {
      return { success: false, error: 'Not authenticated' };
    }

    // Check rate limit
    const rateLimit = checkRateLimit(user.id, 'reply');
    if (!rateLimit.allowed) {
      return {
        success: false,
        error: `You're posting too quickly. Please wait ${rateLimit.remainingTime} minutes.`,
      };
    }

    // Sanitize content
    const sanitized = sanitizeQAContent(data.body, userAge, 2000);
    if (!sanitized.isValid) {
      return { success: false, error: sanitized.errors.join('. ') };
    }

    // Insert reply
    const { data: reply, error } = await supabase
      .from('qa_replies')
      .insert({
        question_id: data.question_id,
        user_id: user.id,
        body: sanitized.sanitized,
        status: 'pending_moderation',
      })
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    // TODO Story 7.9: Send notification to question author
    // Get question details for notification
    const { data: question } = await supabase
      .from('qa_questions')
      .select('user_id, title, course_id')
      .eq('id', data.question_id)
      .single();

    if (question && question.user_id !== user.id) {
      // Get replier name
      const { data: replier } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .single();

      const linkUrl = `/courses/${question.course_id || 'unknown'}/qa/${data.question_id}`;
      await notifyQuestionReply(
        question.user_id,
        question.title,
        replier?.full_name || 'Someone',
        linkUrl
      );
    }

    // Story 7.9: Notify followers
    const { data: followers } = await supabase
      .from('qa_follows')
      .select('user_id')
      .eq('question_id', data.question_id);

    if (followers && followers.length > 0) {
      const { data: question } = await supabase
        .from('qa_questions')
        .select('user_id, title, course_id')
        .eq('id', data.question_id)
        .single();
        
      const { data: replier } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .single();

      const linkUrl = `/courses/${question?.course_id || 'unknown'}/qa/${data.question_id}`;
      
      // Notify each follower (except the author and the replier themselves)
      const followersToNotify = followers.filter(f => f.user_id !== user.id && (!question || f.user_id !== question.user_id));
      
      await Promise.all(followersToNotify.map(f => 
        notifyQuestionReply(
          f.user_id,
          question?.title || 'Question',
          replier?.full_name || 'Someone',
          linkUrl
        )
      ));
    }

    return { success: true, data: reply };
  } catch (error) {
    return { success: false, error: 'Failed to post reply' };
  }
}

/**
 * Story 7.3: Search and browse Q&A
 */
export async function searchQuestions(
  params: QASearchParams
): Promise<{ success: boolean; data?: QAQuestion[]; error?: string }> {
  try {
    let query = supabase
      .from('qa_questions')
      .select(
        `
        *,
        user:profiles!qa_questions_user_id_fkey(
          id,
          full_name,
          age
        ),
        course:courses(title),
        module:modules(title)
      `
      )
      .eq('course_id', params.course_id)
      .eq('status', 'approved')
      .is('deleted_at', null);

    // Filter
    if (params.filter === 'answered') {
      query = query.eq('is_answered', true);
    } else if (params.filter === 'unanswered') {
      query = query.eq('is_answered', false);
    }

    // Search
    if (params.search) {
      query = query.or(
        `title.ilike.%${params.search}%,body.ilike.%${params.search}%`
      );
    }

    // Sort
    switch (params.sort) {
      case 'upvoted':
        query = query.order('upvotes', { ascending: false });
        break;
      case 'replies':
        query = query.order('reply_count', { ascending: false });
        break;
      default:
        query = query.order('created_at', { ascending: false });
    }

    // Pagination
    const limit = params.limit || 20;
    const offset = params.offset || 0;
    query = query.range(offset, offset + limit - 1);

    const { data, error } = await query;

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, data: data as any };
  } catch (error) {
    return { success: false, error: 'Failed to search questions' };
  }
}

/**
 * Story 7.4: Get question with replies
 */
export async function getQuestionWithReplies(
  questionId: string
): Promise<{
  success: boolean;
  data?: { question: QAQuestion; replies: QAReply[]; reportedIds: string[] };
  error?: string;
}> {
  try {
    // Get question
    const { data: question, error: qError } = await supabase
      .from('qa_questions')
      .select(
        `
        *,
        user:profiles!qa_questions_user_id_fkey(
          id,
          full_name
        ),
        course:courses(title),
        module:modules(title)
      `
      )
      .eq('id', questionId)
      .single();

    if (qError) {
      return { success: false, error: qError.message };
    }

    // Get replies
    const { data: replies, error: rError } = await supabase
      .from('qa_replies')
      .select(
        `
        *,
        user:profiles!qa_replies_user_id_fkey(
          id,
          full_name,
          profile_roles(
            role:roles(name)
          )
        )
      `
      )
      .eq('question_id', questionId)
      .eq('status', 'approved')
      .is('deleted_at', null)
      .order('is_helpful', { ascending: false })
      .order('upvotes', { ascending: false })
      .order('created_at', { ascending: true });
    if (rError) {
      return { success: false, error: rError.message };
    }

    // Story 7.4: Check upvote state
    const userVotes: Set<string> = new Set();
    const { data: authData } = await supabase.auth.getUser();
    const userId = authData?.user?.id;

    if (userId) {
      const { data: votes } = await supabase
        .from('qa_votes')
        .select('votable_id')
        .eq('user_id', userId);
      if (votes) {
        votes.forEach(v => userVotes.add(v.votable_id));
      }
    }

    // Story 7.6: Hydrate local state for reports
    const reportedIds = new Set<string>();
    if (userId) {
      const { data: flags } = await supabase
        .from('qa_flags')
        .select('flaggable_id')
        .eq('user_id', userId)
        .is('deleted_at', null);
      if (flags) {
        flags.forEach(f => reportedIds.add(f.flaggable_id));
      }
    }

    return {
      success: true,
      data: {
        question: { ...question, hasUpvoted: userVotes.has(question.id), hasReported: reportedIds.has(question.id) } as any,
        replies: (replies || []).map(r => ({ ...r, hasUpvoted: userVotes.has(r.id), hasReported: reportedIds.has(r.id) })) as any,
        reportedIds: Array.from(reportedIds)
      },
    };
  } catch (error) {
    return { success: false, error: 'Failed to load question' };
  }
}

/**
 * Story 7.4: Upvote question or reply
 */
export async function upvoteContent(
  contentType: 'question' | 'reply',
  contentId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;
    if (!user) {
      return { success: false, error: 'Not authenticated' };
    }

    // Check if already voted
    const { data: existingVote } = await supabase
      .from('qa_votes')
      .select('id')
      .eq('user_id', user.id)
      .eq('votable_type', contentType)
      .eq('votable_id', contentId)
      .single();

    if (existingVote) {
      return { success: false, error: 'You already upvoted this' };
    }

    // Insert vote
    const { error: voteError } = await supabase.from('qa_votes').insert({
      user_id: user.id,
      votable_type: contentType,
      votable_id: contentId,
    });

    if (voteError) {
      return { success: false, error: voteError.message };
    }

    // Increment upvote count (using database function)
    const { error: funcError } = await supabase.rpc('increment_upvote', {
      p_votable_type: contentType,
      p_votable_id: contentId,
    });

    if (contentType === 'question') {
      const { data: question } = await supabase
        .from('qa_questions')
        .select('user_id, title, upvotes, course_id')
        .eq('id', contentId)
        .single();

      if (question && question.user_id !== user.id) {
        const linkUrl = `/courses/${question.course_id}/qa/${contentId}`;
        await notifyQuestionUpvote(
          question.user_id,
          question.title,
          (question.upvotes || 0) + 1, // Optimistic count
          linkUrl
        );
      }
    }

    if (funcError) {
      return { success: false, error: funcError.message };
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to upvote' };
  }
}

/**
 * Story 7.4: Mark reply as helpful
 */
export async function markReplyHelpful(
  replyId: string,
  questionId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;
    if (!user) {
      return { success: false, error: 'Not authenticated' };
    }

    // Verify user is question author or teacher
    const { data: question } = await supabase
      .from('qa_questions')
      .select('user_id, title, course_id')
      .eq('id', questionId)
      .single();

    const { data: userRoles } = await supabase
      .from('profile_roles')
      .select('role:roles(name)')
      .eq('user_id', user.id)
      .is('deleted_at', null);

    const isTeacher = userRoles?.some((r: any) =>
      ['teacher', 'admin'].includes(r.role?.name)
    );
    const isAuthor = question?.user_id === user.id;

    if (!isTeacher && !isAuthor) {
      return { success: false, error: 'Not authorized' };
    }

    // Mark reply as helpful
    const { error: replyError } = await supabase
      .from('qa_replies')
      .update({ is_helpful: true })
      .eq('id', replyId);

    if (replyError) {
      return { success: false, error: replyError.message };
    }

    // Mark question as answered
    const { error: questionError } = await supabase
      .from('qa_questions')
      .update({ is_answered: true })
      .eq('id', questionId);

    if (questionError) {
      return { success: false, error: questionError.message };
    }

    // TODO Story 7.9: Notify reply author
    const { data: reply } = await supabase
      .from('qa_replies')
      .select('user_id')
      .eq('id', replyId)
      .single();

    if (reply && reply.user_id !== user.id) {
      const linkUrl = `/courses/${question?.course_id || 'unknown'}/qa/${questionId}`;
      await notifyReplyHelpful(
        reply.user_id,
        question?.title || 'Unknown Question',
        linkUrl
      );
    }

    return { success: true };
  } catch (error) {
    console.error('Error in markReplyHelpful:', error);
    return { success: false, error: 'Failed to mark as helpful' };
  }
}

/**
 * Story 7.6: Flag content for moderation
 */
export async function flagContent(
  data: FlagContentRequest
): Promise<{ success: boolean; error?: string }> {
  try {
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;
    if (!user) {
      return { success: false, error: 'Not authenticated' };
    }

    // Check if already flagged
    const { data: existingFlag } = await supabase
      .from('qa_flags')
      .select('id')
      .eq('user_id', user.id)
      .eq('flaggable_type', data.flaggable_type)
      .eq('flaggable_id', data.flaggable_id)
      .is('deleted_at', null)
      .single();

    if (existingFlag) {
      return { success: false, error: 'You already reported this content' };
    }

    // Insert flag
    const { error } = await supabase.from('qa_flags').insert({
      user_id: user.id,
      flaggable_type: data.flaggable_type,
      flaggable_id: data.flaggable_id,
      reason: data.reason,
      details: data.details,
      status: 'pending',
    });

    if (error) {
      return { success: false, error: error.message };
    }

    // Check if content should be auto-flagged (3+ flags)
    const { data: flagCount } = await supabase
      .from('qa_flags')
      .select('id')
      .eq('flaggable_type', data.flaggable_type)
      .eq('flaggable_id', data.flaggable_id)
      .is('deleted_at', null);

    if (flagCount && flagCount.length >= 3) {
      const table =
        data.flaggable_type === 'question' ? 'qa_questions' : 'qa_replies';
      await supabase
        .from(table)
        .update({ status: 'flagged' })
        .eq('id', data.flaggable_id);
    }

    // TODO Story 7.9: Notify moderators
    // For now, we'll notify teachers of the course if possible, or just log
    // In a real app, we'd query for users with 'admin' or 'teacher' role
    // const teacherIds = await getCourseTeachers(courseId); 
    // await notifyContentFlagged(teacherIds, data.flaggable_type, '/admin/moderation');

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to flag content' };
  }
}

/**
 * Story 7.5: Get moderation queue for teachers
 */
export async function getModerationQueue(
  status: 'pending_moderation' | 'flagged' | 'approved' | 'rejected'
): Promise<{
  success: boolean;
  data?: { questions: QAQuestion[]; replies: QAReply[] };
  error?: string;
}> {
  try {
    const { data: questions, error: qError } = await supabase
      .from('qa_questions')
      .select(
        `
        *,
        user:profiles!qa_questions_user_id_fkey(
          id,
          full_name,
          age
        ),
        course:courses(title)
      `
      )
      .eq('status', status)
      .is('deleted_at', null)
      .order('created_at', { ascending: true });

    const { data: replies, error: rError } = await supabase
      .from('qa_replies')
      .select(
        `
        *,
        user:profiles!qa_replies_user_id_fkey(
          id,
          full_name,
          age
        ),
        question:qa_questions(
          title,
          course:courses(title)
        )
      `
      )
      .eq('status', status)
      .is('deleted_at', null)
      .order('created_at', { ascending: true });

    if (qError || rError) {
      return { success: false, error: 'Failed to load moderation queue' };
    }

    return {
      success: true,
      data: {
        questions: questions as any,
        replies: replies as any,
      },
    };
  } catch (error) {
    return { success: false, error: 'Failed to load moderation queue' };
  }
}

/**
 * Story 7.5: Moderate content (approve/reject)
 */
export async function moderateContent(
  data: ModerateContentRequest
): Promise<{ success: boolean; error?: string }> {
  try {
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;
    if (!user) {
      return { success: false, error: 'Not authenticated' };
    }

    const table =
      data.content_type === 'question' ? 'qa_questions' : 'qa_replies';
    const newStatus = data.action === 'approve' ? 'approved' : 'rejected';

    // Update content status
    const { error: updateError } = await supabase
      .from(table)
      .update({
        status: newStatus,
        moderation_reason: data.reason,
      })
      .eq('id', data.content_id);

    if (updateError) {
      return { success: false, error: updateError.message };
    }

    // Log moderation action
    const { error: logError } = await supabase.from('moderation_log').insert({
      moderator_id: user.id,
      action: data.action === 'approve' ? 'approved' : 'rejected',
      content_type: data.content_type,
      content_id: data.content_id,
      reason: data.reason,
    });

    if (logError) {
      console.error('Failed to log moderation action:', logError);
    }

    // Story 7.9: Notify content author
    const { data: content } = await supabase
      .from(table)
      .select('user_id, body, question_id')
      .eq('id', data.content_id)
      .single();

    if (content) {
      // For replies, we need the question ID to build the link
      const qId = data.content_type === 'question' ? data.content_id : content.question_id;
      
      // Get course ID for the link
      const { data: question } = await supabase
        .from('qa_questions')
        .select('course_id')
        .eq('id', qId)
        .single();

      const linkUrl = `/courses/${question?.course_id || 'unknown'}/qa/${qId}`;
      
      if (data.action === 'approve') {
        await notifyContentApproved(content.user_id, data.content_type, linkUrl);
      } else if (data.action === 'reject') {
        await notifyContentRejected(content.user_id, data.content_type, data.reason || 'Content policy violation', linkUrl);
      }
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to moderate content' };
  }
}

/**
 * Story 7.8: Get moderation statistics
 */
export async function getModerationStats(): Promise<{
  success: boolean;
  data?: QAModerationStats;
  error?: string;
}> {
  try {
    const { data: stats, error } = await supabase.rpc(
      'get_moderation_stats'
    );

    if (error) {
      // Fallback to manual calculation if RPC not available
      const [pending, flagged, total, approved, rejected] = await Promise.all([
        supabase
          .from('qa_questions')
          .select('id', { count: 'exact' })
          .eq('status', 'pending_moderation'),
        supabase
          .from('qa_questions')
          .select('id', { count: 'exact' })
          .eq('status', 'flagged'),
        supabase.from('qa_questions').select('id', { count: 'exact' }),
        supabase
          .from('qa_questions')
          .select('id', { count: 'exact' })
          .eq('status', 'approved'),
        supabase
          .from('qa_questions')
          .select('id', { count: 'exact' })
          .eq('status', 'rejected'),
      ]);

      const totalCount = total.count || 0;
      const approvedCount = approved.count || 0;
      const rejectedCount = rejected.count || 0;

      return {
        success: true,
        data: {
          pending_questions: pending.count || 0,
          pending_replies: 0,
          flagged_content: flagged.count || 0,
          avg_moderation_time_hours: 0,
          total_questions: totalCount,
          total_replies: 0,
          approval_rate:
            totalCount > 0 ? (approvedCount / totalCount) * 100 : 0,
          rejection_rate:
            totalCount > 0 ? (rejectedCount / totalCount) * 100 : 0,
          false_flag_rate: 0,
        },
      };
    }

    return { success: true, data: stats };
  } catch (error) {
    return { success: false, error: 'Failed to load statistics' };
  }
}

/**
 * Story 7.7: Get parent Q&A activity summary
 */
export async function getParentQAActivity(
  childId: string
): Promise<{ success: boolean; data?: ParentQAActivity; error?: string }> {
  try {
    // Get child's questions
    const { data: questions } = await supabase
      .from('qa_questions')
      .select('id, created_at, course:courses(title), status, moderation_reason')
      .eq('user_id', childId)
      .is('deleted_at', null);

    // Get child's replies
    const { data: replies } = await supabase
      .from('qa_replies')
      .select(
        `
        id,
        created_at,
        is_helpful,
        status,
        moderation_reason,
        question:qa_questions(
          course:courses(title)
        )
      `
      )
      .eq('user_id', childId)
      .is('deleted_at', null);

    // Get child name
    const { data: child } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', childId)
      .single();

    const questionsCount = questions?.length || 0;
    const repliesCount = replies?.length || 0;
    const helpfulCount =
      replies?.filter((r: any) => r.is_helpful).length || 0;

    const recentActivities: any[] = [];
    const moderationNotices: any[] = [];

    // Aggregate activities
    questions?.forEach((q: any) => {
      recentActivities.push({
        type: 'question',
        course_title: q.course?.title || 'Unknown Course',
        timestamp: q.created_at,
      });

      if (q.status === 'rejected') {
        moderationNotices.push({
          action: 'removed',
          reason: q.moderation_reason || 'Content policy violation',
          date: q.created_at,
        });
      }
    });

    replies?.forEach((r: any) => {
      recentActivities.push({
        type: r.is_helpful ? 'helpful' : 'reply',
        course_title: r.question?.course?.title || 'Unknown Course',
        timestamp: r.created_at,
      });

      if (r.status === 'rejected') {
        moderationNotices.push({
          action: 'removed',
          reason: r.moderation_reason || 'Content policy violation',
          date: r.created_at,
        });
      }
    });

    // Sort by timestamp
    recentActivities.sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    return {
      success: true,
      data: {
        child_id: childId,
        child_name: child?.full_name || 'Unknown',
        questions_posted: questionsCount,
        replies_posted: repliesCount,
        helpful_replies: helpfulCount,
        last_activity:
          recentActivities[0]?.timestamp || new Date().toISOString(),
        recent_activities: recentActivities.slice(0, 10),
        moderation_notices: moderationNotices.slice(0, 5),
      },
    };
  } catch (error) {
    return { success: false, error: 'Failed to load Q&A activity' };
  }
}

/**
 * Story 7.9: Follow a question
 */
export async function followQuestion(
  questionId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;
    if (!user) {
      return { success: false, error: 'Not authenticated' };
    }

    const { error } = await supabase.from('qa_follows').upsert({
      user_id: user.id,
      question_id: questionId,
    }, { onConflict: 'user_id, question_id' });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to follow question' };
  }
}

/**
 * Story 7.9: Unfollow a question
 */
export async function unfollowQuestion(
  questionId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;
    if (!user) {
      return { success: false, error: 'Not authenticated' };
    }

    const { error } = await supabase
      .from('qa_follows')
      .delete()
      .eq('user_id', user.id)
      .eq('question_id', questionId);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to unfollow question' };
  }
}

/**
 * Story 7.9: Get follow status for a question
 */
export async function getFollowStatus(
  questionId: string
): Promise<{ success: boolean; isFollowing: boolean; error?: string }> {
  try {
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;
    if (!user) {
      return { success: true, isFollowing: false }; // Not logged in, can't follow
    }

    const { data, error } = await supabase
      .from('qa_follows')
      .select('id')
      .eq('user_id', user.id)
      .eq('question_id', questionId)
      .maybeSingle();

    if (error) {
      return { success: false, isFollowing: false, error: error.message };
    }

    return { success: true, isFollowing: !!data };
  } catch (error) {
    return { success: false, isFollowing: false, error: 'Failed to get follow status' };
  }
}


