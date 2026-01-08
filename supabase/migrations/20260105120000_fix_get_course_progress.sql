-- Fix get_course_progress to calculate based on TOTAL modules in course, not just progress records.

CREATE OR REPLACE FUNCTION get_course_progress(p_user_id UUID, p_course_id UUID)
RETURNS INTEGER AS $$
  SELECT COALESCE(
    ROUND(
      (
        -- Count only COMPLETED progress records
        (SELECT COUNT(*) 
         FROM module_progress 
         WHERE user_id = p_user_id 
           AND course_id = p_course_id 
           AND status = 'completed' 
           AND deleted_at IS NULL)::DECIMAL 
        /
        -- Divide by TOTAL modules in the course
        NULLIF((SELECT COUNT(*) 
                FROM modules 
                WHERE course_id = p_course_id 
                  AND deleted_at IS NULL)::DECIMAL, 0)
      ) * 100
    ),
    0
  )::INTEGER;
$$ LANGUAGE SQL SECURITY DEFINER;
