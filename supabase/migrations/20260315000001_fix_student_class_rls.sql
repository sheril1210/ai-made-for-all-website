-- Migration: Allow students to read classes they are members of
-- Reason: Required to display teacher names for shared courses on the student dashboard.

CREATE POLICY "Students can read classes they are members of"
  ON teacher_classes FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM teacher_class_students
      WHERE teacher_class_students.class_id = teacher_classes.id
        AND teacher_class_students.student_id = auth.uid()
        AND teacher_class_students.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );
