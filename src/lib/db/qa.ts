/**
 * Q&A Database Service Layer
 * Stories 7.1-7.10: Q&A & Peer Learning
 *
 * Handles all Q&A database operations including:
 * - Questions and replies CRUD
 * - Moderation workflow
 * - Voting and flagging
 * - Search and filtering
 * - Analytics and reporting
 */

import { createClient } from '@supabase/supabase-js';
import { sanitizeQAContent, checkRateLimit, stripHTML, containsProfanity } from '@/lib/sanitization';
import { loggerWithSentry } from '@/lib/logger';
import { 
  notifyQuestionReply, 
  notifyReplyHelpful, 
  notifyQuestionUpvote,
  notifyContentApproved,
  notifyContentRejected
} from '@/lib/services/notificationService';

/**
 * Get Supabase client (server-side)
 */
function getSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Missing Supabase environment variables');
  }

  return createClient(supabaseUrl, supabaseKey);
}

// ============================================================================
// Question Operations
// ============================================================================

/**
 * Story 7.2: Create a new question
 * Validates content, sanitizes, and creates pending moderation entry
 */
export async function createQuestion(
  courseId: string,
  userId: string,
  title: string,
  body: string,
  moduleId?: string,
  userAge: number = 16
) {
  const supabase = getSupabaseClient();

  // Story 7.10: Rate limiting
  const rateLimit = checkRateLimit(userId, 'question');
  if (!rateLimit.allowed) {
    return { error: "You're posting too quickly. Please wait a moment." };
  }

  // Story 7.10: Validate and sanitize title
  const sanitizedTitle = stripHTML(title).trim();
  if (!sanitizedTitle) {
    return { error: 'Title cannot be empty and must contain valid text' };
  }

  if (containsProfanity(sanitizedTitle)) {
    return { error: 'Your content contains inappropriate language. Please revise.' };
  }

  // Validate and sanitize body
  const sanitizationResult = sanitizeQAContent(body, userAge, 2000);
  if (!sanitizationResult.isValid) {
    return { error: sanitizationResult.errors[0] };
  }

  const { data, error } = await supabase
    .from('qa_questions')
    .insert({
      course_id: courseId,
      user_id: userId,
      title: sanitizedTitle,
      body: sanitizationResult.sanitized,
      module_id: moduleId || null,
      status: 'pending_moderation',
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  return { data };
}

/**
 * Story 7.3: Get questions for a course with pagination and filtering
 */
export async function getQuestionsForCourse(
  courseId: string,
  options: {
    page?: number;
    limit?: number;
    filter?: 'all' | 'answered' | 'unanswered';
    sort?: 'recent' | 'upvotes' | 'replies';
    search?: string;
    includeUnapproved?: boolean;
    userId?: string;
  } = {}
) {
  const supabase = getSupabaseClient();
  const {
    page = 1,
    limit = 20,
    filter = 'all',
    sort = 'recent',
    search = '',
    includeUnapproved = false,
    userId = null,
  } = options;

  let query = supabase
    .from('qa_questions')
    .select(
      `
      id,
      title,
      body,
      status,
      upvotes,
      reply_count,
      is_answered,
      created_at,
      user:profiles(id, username:full_name),
      module:modules(id, title)
    `,
      { count: 'exact' }
    )
    .eq('course_id', courseId)
    .is('deleted_at', null);

  // Filter by approval status
  // If includeUnapproved is true, or if we have a userId, show approved OR those belonging to user
  if (!includeUnapproved) {
    if (userId) {
      query = query.or(`status.eq.approved,user_id.eq.${userId}`);
    } else {
      query = query.eq('status', 'approved');
    }
  }

  // Filter by answered status
  if (filter === 'answered') {
    query = query.eq('is_answered', true);
  } else if (filter === 'unanswered') {
    query = query.eq('is_answered', false);
  }

  // Search
  if (search) {
    query = query.or(`title.ilike.%${search}%,body.ilike.%${search}%`);
  }

  // Sort
  switch (sort) {
    case 'upvotes':
      query = query.order('upvotes', { ascending: false });
      break;
    case 'replies':
      query = query.order('reply_count', { ascending: false });
      break;
    case 'recent':
    default:
      query = query.order('created_at', { ascending: false });
  }

  // Pagination
  const offset = (page - 1) * limit;
  query = query.range(offset, offset + limit - 1);

  const { data, error, count } = await query;

  if (error) {
    return { error: error.message };
  }

  return {
    data,
    total: count || 0,
    page,
    limit,
    pages: Math.ceil((count || 0) / limit),
  };
}

/**
 * Story 7.10: Get only question details (for lazy loading replies)
 */
export async function getQuestionById(questionId: string, userId?: string) {
  const supabase = getSupabaseClient();

  const { data: question, error } = await supabase
    .from('qa_questions')
    .select(
      `
      id,
      title,
      body,
      status,
      upvotes,
      reply_count,
      is_answered,
      created_at,
      updated_at,
      course_id,
      module_id,
      user_id,
      user:profiles(id, username:full_name, avatar_url),
      module:modules(id, title)
    `
    )
    .eq('id', questionId)
    .is('deleted_at', null)
    .single();

  if (error) {
    return { error: 'Question not found' };
  }

  // Fetch upvote and report state
  let hasUpvoted = false;
  let hasReported = false;
  let isFollowing = false;

  if (userId) {
    const { data: vote } = await supabase
      .from('qa_votes')
      .select('id')
      .eq('user_id', userId)
      .eq('votable_id', questionId)
      .maybeSingle();
    hasUpvoted = !!vote;

    const { data: flag } = await supabase
      .from('qa_flags')
      .select('id')
      .eq('user_id', userId)
      .eq('flaggable_id', questionId)
      .is('deleted_at', null)
      .maybeSingle();
    hasReported = !!flag;

    const { data: follow } = await supabase
      .from('qa_follows')
      .select('id')
      .eq('user_id', userId)
      .eq('question_id', questionId)
      .maybeSingle();
    isFollowing = !!follow;
  }

  return {
    success: true,
    data: {
      ...question,
      hasUpvoted,
      hasReported,
      isFollowing
    }
  };
}

/**
 * Story 7.10: Get replies for a question separately (for lazy loading)
 */
export async function getRepliesForQuestion(questionId: string, userId?: string, adminView: boolean = false) {
  const supabase = getSupabaseClient();

  let query = supabase
    .from('qa_replies')
    .select(
      `
      id,
      body,
      status,
      upvotes,
      is_helpful,
      created_at,
      user_id,
      user:profiles(
        id, 
        username:full_name, 
        avatar_url,
        role:profile_roles(role:roles(name))
      )
    `
    )
    .eq('question_id', questionId)
    .is('deleted_at', null);

  if (!adminView) {
    query = query.eq('status', 'approved');
  }

  const { data: replies, error } = await query
    .order('is_helpful', { ascending: false })
    .order('upvotes', { ascending: false })
    .order('created_at', { ascending: true });

  if (error) {
    return { error: error.message };
  }

  // Fetch pending replies for current user
  let myPendingReplies: any[] = [];
  if (userId) {
    const { data: pending } = await supabase
      .from('qa_replies')
      .select(
        `
        id,
        body,
        status,
        upvotes,
        is_helpful,
        created_at,
        user_id,
        user:profiles(
          id, 
          username:full_name, 
          avatar_url,
          role:profile_roles(role:roles(name))
        )
      `
      )
      .eq('question_id', questionId)
      .eq('user_id', userId)
      .eq('status', 'pending_moderation')
      .is('deleted_at', null);

    myPendingReplies = pending || [];
  }

  // Map voting/reported state
  let reportedIds: Set<string> = new Set();
  let userVotes: Set<string> = new Set();
  
  if (userId) {
    const { data: flags } = await supabase.from('qa_flags').select('flaggable_id').eq('user_id', userId).is('deleted_at', null);
    if (flags) reportedIds = new Set(flags.map(f => f.flaggable_id));

    const { data: votes } = await supabase.from('qa_votes').select('votable_id').eq('user_id', userId);
    if (votes) userVotes = new Set(votes.map(v => v.votable_id));
  }

  const processedReplies = (replies || []).map(r => ({
    ...r,
    hasUpvoted: userVotes.has(r.id),
    hasReported: reportedIds.has(r.id)
  }));

  const processedPending = myPendingReplies.map(r => ({
    ...r,
    hasUpvoted: userVotes.has(r.id),
    hasReported: reportedIds.has(r.id)
  }));

  return {
    success: true,
    data: {
      replies: processedReplies,
      myPendingReplies: processedPending,
      reportedIds: Array.from(reportedIds)
    }
  };
}

/**
 * Story 7.4: Get a single question with all replies (Legacy, kept for compatibility if needed)
 */
export async function getQuestionWithReplies(questionId: string, userId?: string, adminView: boolean = false) {
  const qResult = await getQuestionById(questionId, userId);
  if ('error' in qResult) return qResult;

  const rResult = await getRepliesForQuestion(questionId, userId, adminView);
  if ('error' in rResult) return rResult;

  return {
    success: true,
    data: {
      question: qResult.data,
      ...rResult.data
    }
  };
}

/**
 * Story 7.2: Update question status (for moderation)
 */
export async function updateQuestionStatus(
  questionId: string,
  status: 'approved' | 'rejected' | 'flagged',
  reason?: string,
  moderatorId?: string
) {
  const supabase = getSupabaseClient();

  // Update question
  const { error: updateError } = await supabase
    .from('qa_questions')
    .update({
      status,
      moderation_reason: reason || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', questionId);

  if (updateError) {
    return { error: updateError.message };
  }

  // Log moderation action
  if (moderatorId) {
    await supabase.from('moderation_log').insert({
      moderator_id: moderatorId,
      action: status === 'rejected' ? 'rejected' : 'approved',
      content_type: 'question',
      content_id: questionId,
      reason: reason || null,
    });
  }

  // Story 7.10: Monitoring (NFR24)
  if (moderatorId) {
    loggerWithSentry.info(
      { questionId, status, moderatorId, event: 'content_moderation_question' },
      `Moderator ${moderatorId} ${status} question ${questionId}`
    );
  }

  return { success: true };
}

// ============================================================================
// Reply Operations
// ============================================================================

/**
 * Story 7.4: Create a reply to a question
 */
export async function createReply(
  questionId: string,
  userId: string,
  body: string,
  userAge: number = 16
) {
  // Story 7.10: Rate limiting
  const rateLimit = checkRateLimit(userId, 'reply');
  if (!rateLimit.allowed) {
    return { error: "You're posting too quickly. Please wait a moment." };
  }

  const supabase = getSupabaseClient();

  // Validate and sanitize
  const sanitizationResult = sanitizeQAContent(body, userAge, 2000);
  if (!sanitizationResult.isValid) {
    return { error: sanitizationResult.errors[0] };
  }

  const { data, error } = await supabase
    .from('qa_replies')
    .insert({
      question_id: questionId,
      user_id: userId,
      body: sanitizationResult.sanitized,
      status: 'pending_moderation',
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  // Story 7.9: Notify question author and followers
  try {
    const { data: question } = await supabase
      .from('qa_questions')
      .select('user_id, title, course_id')
      .eq('id', questionId)
      .single();

    if (question) {
      // Get replier name
      const { data: replier } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', userId)
        .single();

      const linkUrl = `/courses/${question.course_id || 'unknown'}/qa/${questionId}`;
      const replierName = replier?.full_name || 'Someone';

      // 1. Notify author (if not the same person)
      if (question.user_id !== userId) {
        await notifyQuestionReply(question.user_id, question.title, replierName, linkUrl);
      }

      // 2. Notify followers
      const { data: followers } = await supabase
        .from('qa_follows')
        .select('user_id')
        .eq('question_id', questionId);

      if (followers && followers.length > 0) {
        const followersToNotify = followers.filter(f => f.user_id !== userId && f.user_id !== question.user_id);
        await Promise.all(followersToNotify.map(f => 
          notifyQuestionReply(f.user_id, question.title, replierName, linkUrl)
        ));
      }
    }
  } catch (err) {
    console.error('Error sending Q&A notifications:', err);
  }

  return { data };
}

/**
 * Story 7.4: Mark a reply as helpful
 */
export async function markReplyAsHelpful(
  replyId: string,
  questionId: string
) {
  const supabase = getSupabaseClient();

  // Update reply
  const { error: replyError } = await supabase
    .from('qa_replies')
    .update({
      is_helpful: true,
      updated_at: new Date().toISOString(),
    })
    .eq('id', replyId);

  if (replyError) {
    return { error: replyError.message };
  }

  // Mark question as answered
  const { error: questionError } = await supabase
    .from('qa_questions')
    .update({
      is_answered: true,
      updated_at: new Date().toISOString(),
    })
    .eq('id', questionId);

  if (questionError) {
    return { error: questionError.message };
  }

  // Story 7.9: Notify reply author
  try {
    const { data: reply } = await supabase
      .from('qa_replies')
      .select('user_id')
      .eq('id', replyId)
      .single();

    const { data: question } = await supabase
      .from('qa_questions')
      .select('title, course_id')
      .eq('id', questionId)
      .single();

    if (reply && question) {
      const linkUrl = `/courses/${question.course_id || 'unknown'}/qa/${questionId}`;
      await notifyReplyHelpful(reply.user_id, question.title, linkUrl);
    }
  } catch (err) {
    console.error('Error sending helpful reply notification:', err);
  }

  return { success: true };
}

/**
 * Story 7.5: Update reply status (for moderation)
 */
export async function updateReplyStatus(
  replyId: string,
  status: 'approved' | 'rejected' | 'flagged',
  reason?: string,
  moderatorId?: string
) {
  const supabase = getSupabaseClient();

  // Update reply
  const { error: updateError } = await supabase
    .from('qa_replies')
    .update({
      status,
      moderation_reason: reason || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', replyId);

  if (updateError) {
    return { error: updateError.message };
  }

  // Log moderation action
  if (moderatorId) {
    await supabase.from('moderation_log').insert({
      moderator_id: moderatorId,
      action: status === 'rejected' ? 'rejected' : 'approved',
      content_type: 'reply',
      content_id: replyId,
      reason: reason || null,
    });
  }

  // Story 7.9: Notify content author
  try {
    const { data: content } = await supabase
      .from('qa_replies')
      .select('user_id, question_id')
      .eq('id', replyId)
      .single();

    if (content) {
      const { data: question } = await supabase
        .from('qa_questions')
        .select('course_id')
        .eq('id', content.question_id)
        .single();

      const linkUrl = `/courses/${question?.course_id || 'unknown'}/qa/${content.question_id}`;
      if (status === 'approved') {
        await notifyContentApproved(content.user_id, 'reply', linkUrl);
      } else if (status === 'rejected') {
        await notifyContentRejected(content.user_id, 'reply', reason || 'Content policy violation', linkUrl);
      }
    }
  } catch (err) {
    console.error('Error sending moderation notification:', err);
  }

  // Story 7.10: Monitoring (NFR24)
  loggerWithSentry.info(
    { replyId, status, moderatorId, event: 'content_moderation_reply' },
    `Reply moderated: ${status}`
  );

  return { success: true };
}

// ============================================================================
// Voting Operations
// ============================================================================

/**
 * Story 7.4: Upvote a question or reply
 */
export async function upvoteContent(
  userId: string,
  contentType: 'question' | 'reply',
  contentId: string
) {
  const supabase = getSupabaseClient();

  // Check if already voted
  const { data: existingVote } = await supabase
    .from('qa_votes')
    .select('id')
    .eq('user_id', userId)
    .eq('votable_type', contentType)
    .eq('votable_id', contentId)
    .single();

  if (existingVote) {
    return { error: 'You already upvoted this content' };
  }

  // Insert vote
  const { error: voteError } = await supabase
    .from('qa_votes')
    .insert({
      user_id: userId,
      votable_type: contentType,
      votable_id: contentId,
    });

  if (voteError) {
    return { error: voteError.message };
  }

  // Increment upvote count using database function
  const { error: incrementError } = await supabase.rpc('increment_upvote', {
    p_votable_type: contentType,
    p_votable_id: contentId,
  });

  if (incrementError) {
    return { error: incrementError.message };
  }

  // Story 7.9: Notify author of milestones
  try {
    if (contentType === 'question') {
      const { data: content } = await supabase
        .from('qa_questions')
        .select('user_id, title, upvotes, course_id')
        .eq('id', contentId)
        .single();
      if (content && content.user_id !== userId) {
        const linkUrl = `/courses/${content.course_id || 'unknown'}/qa/${contentId}`;
        await notifyQuestionUpvote(content.user_id, content.title, content.upvotes || 0, linkUrl);
      }
    }
  } catch (err) {
    console.error('Error sending upvote notification:', err);
  }

  return { success: true };
}

// ============================================================================
// Follow Operations
// ============================================================================

/**
 * Story 7.9: Follow a question
 */
export async function followQuestion(userId: string, questionId: string) {
  const supabase = getSupabaseClient();

  const { error } = await supabase.from('qa_follows').upsert({
    user_id: userId,
    question_id: questionId,
  }, { onConflict: 'user_id, question_id' });

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}

/**
 * Story 7.9: Unfollow a question
 */
export async function unfollowQuestion(userId: string, questionId: string) {
  const supabase = getSupabaseClient();

  const { error } = await supabase
    .from('qa_follows')
    .delete()
    .eq('user_id', userId)
    .eq('question_id', questionId);

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}

/**
 * Story 7.9: Get follow status
 */
export async function getFollowStatus(userId: string, questionId: string) {
  const supabase = getSupabaseClient();

  const { data, error } = await supabase
    .from('qa_follows')
    .select('id')
    .eq('user_id', userId)
    .eq('question_id', questionId)
    .maybeSingle();

  if (error) {
    return { error: error.message };
  }

  return { isFollowing: !!data };
}

// ============================================================================
// Flagging Operations
// ============================================================================

/**
 * Story 7.6: Flag content as inappropriate
 */
export async function flagContent(
  userId: string,
  contentType: 'question' | 'reply',
  contentId: string,
  reason: 'spam' | 'inappropriate' | 'offensive' | 'off_topic' | 'other',
  details?: string
) {
  const supabase = getSupabaseClient();

  // Check if already flagged by this user
  const { data: existingFlag } = await supabase
    .from('qa_flags')
    .select('id')
    .eq('user_id', userId)
    .eq('flaggable_type', contentType)
    .eq('flaggable_id', contentId)
    .is('deleted_at', null)
    .single();

  if (existingFlag) {
    return { error: 'You already reported this content' };
  }

  // Insert flag
  const { data, error } = await supabase
    .from('qa_flags')
    .insert({
      user_id: userId,
      flaggable_type: contentType,
      flaggable_id: contentId,
      reason,
      details: details || null,
      status: 'pending',
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  return { data };
}

// ============================================================================
// Moderation Operations
// ============================================================================

/**
 * Story 7.5: Get pending moderation queue
 */
export async function getPendingModerationQueue(
  options: {
    page?: number;
    limit?: number;
    courseId?: string;
    teacherId?: string;
  } = {}
) {
  const supabase = getSupabaseClient();
  const { page = 1, limit = 20, courseId, teacherId } = options;

  let relevantCourseIds: string[] | null = courseId ? [courseId] : null;

  // 1. Determine which courses are relevant to this teacher
  if (teacherId) {
    const { data: creatorCourses } = await supabase
      .from('courses')
      .select('id')
      .eq('created_by', teacherId)
      .is('deleted_at', null);

    const { data: sharedCourses } = await supabase
      .from('teacher_shared_courses')
      .select('course_id')
      .eq('shared_by', teacherId)
      .is('deleted_at', null);

    const { data: systemCourses } = await supabase
      .from('courses')
      .select('id')
      .is('created_by', null)
      .is('deleted_at', null);

    const teacherCourseIds = Array.from(
      new Set([
        ...(creatorCourses || []).map((c) => c.id),
        ...(sharedCourses || []).map((s) => s.course_id),
        ...(systemCourses || []).map((c) => c.id),
      ])
    );

    if (relevantCourseIds === null) {
      relevantCourseIds = teacherCourseIds;
    } else {
      // If relevantCourseIds was already set (e.g. by courseId parameter), intersect them
      relevantCourseIds = relevantCourseIds.filter(id => teacherCourseIds.includes(id));
    }

    // If teacher has no relevant courses after filtering, return empty
    if (relevantCourseIds.length === 0) {
      return { data: [], total: 0 };
    }
  }

  // 2. Build the question query
  let query = supabase
    .from('qa_questions')
    .select(
      `
      id,
      title,
      body,
      status,
      created_at,
      course_id,
      user:profiles(id, username:full_name),
      course:courses(id, title)
    `,
      { count: 'exact' }
    )
    .eq('status', 'pending_moderation')
    .is('deleted_at', null);

  if (relevantCourseIds) {
    query = query.in('course_id', relevantCourseIds);
  }

  query = query.order('created_at', { ascending: true });

  const offset = (page - 1) * limit;
  query = query.range(offset, offset + limit - 1);

  const { data: questions, error: qError, count } = await query;

  if (qError) {
    return { error: qError.message };
  }

  // 3. Build the reply query
  let replyQuery = supabase
    .from('qa_replies')
    .select(
      `
      id,
      body,
      status,
      created_at,
      question_id,
      user:profiles(id, username:full_name),
      question:qa_questions!inner(id, title, course_id)
    `,
      { count: 'exact' }
    )
    .eq('status', 'pending_moderation')
    .is('deleted_at', null);

  if (relevantCourseIds) {
    replyQuery = replyQuery.in('question.course_id', relevantCourseIds);
  }

  const { data: replies, error: rError, count: rCount } = await replyQuery.order(
    'created_at',
    {
      ascending: true,
    }
  );

  if (rError) {
    return { error: rError.message };
  }

  // Combine and sort
  const combined = [
    ...(questions || []).map((q) => ({
      ...q,
      type: 'question' as const,
    })),
    ...(replies || []).map((r) => ({
      ...r,
      type: 'reply' as const,
      course: (r as any).question?.course_id ? { id: (r as any).question.course_id, title: (r as any).question.title } : (r as any).course,
      question_title: (r as any).question?.title
    })),
  ].sort(
    (a, b) =>
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );

  return {
    data: combined,
    total: (count || 0) + (rCount || 0),
  };
}

/**
 * Story 7.5: Get flagged content queue with aggregated data
 */
export async function getFlaggedContentQueue(
  options: {
    page?: number;
    limit?: number;
  } = {}
) {
  const supabase = getSupabaseClient();
  const { page = 1, limit = 20 } = options;

  // 1. Get unique flaggable pairs that are pending
  const { data: uniqueFlags, error: fError } = await supabase
    .from('qa_flags')
    .select('flaggable_type, flaggable_id')
    .eq('status', 'pending')
    .is('deleted_at', null);

  if (fError) return { error: fError.message };

  const flaggablePairs = Array.from(new Set(uniqueFlags.map(f => `${f.flaggable_type}:${f.flaggable_id}`)));

  const results: any[] = [];

  for (const pair of flaggablePairs) {
    const [type, id] = pair.split(':');

    // Get all flags for this content to aggregate reasons and count
    const { data: allFlags } = await supabase
      .from('qa_flags')
      .select('reason')
      .eq('flaggable_type', type)
      .eq('flaggable_id', id)
      .eq('status', 'pending');

    const flagCount = allFlags?.length || 0;
    const reasons = Array.from(new Set(allFlags?.map(f => f.reason)));

    // Get the actual content
    const table = type === 'question' ? 'qa_questions' : 'qa_replies';
    const selectStr = type === 'question'
      ? 'id, title, body, created_at, user:profiles(id, username:full_name), course:courses(id, title)'
      : 'id, body, created_at, user:profiles(id, username:full_name), question:qa_questions(id, title, course:courses(id, title))';

    const { data: content, error: cError } = await supabase
      .from(table)
      .select(selectStr)
      .eq('id', id)
      .single();

    if (!cError && content) {
      results.push({
        ...(content as any),
        type,
        flag_count: flagCount,
        flag_reasons: reasons,
        course: type === 'question'
          ? (content as any).course
          : (content as any).question?.course
      });
    }
  }

  // Sorting: most flagged first
  results.sort((a, b) => b.flag_count - a.flag_count);

  const offset = (page - 1) * limit;
  return {
    data: results.slice(offset, offset + limit),
    total: results.length,
    page,
    limit,
  };
}

/**
 * Story 7.5: Get moderated content (approved or rejected)
 * Fetches full details for historical view
 */
export async function getModeratedContent(
  options: {
    status: 'approved' | 'rejected';
    page?: number;
    limit?: number;
    teacherId?: string;
  }
) {
  const supabase = getSupabaseClient();
  const { status, page = 1, limit = 20, teacherId } = options;

  let relevantCourseIds: string[] | null = null;
  if (teacherId) {
    const { data: creatorCourses } = await supabase
      .from('courses')
      .select('id')
      .eq('created_by', teacherId)
      .is('deleted_at', null);

    const { data: sharedCourses } = await supabase
      .from('teacher_shared_courses')
      .select('course_id')
      .eq('shared_by', teacherId)
      .is('deleted_at', null);

    const { data: systemCourses } = await supabase
      .from('courses')
      .select('id')
      .is('created_by', null)
      .is('deleted_at', null);

    relevantCourseIds = Array.from(
      new Set([
        ...(creatorCourses || []).map((c) => c.id),
        ...(sharedCourses || []).map((s) => s.course_id),
        ...(systemCourses || []).map((c) => c.id),
      ])
    );

    if (relevantCourseIds.length === 0) {
      return { data: [], total: 0 };
    }
  }

  // Fetch questions
  let qQuery = supabase
    .from('qa_questions')
    .select(
      `
      id,
      title,
      body,
      status,
      created_at,
      course_id,
      user:profiles(id, username:full_name),
      course:courses(id, title)
    `,
      { count: 'exact' }
    )
    .eq('status', status)
    .is('deleted_at', null);

  if (relevantCourseIds) {
    qQuery = qQuery.in('course_id', relevantCourseIds);
  }

  const { data: questions, count: qCount } = await qQuery.order('created_at', { ascending: false });

  // Fetch replies
  let rQuery = supabase
    .from('qa_replies')
    .select(
      `
      id,
      body,
      status,
      created_at,
      question_id,
      user:profiles(id, username:full_name),
      question:qa_questions!inner(id, title, course_id)
    `,
      { count: 'exact' }
    )
    .eq('status', status)
    .is('deleted_at', null);

  if (relevantCourseIds) {
    rQuery = rQuery.in('question.course_id', relevantCourseIds);
  }

  const { data: replies, count: rCount } = await rQuery.order('created_at', { ascending: false });

  // Combine and sort
  const combined = [
    ...(questions || []).map((q) => ({
      ...q,
      type: 'question' as const,
    })),
    ...(replies || []).map((r) => ({
      ...r,
      type: 'reply' as const,
      course: (r as any).question?.course_id ? { id: (r as any).question.course_id, title: (r as any).question.title } : (r as any).course,
      question_title: (r as any).question?.title
    })),
  ].sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  const offset = (page - 1) * limit;
  return {
    data: combined.slice(offset, offset + limit),
    total: (qCount || 0) + (rCount || 0),
  };
}

/**
 * Story 7.5: Dismiss flags (mark as reviewed_approved)
 */
export async function dismissFlags(contentType: 'question' | 'reply', contentId: string, moderatorId: string) {
  const supabase = getSupabaseClient();

  const { error } = await supabase
    .from('qa_flags')
    .update({
      status: 'reviewed_approved',
      reviewed_by: moderatorId,
      reviewed_at: new Date().toISOString()
    })
    .eq('flaggable_type', contentType)
    .eq('flaggable_id', contentId)
    .eq('status', 'pending');

  if (error) return { error: error.message };

  // Log moderation action
  await supabase.from('moderation_log').insert({
    moderator_id: moderatorId,
    action: 'approved',
    content_type: contentType,
    content_id: contentId,
    reason: 'Flags dismissed by moderator'
  });

  return { success: true };
}

/**
 * Story 7.5: Bulk update content status
 */
export async function bulkUpdateStatus(
  contentType: 'question' | 'reply',
  contentIds: string[],
  status: 'approved' | 'rejected',
  reason: string | undefined,
  moderatorId: string
) {
  const supabase = getSupabaseClient();
  const table = contentType === 'question' ? 'qa_questions' : 'qa_replies';

  const { error } = await supabase
    .from(table)
    .update({
      status,
      moderation_reason: reason || null,
      updated_at: new Date().toISOString()
    })
    .in('id', contentIds);

  if (error) return { error: error.message };

  // Log moderation actions
  const logs = contentIds.map(id => ({
    moderator_id: moderatorId,
    action: status,
    content_type: contentType,
    content_id: id,
    reason: reason || null
  }));

  await supabase.from('moderation_log').insert(logs);

  return { success: true };
}

// ============================================================================
// Analytics Operations
// ============================================================================

/**
 * Story 7.8: Get moderation analytics
 */
export async function getModerationAnalytics() {
  const supabase = getSupabaseClient();

  // 1. Get pending counts
  const { count: pendingQuestions } = await supabase
    .from('qa_questions')
    .select('id', { count: 'exact' })
    .eq('status', 'pending_moderation')
    .is('deleted_at', null);

  const { count: pendingReplies } = await supabase
    .from('qa_replies')
    .select('id', { count: 'exact' })
    .eq('status', 'pending_moderation')
    .is('deleted_at', null);

  const { count: flaggedCount } = await supabase
    .from('qa_flags')
    .select('id', { count: 'exact' })
    .eq('status', 'pending')
    .is('deleted_at', null);

  // 2. Get total questions and replies
  const { count: totalQuestions } = await supabase
    .from('qa_questions')
    .select('id', { count: 'exact' })
    .is('deleted_at', null);

  const { count: totalReplies } = await supabase
    .from('qa_replies')
    .select('id', { count: 'exact' })
    .is('deleted_at', null);

  // 3. Get approval/rejection counts
  const { count: approvedQuestions } = await supabase
    .from('qa_questions')
    .select('id', { count: 'exact' })
    .eq('status', 'approved')
    .is('deleted_at', null);

  const { count: rejectedQuestions } = await supabase
    .from('qa_questions')
    .select('id', { count: 'exact' })
    .eq('status', 'rejected')
    .is('deleted_at', null);

  const { count: approvedReplies } = await supabase
    .from('qa_replies')
    .select('id', { count: 'exact' })
    .eq('status', 'approved')
    .is('deleted_at', null);

  const { count: rejectedReplies } = await supabase
    .from('qa_replies')
    .select('id', { count: 'exact' })
    .eq('status', 'rejected')
    .is('deleted_at', null);

  const totalContent = (totalQuestions || 0) + (totalReplies || 0);
  const totalApproved = (approvedQuestions || 0) + (approvedReplies || 0);
  const totalRejected = (rejectedQuestions || 0) + (rejectedReplies || 0);

  const approvalRate = totalContent > 0 ? Math.round((totalApproved / totalContent) * 100) : 0;
  const rejectionRate = totalContent > 0 ? Math.round((totalRejected / totalContent) * 100) : 0;

  // 4. Avg Moderation Time (from creation to first moderation log)
  // Story 7.8 Refinement: Only use logs from the last 30 days to avoid skewing by old test data
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const { data: recentLogs } = await supabase
    .from('moderation_log')
    .select('created_at, content_id, content_type')
    .gte('created_at', thirtyDaysAgo.toISOString())
    .order('created_at', { ascending: false })
    .limit(100);

  let totalModTimeSeconds = 0;
  let modCount = 0;

  if (recentLogs && recentLogs.length > 0) {
    for (const log of recentLogs) {
      const table = log.content_type === 'question' ? 'qa_questions' : 'qa_replies';
      const { data: content } = await supabase
        .from(table)
        .select('created_at')
        .eq('id', log.content_id)
        .single();

      if (content) {
        const diff = (new Date(log.created_at).getTime() - new Date(content.created_at).getTime()) / 1000;
        if (diff > 0) {
          totalModTimeSeconds += diff;
          modCount++;
        }
      }
    }
  }

  const avgReviewTimeHours = modCount > 0 ? (totalModTimeSeconds / modCount / 3600).toFixed(1) : '0';

  // 5. Rejection Reasons (Pie chart data)
  const { data: rejectionLogs } = await supabase
    .from('moderation_log')
    .select('reason')
    .eq('action', 'rejected')
    .not('reason', 'is', null);

  const rejectionReasons: Record<string, number> = {};
  (rejectionLogs || []).forEach(log => {
    // Extract the category if it follows "Category: Details" pattern
    const category = log.reason?.split(':')[0]?.trim() || 'Other';
    rejectionReasons[category] = (rejectionReasons[category] || 0) + 1;
  });

  // 6. Flagging Analytics
  const { count: totalFlags } = await supabase.from('qa_flags').select('id', { count: 'exact' });
  const { count: resolvedFlags } = await supabase.from('qa_flags').select('id', { count: 'exact' }).neq('status', 'pending');
  const { count: pendingFlags } = await supabase.from('qa_flags').select('id', { count: 'exact' }).eq('status', 'pending');

  const { count: dismissedFlagsCount } = await supabase.from('qa_flags').select('id', { count: 'exact' }).eq('status', 'reviewed_approved');
  const falseFlagRate = resolvedFlags && resolvedFlags > 0 ? Math.round((dismissedFlagsCount || 0) / resolvedFlags * 100) : 0;

  // 7. Most Flagged Content
  // Note: This requires a custom RPC or complex join. 
  // For now, let's fetch the flagged items manually if RPC doesn't exist.
  const { data: flaggedItems } = await supabase
    .from('qa_flags')
    .select('flaggable_type, flaggable_id')
    .eq('status', 'pending')
    .limit(10);

  return {
    pendingApproval: {
      questions: pendingQuestions || 0,
      replies: pendingReplies || 0,
      total: (pendingQuestions || 0) + (pendingReplies || 0)
    },
    flaggedContent: {
      total: totalFlags || 0,
      resolved: resolvedFlags || 0,
      pending: pendingFlags || 0,
      count: flaggedCount || 0, // Current active items
      falseFlagRate,
      topFlagged: (flaggedItems || []).slice(0, 5)
    },
    contentStats: {
      totalQuestions: totalQuestions || 0,
      totalReplies: totalReplies || 0,
      approvalRate,
      rejectionRate,
      rejectionReasons: Object.entries(rejectionReasons).map(([label, count]) => ({ label, count })),
      avgReviewTimeHours
    },
  };
}

/**
 * Story 7.8: Get moderation log for compliance
 */
export async function getModerationLog(
  options: {
    page?: number;
    limit?: number;
    moderatorId?: string;
    contentType?: 'question' | 'reply';
    action?: string;
    teacherId?: string;
  } = {}
) {
  const supabase = getSupabaseClient();
  const {
    page = 1,
    limit = 25,
    moderatorId,
    contentType,
    action,
    teacherId,
  } = options;

  let relevantCourseIds: string[] | null = null;
  if (teacherId) {
    const { data: creatorCourses } = await supabase
      .from('courses')
      .select('id')
      .eq('created_by', teacherId)
      .is('deleted_at', null);

    const { data: sharedCourses } = await supabase
      .from('teacher_shared_courses')
      .select('course_id')
      .eq('shared_by', teacherId)
      .is('deleted_at', null);

    relevantCourseIds = Array.from(new Set([
      ...(creatorCourses || []).map(c => c.id),
      ...(sharedCourses || []).map(s => s.course_id)
    ]));

    if (relevantCourseIds.length === 0) {
      return { data: [], total: 0, page, limit };
    }
  }

  let query = supabase
    .from('moderation_log')
    .select(
      `
      id,
      moderator:profiles(id, username:full_name),
      action,
      content_type,
      content_id,
      reason,
      created_at
    `,
      { count: 'exact' }
    );

  if (moderatorId) {
    query = query.eq('moderator_id', moderatorId);
  }

  if (contentType) {
    query = query.eq('content_type', contentType);
  }

  if (action) {
    query = query.eq('action', action);
  }

  // Filter by teacher's courses if relevantCourseIds is set
  // This is tricky because moderation_log doesn't have course_id.
  // We'd need to join through the content_id based on content_type.
  // For simplicity and to avoid complex recursive joins, let's just allow log for items where moderator is teacherId
  // OR we can do a slower path if we really need to filter by course.
  // For now, let's just restrict by moderator_id if it's a teacher.
  if (teacherId) {
    query = query.eq('moderator_id', teacherId);
  }

  const offset = (page - 1) * limit;
  const { data, error, count } = await query
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    return { error: error.message };
  }

  return {
    data: (data || []).map(log => ({
      ...log,
      moderator_name: (log.moderator as any)?.username || 'System'
    })),
    total: count || 0,
    page,
    limit,
  };
}

/**
 * Story 7.8: Get moderator performance stats
 */
export async function getModeratorStats() {
  const supabase = getSupabaseClient();

  // Get all moderators (teachers and admins)
  const { data: moderators, error: mError } = await supabase
    .from('profiles')
    .select(`
      id, 
      full_name, 
      profile_roles!inner(
        role:roles!inner(name)
      )
    `)
    .is('profile_roles.deleted_at', null);

  if (mError) return { error: mError.message };

  // Filter for teachers and admins, and deduplicate by ID
  const activeModsMap = new Map();
  moderators.forEach(m => {
    const roles = (m as any).profile_roles.map((pr: any) => pr.role.name);
    if (roles.includes('teacher') || roles.includes('admin')) {
      if (!activeModsMap.has(m.id)) {
        activeModsMap.set(m.id, {
          ...m,
          primaryRole: roles.includes('admin') ? 'admin' : 'teacher'
        });
      }
    }
  });

  const activeMods = Array.from(activeModsMap.values());

  // Get all logs for analysis
  const { data: logs, error: lError } = await supabase
    .from('moderation_log')
    .select('moderator_id, action, created_at, content_id, content_type');

  if (lError) return { error: lError.message };

  // Fetch creation times for all content in logs to calculate review time
  const questionIds = Array.from(new Set(logs?.filter(l => l.content_type === 'question').map(l => l.content_id) || []));
  const replyIds = Array.from(new Set(logs?.filter(l => l.content_type === 'reply').map(l => l.content_id) || []));

  const { data: questions } = await supabase.from('qa_questions').select('id, created_at').in('id', questionIds);
  const { data: replies } = await supabase.from('qa_replies').select('id, created_at').in('id', replyIds);

  const contentCreationMap: Record<string, string> = {};
  questions?.forEach(q => { contentCreationMap[q.id] = q.created_at; });
  replies?.forEach(r => { contentCreationMap[r.id] = r.created_at; });

  const stats = activeMods.map(mod => {
    const modLogs = logs?.filter(l => l.moderator_id === mod.id) || [];
    const approved = modLogs.filter(l => l.action === 'approved').length;
    const itemsReviewed = modLogs.length;
    const approvalRate = itemsReviewed > 0 ? Math.round((approved / itemsReviewed) * 100) : 0;

    let totalReviewTimeSeconds = 0;
    let reviewedWithTiming = 0;

    modLogs.forEach(log => {
      const createdAt = contentCreationMap[log.content_id];
      if (createdAt) {
        const diff = (new Date(log.created_at).getTime() - new Date(createdAt).getTime()) / 1000;
        if (diff > 0) {
          totalReviewTimeSeconds += diff;
          reviewedWithTiming++;
        }
      }
    });

    const avgReviewTimeHours = reviewedWithTiming > 0 
      ? (totalReviewTimeSeconds / reviewedWithTiming / 3600).toFixed(1) 
      : '0.0';

    return {
      id: mod.id,
      name: mod.full_name || 'Unknown',
      itemsReviewed,
      approvalRate,
      avgReviewTimeHours,
      role: mod.primaryRole
    };
  }).filter(stat => stat.itemsReviewed > 0); // Story 7.8 Refinement: Exclude moderators with no activity

  return { data: stats };
}

/**
 * Story 7.8: Admin override moderation decision
 */
export async function overrideModerationDecision(
  contentType: 'question' | 'reply',
  contentId: string,
  newStatus: 'approved' | 'rejected',
  reason: string,
  adminId: string
) {
  const supabase = getSupabaseClient();
  const table = contentType === 'question' ? 'qa_questions' : 'qa_replies';

  const { error } = await supabase
    .from(table)
    .update({
      status: newStatus,
      moderation_reason: reason,
      updated_at: new Date().toISOString()
    })
    .eq('id', contentId);

  if (error) return { error: error.message };

  // Log the override
  await supabase.from('moderation_log').insert({
    moderator_id: adminId,
    action: newStatus === 'approved' ? 'approved' : 'rejected',
    content_type: contentType,
    content_id: contentId,
    reason: `ADMIN OVERRIDE: ${reason}`
  });

  return { success: true };
}

/**
 * Story 7.8: Assign moderator role
 */
export async function assignModeratorRole(userId: string) {
  const supabase = getSupabaseClient();

  // Get teacher role ID
  const { data: role } = await supabase.from('roles').select('id').eq('name', 'teacher').single();
  if (!role) return { error: 'Teacher role not found' };

  const { error } = await supabase.from('profile_roles').insert({
    user_id: userId,
    role_id: role.id
  });

  if (error) return { error: error.message };
  return { success: true };
}

/**
 * Story 7.8: Remove moderator role
 */
export async function removeModeratorRole(userId: string) {
  const supabase = getSupabaseClient();

  // We only remove the teacher role, keeping others if any
  const { data: role } = await supabase.from('roles').select('id').eq('name', 'teacher').single();
  if (!role) return { error: 'Teacher role not found' };

  const { error } = await supabase
    .from('profile_roles')
    .update({ deleted_at: new Date().toISOString() })
    .eq('user_id', userId)
    .eq('role_id', role.id);

  if (error) return { error: error.message };
  return { success: true };
}

// ============================================================================
// Parent Q&A Activity Operations (Privacy-Preserving)
// ============================================================================

/**
 * Story 7.7: Get Q&A activity summary metrics for a child
 * Returns counts for questions, replies, and helpful replies.
 */
export async function getQAActivitySummary(childId: string) {
  const supabase = getSupabaseClient();

  const [
    { count: questionCount, error: qError },
    { count: replyCount, error: rError },
    { count: helpfulCount, error: hError }
  ] = await Promise.all([
    supabase
      .from('qa_questions')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', childId)
      .is('deleted_at', null),
    supabase
      .from('qa_replies')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', childId)
      .is('deleted_at', null),
    supabase
      .from('qa_replies')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', childId)
      .eq('is_helpful', true)
      .is('deleted_at', null)
  ]);

  if (qError || rError || hError) {
    return { error: 'Failed to fetch Q&A activity summary' };
  }

  // Get last activity date
  const { data: lastActivity } = await supabase
    .from('qa_questions')
    .select('created_at')
    .eq('user_id', childId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  const { data: lastReply } = await supabase
    .from('qa_replies')
    .select('created_at')
    .eq('user_id', childId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  const lastDate = [lastActivity?.created_at, lastReply?.created_at]
    .filter(Boolean)
    .sort()
    .pop();

  return {
    data: {
      questionsPosted: questionCount || 0,
      repliesPosted: replyCount || 0,
      helpfulRepliesReceived: helpfulCount || 0,
      lastActivityDate: lastDate || null,
    },
  };
}

/**
 * Story 7.7: Get Q&A activity timeline for a child
 * Privacy Note: Does NOT return content bodies (FR61).
 */
export async function getQAActivityTimeline(childId: string, limit: number = 10) {
  const supabase = getSupabaseClient();

  // 1. Get questions
  const { data: questions, error: qError } = await supabase
    .from('qa_questions')
    .select('created_at, course:courses(title)')
    .eq('user_id', childId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(limit);

  // 2. Get replies
  const { data: replies, error: rError } = await supabase
    .from('qa_replies')
    .select(
      'created_at, is_helpful, question:qa_questions(course:courses(title))'
    )
    .eq('user_id', childId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (qError || rError) {
    return { error: 'Failed to fetch activity timeline' };
  }

  // Transform and combine
  const activities = [
    ...(questions || []).map((q: any) => ({
      type: 'posted_question',
      courseTitle: q.course?.title || 'Unknown Course',
      createdAt: q.created_at,
    })),
    ...(replies || []).map((r: any) => ({
      type: 'replied_to_question',
      courseTitle: (r.question as any)?.course?.title || 'Unknown Course',
      createdAt: r.created_at,
    })),
    ...(replies || [])
      .filter((r) => r.is_helpful)
      .map((r: any) => ({
        type: 'reply_marked_helpful',
        courseTitle: (r.question as any)?.course?.title || 'Unknown Course',
        createdAt: r.created_at, // Use creation date as helpful date if specific date not tracked
      })),
  ]
    .sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, limit);

  return { data: activities };
}

/**
 * Story 7.7: Get moderation notices for a child
 * Returns high-level reasons for rejected or flagged content (FR61/FR96).
 */
export async function getModerationNotices(childId: string) {
  const supabase = getSupabaseClient();

  // Get rejected questions
  const { data: rejectedQuestions } = await supabase
    .from('qa_questions')
    .select('id, moderation_reason, updated_at')
    .eq('user_id', childId)
    .eq('status', 'rejected')
    .is('deleted_at', null)
    .order('updated_at', { ascending: false });

  // Get rejected replies
  const { data: rejectedReplies } = await supabase
    .from('qa_replies')
    .select('id, moderation_reason, updated_at')
    .eq('user_id', childId)
    .eq('status', 'rejected')
    .is('deleted_at', null)
    .order('updated_at', { ascending: false });

  // Get flagged questions (auto-moderated)
  const { data: flaggedQuestions } = await supabase
    .from('qa_questions')
    .select('id, updated_at')
    .eq('user_id', childId)
    .eq('status', 'flagged')
    .is('deleted_at', null)
    .order('updated_at', { ascending: false });

  const notices = [
    ...(rejectedQuestions || []).map((q) => ({
      type: 'rejected',
      contentType: 'question',
      reason: q.moderation_reason || 'Off-topic or inappropriate content',
      date: q.updated_at,
    })),
    ...(rejectedReplies || []).map((r) => ({
      type: 'rejected',
      contentType: 'reply',
      reason: r.moderation_reason || 'Off-topic or inappropriate content',
      date: r.updated_at,
    })),
    ...(flaggedQuestions || []).map((q) => ({
      type: 'flagged',
      contentType: 'question',
      reason: 'Under review by moderators due to community flags',
      date: q.updated_at,
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return { data: notices };
}

/**
 * Story 7.7: Get comprehensive Q&A activity for a child
 * Combines summary metrics, timeline, and moderation notices
 */
export async function getChildQAActivity(childId: string) {
  try {
    const [summary, timeline, notices] = await Promise.all([
      getQAActivitySummary(childId),
      getQAActivityTimeline(childId, 5),
      getModerationNotices(childId),
    ]);

    return {
      success: true,
      data: {
        summary: 'data' in summary ? summary.data : null,
        recentActivities: 'data' in timeline ? timeline.data : [],
        moderationNotices: 'data' in notices ? notices.data : [],
      }
    };
  } catch (error) {
    console.error('Error fetching child Q&A activity:', error);
    return { error: 'Failed to fetch child Q&A activity' };
  }
}
