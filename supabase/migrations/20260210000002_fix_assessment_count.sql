-- Fix for incorrect assessment count
-- Recalculate total_assessments_passed for all users based on actual passed attempts

UPDATE dreyfus_progression dp
SET total_assessments_passed = (
    SELECT COUNT(DISTINCT assessment_id)
    FROM student_assessment_attempts saa
    WHERE saa.user_id = dp.user_id
    AND saa.passed = TRUE
    AND saa.deleted_at IS NULL
);
