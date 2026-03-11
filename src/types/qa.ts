/**
 * Q&A TypeScript Types
 * Epic 7: Course-Level Q&A & Peer Learning
 */

export type ModerationStatus =
  | 'pending_moderation'
  | 'approved'
  | 'rejected'
  | 'flagged';

export type FlagReason = 'spam' | 'inappropriate' | 'offensive' | 'off_topic' | 'other';

export type FlagStatus = 'pending' | 'reviewed_approved' | 'reviewed_removed';

export type ModerationAction =
  | 'approved'
  | 'rejected'
  | 'flagged'
  | 'removed'
  | 'restored';

export type ContentType = 'question' | 'reply';

export interface QAQuestion {
  id: string;
  course_id: string;
  module_id?: string;
  user_id: string;
  title: string;
  body: string;
  status: ModerationStatus;
  moderation_reason?: string;
  upvotes: number;
  reply_count: number;
  is_answered: boolean;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  // Joined data
  user_name?: string;
  user_age?: number;
  course_title?: string;
  module_title?: string;
  user_voted?: boolean;
}

export interface QAReply {
  id: string;
  question_id: string;
  user_id: string;
  body: string;
  status: ModerationStatus;
  moderation_reason?: string;
  upvotes: number;
  is_helpful: boolean;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  // Joined data
  user_name?: string;
  user_role?: string;
  user_age?: number;
  user_voted?: boolean;
}

export interface QAVote {
  id: string;
  user_id: string;
  votable_type: ContentType;
  votable_id: string;
  created_at: string;
}

export interface QAFlag {
  id: string;
  user_id: string;
  flaggable_type: ContentType;
  flaggable_id: string;
  reason: FlagReason;
  details?: string;
  status: FlagStatus;
  reviewed_by?: string;
  reviewed_at?: string;
  created_at: string;
  deleted_at?: string;
}

export interface ModerationLog {
  id: string;
  moderator_id: string;
  action: ModerationAction;
  content_type: ContentType;
  content_id: string;
  reason?: string;
  created_at: string;
  // Joined data
  moderator_name?: string;
  content_title?: string;
  course_title?: string;
}

// Request/Response types
export interface PostQuestionRequest {
  course_id: string;
  module_id?: string;
  title: string;
  body: string;
}

export interface PostReplyRequest {
  question_id: string;
  body: string;
}

export interface FlagContentRequest {
  flaggable_type: ContentType;
  flaggable_id: string;
  reason: FlagReason;
  details?: string;
}

export interface ModerateContentRequest {
  content_type: ContentType;
  content_id: string;
  action: 'approve' | 'reject';
  reason?: string;
}

export interface QASearchParams {
  course_id: string;
  filter?: 'all' | 'answered' | 'unanswered';
  sort?: 'recent' | 'upvoted' | 'replies';
  search?: string;
  limit?: number;
  offset?: number;
}

export interface QAModerationStats {
  pending_questions: number;
  pending_replies: number;
  flagged_content: number;
  avg_moderation_time_hours: number;
  total_questions: number;
  total_replies: number;
  approval_rate: number;
  rejection_rate: number;
  false_flag_rate: number;
}

export interface ModeratorPerformance {
  moderator_id: string;
  moderator_name: string;
  items_reviewed: number;
  avg_review_time_hours: number;
  approval_rate: number;
}

export interface ParentQAActivity {
  child_id: string;
  child_name: string;
  questions_posted: number;
  replies_posted: number;
  helpful_replies: number;
  last_activity: string;
  recent_activities: Array<{
    type: 'question' | 'reply' | 'helpful';
    course_title: string;
    timestamp: string;
  }>;
  moderation_notices: Array<{
    action: string;
    reason: string;
    date: string;
  }>;
}
