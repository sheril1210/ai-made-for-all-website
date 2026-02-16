-- debug_dreyfus_data.sql
-- Run this to see exactly what the database sees for your enrollments

SELECT 
    p.email,
    c.title,
    c.dreyfus_stage,
    e.status as enrollment_status,
    e.progress_percentage,
    e.completed_at
FROM enrollments e
JOIN courses c ON c.id = e.course_id
LEFT JOIN profiles p ON p.id = e.user_id
ORDER BY p.email, c.title;

-- Also check if any courses are missing critical data
-- e.g. NULL dreyfus_stage
SELECT title, dreyfus_stage FROM courses WHERE dreyfus_stage IS NULL;
