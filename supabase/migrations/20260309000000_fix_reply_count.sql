-- ============================================================================
-- Fix: Accurate Reply Count (Approved Only)
-- Story: 7.4 - Threaded Q&A Discussion View
-- ============================================================================

-- 1. Update the function to only count approved replies
CREATE OR REPLACE FUNCTION update_question_reply_count()
RETURNS TRIGGER AS $$
BEGIN
  -- Handle Insert
  IF TG_OP = 'INSERT' THEN
    IF NEW.status = 'approved' THEN
      UPDATE qa_questions SET reply_count = reply_count + 1 WHERE id = NEW.question_id;
    END IF;
  
  -- Handle Update (status change)
  ELSIF TG_OP = 'UPDATE' THEN
    -- If status changed from not-approved to approved
    IF OLD.status != 'approved' AND NEW.status = 'approved' THEN
      UPDATE qa_questions SET reply_count = reply_count + 1 WHERE id = NEW.question_id;
    -- If status changed from approved to not-approved/deleted
    ELSIF OLD.status = 'approved' AND (NEW.status != 'approved' OR NEW.deleted_at IS NOT NULL) THEN
      UPDATE qa_questions SET reply_count = reply_count - 1 WHERE id = NEW.question_id;
    END IF;

  -- Handle Delete
  ELSIF TG_OP = 'DELETE' THEN
    IF OLD.status = 'approved' THEN
      UPDATE qa_questions SET reply_count = reply_count - 1 WHERE id = OLD.question_id;
    END IF;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Recalculate all reply counts to ensure existing data is correct
UPDATE qa_questions q
SET reply_count = (
  SELECT count(*)
  FROM qa_replies r
  WHERE r.question_id = q.id 
    AND r.status = 'approved' 
    AND r.deleted_at IS NULL
);

-- 3. Verify triggers exist (they should already exist from Story 7.1)
-- CREATE TRIGGER trigger_update_reply_count
-- AFTER INSERT OR UPDATE OR DELETE ON qa_replies
-- FOR EACH ROW EXECUTE FUNCTION update_question_reply_count();
