-- ============================================================================
-- Migration: Enhanced Q&A Flagging & Auto-Moderation
-- Story: 7.6 - Student Content Flagging for Moderation
-- Created: 2026-03-09
-- ============================================================================

-- 1. Update flag_reason_enum to include 'off_topic'
-- Note: PostgreSQL doesn't support IF NOT EXISTS for adding enum values in a transaction.
-- We use a DO block to check if it exists.
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type t JOIN pg_enum e ON t.oid = e.enumtypid WHERE t.typname = 'flag_reason_enum' AND e.enumlabel = 'off_topic') THEN
    ALTER TYPE flag_reason_enum ADD VALUE 'off_topic';
  END IF;
END $$;

-- 2. Add Unique Constraint to qa_flags to prevent duplicate reports per user
-- First, clean up any existing duplicates if they exist (though unlikely in current state)
DELETE FROM qa_flags a USING qa_flags b
WHERE a.id < b.id 
  AND a.user_id = b.user_id 
  AND a.flaggable_type = b.flaggable_type 
  AND a.flaggable_id = b.flaggable_id;

ALTER TABLE qa_flags ADD CONSTRAINT qa_flags_user_flaggable_unique UNIQUE (user_id, flaggable_type, flaggable_id);

-- 3. Trigger Function for Auto-Moderation & Notifications
CREATE OR REPLACE FUNCTION handle_content_flagging()
RETURNS TRIGGER AS $$
DECLARE
  v_flag_count INTEGER;
  v_course_id UUID;
  v_course_title TEXT;
BEGIN
  -- Count total pending flags for this content
  SELECT COUNT(*) INTO v_flag_count
  FROM qa_flags
  WHERE flaggable_type = NEW.flaggable_type
    AND flaggable_id = NEW.flaggable_id
    AND status = 'pending'
    AND deleted_at IS NULL;

  -- Threshold reached (3+ flags)
  IF v_flag_count >= 3 THEN
    -- Update content status to 'flagged' (hides it from students)
    IF NEW.flaggable_type = 'question' THEN
      UPDATE qa_questions SET status = 'flagged' WHERE id = NEW.flaggable_id;
      
      -- Get course info for notification
      SELECT course_id INTO v_course_id FROM qa_questions WHERE id = NEW.flaggable_id;
    ELSE
      UPDATE qa_replies SET status = 'flagged' WHERE id = NEW.flaggable_id;
      
      -- Get course info from parent question
      SELECT q.course_id INTO v_course_id 
      FROM qa_replies r
      JOIN qa_questions q ON q.id = r.question_id
      WHERE r.id = NEW.flaggable_id;
    END IF;

    -- Fetch course title
    SELECT title INTO v_course_title FROM courses WHERE id = v_course_id;

    -- Notification logic is handled app-side via server actions/triggers
    -- But we could log it here if needed.
    RAISE NOTICE 'Content % (%) in course % reached flag threshold', NEW.flaggable_id, NEW.flaggable_type, v_course_title;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Apply Trigger
DROP TRIGGER IF EXISTS trg_qa_flag_moderation ON qa_flags;
CREATE TRIGGER trg_qa_flag_moderation
AFTER INSERT ON qa_flags
FOR EACH ROW
EXECUTE FUNCTION handle_content_flagging();

-- 5. Comments
COMMENT ON CONSTRAINT qa_flags_user_flaggable_unique ON qa_flags IS 'Prevents a user from flagging the same content multiple times';
COMMENT ON FUNCTION handle_content_flagging IS 'Auto-moderation threshold handling (3+ flags sets status to flagged)';
