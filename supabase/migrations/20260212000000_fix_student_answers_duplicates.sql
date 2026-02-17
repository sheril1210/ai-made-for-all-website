-- ============================================================================
-- Migration: Add unique constraint to student_answers to prevent duplicates
-- Created: 2026-02-12
-- Goal: Fix "Failed to save answer" caused by race conditions during auto-save
-- ============================================================================

-- 1. Clean up existing duplicates (keep most recently updated row)
WITH duplicates AS (
    SELECT id, 
           ROW_NUMBER() OVER (
               PARTITION BY attempt_id, question_id 
               ORDER BY updated_at DESC, created_at DESC
           ) as row_num
    FROM student_answers
    WHERE deleted_at IS NULL
)
UPDATE student_answers
SET deleted_at = now()
WHERE id IN (
    SELECT id FROM duplicates WHERE row_num > 1
);

-- 2. Add unique constraint to prevent future duplicates
-- This enables atomic 'upsert' operations in the application code
ALTER TABLE student_answers
ADD CONSTRAINT student_answers_attempt_question_key 
UNIQUE (attempt_id, question_id);

COMMENT ON CONSTRAINT student_answers_attempt_question_key ON student_answers 
IS 'Ensures only one answer exist per question in a single assessment attempt. Critical for atomic upserts.';
