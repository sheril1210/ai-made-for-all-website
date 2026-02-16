-- check_data_science_enrollment.sql
SELECT 
    c.title,
    c.dreyfus_stage,
    e.status,
    e.progress_percentage,
    e.completed_at
FROM enrollments e
JOIN courses c ON c.id = e.course_id
WHERE e.user_id = (SELECT id FROM profiles LIMIT 1) -- Assumes single user or picks first
AND c.title ILIKE '%Data Science%';
