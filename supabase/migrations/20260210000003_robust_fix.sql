-- Robust Fix for Missing Progression & Assessment Count

-- 1. Ensure dreyfus_progression exists for all users with attempts
INSERT INTO dreyfus_progression (user_id, current_stage)
SELECT DISTINCT user_id, 'beginner'::dreyfus_stage_enum
FROM student_assessment_attempts
WHERE user_id NOT IN (SELECT user_id FROM dreyfus_progression)
ON CONFLICT (user_id) DO NOTHING;

-- 2. Recalculate total_assessments_passed for all users
UPDATE dreyfus_progression dp
SET total_assessments_passed = (
    SELECT COUNT(DISTINCT assessment_id)
    FROM student_assessment_attempts saa
    WHERE saa.user_id = dp.user_id
    AND saa.passed = TRUE
    AND saa.deleted_at IS NULL
);

-- 3. Verify the update
SELECT * FROM dreyfus_progression;
