-- ============================================================================
-- Migration: Teacher Resources & Class Management Tables (Epic 8)
-- Created: 2025-12-11
-- Story: 8.1 - Lesson Plan Database Schema & Resource Management
-- ============================================================================

-- ============================================================================
-- Enums
-- ============================================================================

CREATE TYPE resource_type_enum AS ENUM ('pdf', 'pptx', 'docx', 'image', 'other');
CREATE TYPE lesson_plan_status_enum AS ENUM ('draft', 'published', 'archived');

-- ============================================================================
-- Table: lesson_plans (Teacher resources)
-- ============================================================================

CREATE TABLE IF NOT EXISTS lesson_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  subject TEXT NOT NULL,
  age_group TEXT[] DEFAULT ARRAY[]::TEXT[],
  dreyfus_stage dreyfus_stage_enum NOT NULL,
  duration_minutes INTEGER,
  learning_objectives JSONB NOT NULL,
  materials_needed JSONB,
  procedure TEXT NOT NULL,
  assessment_ideas TEXT,
  file_url TEXT,
  created_by UUID REFERENCES profiles(id),
  status lesson_plan_status_enum DEFAULT 'draft' NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL
);

COMMENT ON TABLE lesson_plans IS 'Teacher lesson plans with structured content';
COMMENT ON COLUMN lesson_plans.learning_objectives IS 'JSONB array: ["Objective 1", "Objective 2", ...]';
COMMENT ON COLUMN lesson_plans.materials_needed IS 'JSONB array: ["Material 1", "Material 2", ...]';
COMMENT ON COLUMN lesson_plans.procedure IS 'Lesson procedure (markdown or HTML)';
COMMENT ON COLUMN lesson_plans.file_url IS 'Supabase Storage path to downloadable PDF';

-- Indexes
CREATE INDEX idx_lesson_plans_subject ON lesson_plans(subject) WHERE deleted_at IS NULL;
CREATE INDEX idx_lesson_plans_dreyfus_stage ON lesson_plans(dreyfus_stage) WHERE deleted_at IS NULL;
CREATE INDEX idx_lesson_plans_status ON lesson_plans(status) WHERE deleted_at IS NULL;

-- Enable RLS
ALTER TABLE lesson_plans ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Teachers can read published lesson plans"
  ON lesson_plans FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name IN ('teacher', 'admin')
        AND pr.deleted_at IS NULL
    )
    AND status = 'published'
    AND deleted_at IS NULL
  );

CREATE POLICY "Admins can manage all lesson plans"
  ON lesson_plans FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name = 'admin'
        AND pr.deleted_at IS NULL
    )
  );

CREATE POLICY "Service role can manage all lesson plans"
  ON lesson_plans FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- Trigger for updated_at
CREATE TRIGGER lesson_plans_updated_at
BEFORE UPDATE ON lesson_plans
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- Table: lesson_plan_resources (Supplemental files)
-- ============================================================================

CREATE TABLE IF NOT EXISTS lesson_plan_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_plan_id UUID NOT NULL REFERENCES lesson_plans(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  resource_type resource_type_enum NOT NULL,
  file_url TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL
);

COMMENT ON TABLE lesson_plan_resources IS 'Supplemental resources (PDFs, worksheets, slides)';
COMMENT ON COLUMN lesson_plan_resources.file_url IS 'Supabase Storage path';

-- Indexes
CREATE INDEX idx_lesson_plan_resources_lesson_plan ON lesson_plan_resources(lesson_plan_id) WHERE deleted_at IS NULL;

-- Enable RLS
ALTER TABLE lesson_plan_resources ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Teachers can read resources for published plans"
  ON lesson_plan_resources FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name IN ('teacher', 'admin')
        AND pr.deleted_at IS NULL
    )
    AND EXISTS (
      SELECT 1 FROM lesson_plans
      WHERE lesson_plans.id = lesson_plan_resources.lesson_plan_id
        AND lesson_plans.status = 'published'
        AND lesson_plans.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

CREATE POLICY "Admins can manage all resources"
  ON lesson_plan_resources FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name = 'admin'
        AND pr.deleted_at IS NULL
    )
  );

-- ============================================================================
-- Table: teacher_classes (Teacher-created class groups)
-- ============================================================================

CREATE TABLE IF NOT EXISTS teacher_classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  class_name TEXT NOT NULL,
  description TEXT,
  school_year TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL
);

COMMENT ON TABLE teacher_classes IS 'Teacher-created class groups for student management';
COMMENT ON COLUMN teacher_classes.school_year IS 'E.g., "2024-2025", "2025-2026"';

-- Indexes
CREATE INDEX idx_teacher_classes_teacher_id ON teacher_classes(teacher_id) WHERE deleted_at IS NULL;

