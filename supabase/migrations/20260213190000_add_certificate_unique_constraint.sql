-- ============================================================================
-- Migration: Add Certificate Unique Constraint & Cleanup
-- Description: Prevents multiple active certificates for the same user and course.
--              Includes data cleanup to remove existing duplicates.
-- ============================================================================

-- 1. Cleanup duplicates
-- Logic: Keep the record with a PDF URL (priority), then most recent created_at.
DO $$
DECLARE
  r RECORD;
  deleted_count INTEGER;
BEGIN
  RAISE NOTICE 'Starting duplicate certificate cleanup...';
  
  -- Iterate over groups of duplicates
  FOR r IN 
    SELECT user_id, course_id, COUNT(*) as cnt
    FROM certificates 
    WHERE deleted_at IS NULL 
    GROUP BY user_id, course_id 
    HAVING COUNT(*) > 1
  LOOP
    RAISE NOTICE 'Processing User % Course % with % records', r.user_id, r.course_id, r.cnt;

    -- Delete duplicates, keeping the best one
    WITH duplicates AS (
      SELECT id,
             ROW_NUMBER() OVER (
               PARTITION BY user_id, course_id 
               ORDER BY 
                 (pdf_url IS NOT NULL) DESC, -- 1. Prefer records with PDF
                 created_at DESC             -- 2. Prefer most recently created
             ) as rank
      FROM certificates
      WHERE user_id = r.user_id 
        AND course_id = r.course_id 
        AND deleted_at IS NULL
    )
    DELETE FROM certificates
    WHERE id IN (
      SELECT id FROM duplicates WHERE rank > 1
    );
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RAISE NOTICE 'Deleted % duplicate certificates', deleted_count;
  END LOOP;
  
  RAISE NOTICE 'Cleanup completed.';
END $$;

-- 2. Add Unique Index
-- We use a unique index with a WHERE clause to allow soft-deleted duplicates but enforce uniqueness for active ones.
CREATE UNIQUE INDEX IF NOT EXISTS idx_certificates_unique_user_course 
ON certificates(user_id, course_id) 
WHERE deleted_at IS NULL;

-- 3. Comment
COMMENT ON INDEX idx_certificates_unique_user_course IS 'Enforces one active certificate per user per course';
