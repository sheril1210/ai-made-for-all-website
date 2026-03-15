-- Migration: Allow teachers to manage courses shared with their classes
-- Reason: Required for the "Unshare" functionality which performs a soft delete (UPDATE deleted_at).

CREATE POLICY "Teachers can manage courses shared with their classes"
  ON teacher_shared_courses FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM teacher_classes
      WHERE teacher_classes.id = teacher_shared_courses.class_id
        AND teacher_classes.teacher_id = auth.uid()
    )
  );