-- Enable RLS
ALTER TABLE teacher_classes ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Teachers can read their own classes"
  ON teacher_classes FOR SELECT
  USING (auth.uid() = teacher_id AND deleted_at IS NULL);

CREATE POLICY "Teachers can manage their own classes"
  ON teacher_classes FOR ALL
  USING (auth.uid() = teacher_id);

CREATE POLICY "Service role can manage all classes"
  ON teacher_classes FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- Trigger for updated_at
CREATE TRIGGER teacher_classes_updated_at
BEFORE UPDATE ON teacher_classes
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- Table: teacher_class_students (Class membership)
-- ============================================================================

CREATE TABLE IF NOT EXISTS teacher_class_students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID NOT NULL REFERENCES teacher_classes(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL,
  UNIQUE (class_id, student_id)
);

COMMENT ON TABLE teacher_class_students IS 'Many-to-many: students enrolled in teacher classes';

-- Indexes
CREATE INDEX idx_teacher_class_students_class ON teacher_class_students(class_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_teacher_class_students_student ON teacher_class_students(student_id) WHERE deleted_at IS NULL;

-- Enable RLS
ALTER TABLE teacher_class_students ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Teachers can read students in their classes"
  ON teacher_class_students FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM teacher_classes
      WHERE teacher_classes.id = teacher_class_students.class_id
        AND teacher_classes.teacher_id = auth.uid()
        AND teacher_classes.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

CREATE POLICY "Teachers can manage students in their classes"
  ON teacher_class_students FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM teacher_classes
      WHERE teacher_classes.id = teacher_class_students.class_id
        AND teacher_classes.teacher_id = auth.uid()
    )
  );

CREATE POLICY "Students can read their own class memberships"
  ON teacher_class_students FOR SELECT
  USING (auth.uid() = student_id AND deleted_at IS NULL);

CREATE POLICY "Service role can manage all class students"
  ON teacher_class_students FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- ============================================================================
-- Table: teacher_shared_courses (Course assignments to classes)
-- ============================================================================

CREATE TABLE IF NOT EXISTS teacher_shared_courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID NOT NULL REFERENCES teacher_classes(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  shared_by UUID NOT NULL REFERENCES profiles(id),
  shared_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL
);

COMMENT ON TABLE teacher_shared_courses IS 'Courses assigned by teachers to their classes';

-- Indexes
CREATE INDEX idx_teacher_shared_courses_class ON teacher_shared_courses(class_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_teacher_shared_courses_course ON teacher_shared_courses(course_id) WHERE deleted_at IS NULL;

-- Enable RLS
ALTER TABLE teacher_shared_courses ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Teachers can read courses shared with their classes"
  ON teacher_shared_courses FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM teacher_classes
      WHERE teacher_classes.id = teacher_shared_courses.class_id
        AND teacher_classes.teacher_id = auth.uid()
        AND teacher_classes.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

CREATE POLICY "Teachers can share courses with their classes"
  ON teacher_shared_courses FOR INSERT
  WITH CHECK (
    auth.uid() = shared_by
    AND EXISTS (
      SELECT 1 FROM teacher_classes
      WHERE teacher_classes.id = teacher_shared_courses.class_id
        AND teacher_classes.teacher_id = auth.uid()
    )
  );

CREATE POLICY "Students can read courses shared with their classes"
  ON teacher_shared_courses FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM teacher_class_students
      WHERE teacher_class_students.class_id = teacher_shared_courses.class_id
        AND teacher_class_students.student_id = auth.uid()
        AND teacher_class_students.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

CREATE POLICY "Service role can manage all shared courses"
  ON teacher_shared_courses FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- ============================================================================
-- Helper Functions
-- ============================================================================

-- Get student count for a class
CREATE OR REPLACE FUNCTION get_class_student_count(p_class_id UUID)
RETURNS INTEGER AS $$
  SELECT COUNT(*)::INTEGER
  FROM teacher_class_students
  WHERE class_id = p_class_id
    AND deleted_at IS NULL;
$$ LANGUAGE SQL SECURITY DEFINER;

-- Check if student is in teacher's class
CREATE OR REPLACE FUNCTION is_student_in_class(p_teacher_id UUID, p_student_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM teacher_classes tc
    JOIN teacher_class_students tcs ON tcs.class_id = tc.id
    WHERE tc.teacher_id = p_teacher_id
      AND tcs.student_id = p_student_id
      AND tc.deleted_at IS NULL
      AND tcs.deleted_at IS NULL
  );
$$ LANGUAGE SQL SECURITY DEFINER;

-- ============================================================================
-- End of Migration
-- ============================================================================
