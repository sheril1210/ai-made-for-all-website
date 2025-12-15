-- ============================================================================
-- Migration: Course-Level Q&A & Peer Learning Tables (Epic 7)
-- Created: 2025-12-11
-- Story: 7.1 - Q&A Database Schema with Moderation & Soft Delete
-- ============================================================================

-- ============================================================================
-- Enums
-- ============================================================================

-- Create enums only if they don't exist (idempotent)
DO $$ BEGIN
  CREATE TYPE moderation_status_enum AS ENUM (
    'pending_moderation',
    'approved',
    'rejected',
    'flagged'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE flag_reason_enum AS ENUM ('spam', 'inappropriate', 'offensive', 'other');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE flag_status_enum AS ENUM ('pending', 'reviewed_approved', 'reviewed_removed');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE moderation_action_enum AS ENUM ('approved', 'rejected', 'flagged', 'removed', 'restored');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Use qa_content_type_enum to avoid conflict with course content_type_enum
DO $$ BEGIN
  CREATE TYPE qa_content_type_enum AS ENUM ('question', 'reply');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- ============================================================================
-- Table: qa_questions (Student questions)
-- ============================================================================

CREATE TABLE IF NOT EXISTS qa_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  module_id UUID REFERENCES modules(id) ON DELETE SET NULL,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (LENGTH(title) <= 200),
  body TEXT NOT NULL,
  status moderation_status_enum DEFAULT 'pending_moderation' NOT NULL,
  moderation_reason TEXT,
  upvotes INTEGER DEFAULT 0,
  reply_count INTEGER DEFAULT 0,
  is_answered BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL
);

COMMENT ON TABLE qa_questions IS 'Student questions with moderation workflow';
COMMENT ON COLUMN qa_questions.title IS 'Question title (max 200 chars)';
COMMENT ON COLUMN qa_questions.status IS 'All content requires moderation before display';
COMMENT ON COLUMN qa_questions.is_answered IS 'TRUE if answer marked as helpful';

