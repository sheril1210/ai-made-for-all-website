
-- Check available assessments for Beginner stage
SELECT 
    c.id as course_id, 
    c.title as course_title, 
    c.dreyfus_stage, 
    COUNT(a.id) as assessment_count
FROM courses c
JOIN modules m ON m.course_id = c.id
JOIN assessments a ON a.module_id = m.id
WHERE c.dreyfus_stage = 'beginner'
GROUP BY c.id, c.title, c.dreyfus_stage;

-- Check total assessments for beginner
SELECT COUNT(a.id) as total_beginner_assessments
FROM courses c
JOIN modules m ON m.course_id = c.id
JOIN assessments a ON a.module_id = m.id
WHERE c.dreyfus_stage = 'beginner';

-- Check user progress (grabbing the first user found in dreyfus_progression for sample)
SELECT 
    dp.user_id,
    dp.current_stage,
    dp.beginner_courses_completed,
    dp.beginner_assessments_passed,
    dsr.required_courses,
    dsr.required_assessments
FROM dreyfus_progression dp
JOIN dreyfus_stage_requirements dsr ON dsr.stage = 'beginner'
LIMIT 5;
