-- Migration: Allow students to access archived assessments they have attempted
-- Story: 5.12.1

-- Policy: Students can view archived assessments they have attempted
CREATE POLICY "Students can view archived assessments they have attempted"
ON assessments FOR SELECT
USING (
  status = 'archived' 
  AND deleted_at IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM student_assessment_attempts saa
    WHERE saa.assessment_id = assessments.id
      AND saa.user_id = auth.uid()
      AND saa.deleted_at IS NULL
  )
);

-- Policy: Students can view questions of archived assessments they have attempted
CREATE POLICY "Students can view questions of archived assessments they have attempted"
ON questions FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM assessments a
    JOIN student_assessment_attempts saa ON saa.assessment_id = a.id
    WHERE a.id = questions.assessment_id
      AND a.status = 'archived'
      AND a.deleted_at IS NOT NULL
      AND saa.user_id = auth.uid()
      AND saa.deleted_at IS NULL
  )
);