-- Indexes
CREATE INDEX idx_qa_questions_course_id ON qa_questions(course_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_qa_questions_module_id ON qa_questions(module_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_qa_questions_user_id ON qa_questions(user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_qa_questions_status ON qa_questions(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_qa_questions_upvotes ON qa_questions(upvotes DESC) WHERE deleted_at IS NULL;

-- Enable RLS
ALTER TABLE qa_questions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can read approved questions"
  ON qa_questions FOR SELECT
  USING (status = 'approved' AND deleted_at IS NULL);

CREATE POLICY "Users can read their own questions (any status)"
  ON qa_questions FOR SELECT
  USING (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY "Users can insert questions (creates as pending)"
  ON qa_questions FOR INSERT
  WITH CHECK (auth.uid() = user_id AND status = 'pending_moderation');

CREATE POLICY "Users can update their own pending questions"
  ON qa_questions FOR UPDATE
  USING (
    auth.uid() = user_id
    AND status = 'pending_moderation'
    AND deleted_at IS NULL
    AND created_at > (now() - INTERVAL '5 minutes')
  );

CREATE POLICY "Teachers can read all questions for moderation"
  ON qa_questions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name IN ('teacher', 'admin')
        AND pr.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

CREATE POLICY "Teachers can update question status (moderation)"
  ON qa_questions FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name IN ('teacher', 'admin')
        AND pr.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

CREATE POLICY "Service role can manage all questions"
  ON qa_questions FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- Trigger for updated_at
CREATE TRIGGER qa_questions_updated_at
BEFORE UPDATE ON qa_questions
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- Table: qa_replies (Replies to questions)
-- ============================================================================

CREATE TABLE IF NOT EXISTS qa_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES qa_questions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  status moderation_status_enum DEFAULT 'pending_moderation' NOT NULL,
  moderation_reason TEXT,
  upvotes INTEGER DEFAULT 0,
  is_helpful BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL
);

COMMENT ON TABLE qa_replies IS 'Replies to questions with moderation';
COMMENT ON COLUMN qa_replies.is_helpful IS 'Marked by question author or teacher';

-- Indexes
CREATE INDEX idx_qa_replies_question_id ON qa_replies(question_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_qa_replies_user_id ON qa_replies(user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_qa_replies_status ON qa_replies(status) WHERE deleted_at IS NULL;

-- Enable RLS
ALTER TABLE qa_replies ENABLE ROW LEVEL SECURITY;

-- RLS Policies (same pattern as questions)
CREATE POLICY "Users can read approved replies"
  ON qa_replies FOR SELECT
  USING (status = 'approved' AND deleted_at IS NULL);

CREATE POLICY "Users can read their own replies"
  ON qa_replies FOR SELECT
  USING (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY "Users can insert replies"
  ON qa_replies FOR INSERT
  WITH CHECK (auth.uid() = user_id AND status = 'pending_moderation');

CREATE POLICY "Users can update their own pending replies"
  ON qa_replies FOR UPDATE
  USING (
    auth.uid() = user_id
    AND status = 'pending_moderation'
    AND deleted_at IS NULL
    AND created_at > (now() - INTERVAL '5 minutes')
  );

CREATE POLICY "Teachers can read all replies"
  ON qa_replies FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name IN ('teacher', 'admin')
        AND pr.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

CREATE POLICY "Teachers can update reply status"
  ON qa_replies FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name IN ('teacher', 'admin')
        AND pr.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

CREATE POLICY "Service role can manage all replies"
  ON qa_replies FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- Trigger for updated_at
CREATE TRIGGER qa_replies_updated_at
BEFORE UPDATE ON qa_replies
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- Table: qa_votes (Upvote tracking)
-- ============================================================================

CREATE TABLE IF NOT EXISTS qa_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  votable_type qa_content_type_enum NOT NULL,
  votable_id UUID NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE (user_id, votable_type, votable_id)
);

COMMENT ON TABLE qa_votes IS 'Upvote tracking - prevents duplicate votes';

-- Indexes
CREATE INDEX idx_qa_votes_user_id ON qa_votes(user_id);
CREATE INDEX idx_qa_votes_votable ON qa_votes(votable_type, votable_id);

-- Enable RLS
ALTER TABLE qa_votes ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can read their own votes"
  ON qa_votes FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own votes"
  ON qa_votes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- Table: qa_flags (Content flagging for moderation)
-- ============================================================================

CREATE TABLE IF NOT EXISTS qa_flags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  flaggable_type qa_content_type_enum NOT NULL,
  flaggable_id UUID NOT NULL,
  reason flag_reason_enum NOT NULL,
  details TEXT,
  status flag_status_enum DEFAULT 'pending' NOT NULL,
  reviewed_by UUID REFERENCES profiles(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL
);

COMMENT ON TABLE qa_flags IS 'User-reported inappropriate content';

-- Indexes
CREATE INDEX idx_qa_flags_flaggable ON qa_flags(flaggable_type, flaggable_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_qa_flags_status ON qa_flags(status) WHERE deleted_at IS NULL;

-- Enable RLS
ALTER TABLE qa_flags ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can insert flags"
  ON qa_flags FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Teachers can read all flags"
  ON qa_flags FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name IN ('teacher', 'admin')
        AND pr.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

CREATE POLICY "Teachers can update flags (review)"
  ON qa_flags FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name IN ('teacher', 'admin')
        AND pr.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

-- ============================================================================
-- Table: moderation_log (Audit log - IMMUTABLE, NO SOFT DELETE)
-- ============================================================================

CREATE TABLE IF NOT EXISTS moderation_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  moderator_id UUID NOT NULL REFERENCES profiles(id),
  action moderation_action_enum NOT NULL,
  content_type qa_content_type_enum NOT NULL,
  content_id UUID NOT NULL,
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
  -- NO deleted_at - Immutable audit log (FR102 compliance)
);

COMMENT ON TABLE moderation_log IS 'Immutable moderation audit log (FR102 compliance) - NO SOFT DELETE';

-- Indexes
CREATE INDEX idx_moderation_log_moderator ON moderation_log(moderator_id);
CREATE INDEX idx_moderation_log_content ON moderation_log(content_type, content_id);
CREATE INDEX idx_moderation_log_date ON moderation_log(created_at DESC);

-- Enable RLS
ALTER TABLE moderation_log ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Teachers can read moderation logs"
  ON moderation_log FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name IN ('teacher', 'admin')
        AND pr.deleted_at IS NULL
    )
  );

CREATE POLICY "Service role can insert to moderation log"
  ON moderation_log FOR INSERT
  WITH CHECK (auth.jwt() ->> 'role' = 'service_role');

-- ============================================================================
-- Helper Functions & Triggers
-- ============================================================================

-- Increment upvote count
CREATE OR REPLACE FUNCTION increment_upvote(p_votable_type TEXT, p_votable_id UUID)
RETURNS void AS $$
BEGIN
  IF p_votable_type = 'question' THEN
    UPDATE qa_questions SET upvotes = upvotes + 1 WHERE id = p_votable_id;
  ELSIF p_votable_type = 'reply' THEN
    UPDATE qa_replies SET upvotes = upvotes + 1 WHERE id = p_votable_id;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update question reply count when reply added/deleted
CREATE OR REPLACE FUNCTION update_question_reply_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE qa_questions SET reply_count = reply_count + 1 WHERE id = NEW.question_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE qa_questions SET reply_count = reply_count - 1 WHERE id = OLD.question_id;
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_reply_count
AFTER INSERT OR DELETE ON qa_replies
FOR EACH ROW EXECUTE FUNCTION update_question_reply_count();

-- ============================================================================
-- End of Migration
-- ============================================================================
