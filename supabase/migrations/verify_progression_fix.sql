-- Verification Script: Check for Discrepancies between Dreyfus Progression and Actual Data

WITH computed_counts AS (
    SELECT 
        e.user_id,
        COUNT(DISTINCT CASE WHEN c.dreyfus_stage = 'beginner' THEN e.course_id END) as beginner_calc,
        COUNT(DISTINCT CASE WHEN c.dreyfus_stage = 'intermediate' THEN e.course_id END) as intermediate_calc,
        COUNT(DISTINCT CASE WHEN c.dreyfus_stage = 'competent' THEN e.course_id END) as competent_calc,
        COUNT(DISTINCT CASE WHEN c.dreyfus_stage = 'proficient' THEN e.course_id END) as proficient_calc,
        COUNT(DISTINCT CASE WHEN c.dreyfus_stage = 'expert' THEN e.course_id END) as expert_calc
    FROM enrollments e
    JOIN courses c ON e.course_id = c.id
    WHERE e.status = 'completed' AND e.progress_percentage = 100 AND e.deleted_at IS NULL
    GROUP BY e.user_id
),
assessment_counts AS (
    SELECT 
        user_id,
        COUNT(DISTINCT assessment_id) as assessments_calc
    FROM student_assessment_attempts
    WHERE passed = TRUE AND deleted_at IS NULL
    GROUP BY user_id
)
SELECT 
    dp.user_id,
    dp.current_stage,
    -- Beginner
    dp.beginner_courses_completed as stored_beginner,
    COALESCE(cc.beginner_calc, 0) as actual_beginner,
    -- Assessments
    dp.total_assessments_passed as stored_assessments,
    COALESCE(ac.assessments_calc, 0) as actual_assessments,
    -- Status
    CASE 
        WHEN dp.beginner_courses_completed = COALESCE(cc.beginner_calc, 0) AND
             dp.total_assessments_passed = COALESCE(ac.assessments_calc, 0)
        THEN 'OK' 
        ELSE 'MISMATCH' 
    END as status
FROM dreyfus_progression dp
LEFT JOIN computed_counts cc ON dp.user_id = cc.user_id
LEFT JOIN assessment_counts ac ON dp.user_id = ac.user_id
WHERE dp.beginner_courses_completed != COALESCE(cc.beginner_calc, 0)
   OR dp.total_assessments_passed != COALESCE(ac.assessments_calc, 0);

-- If this query returns NO rows, then all data is consistent!
