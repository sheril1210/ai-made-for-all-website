-- ============================================================================
-- Migration: Course Content Management Tables (Epic 3)
-- Created: 2025-12-11
-- Story: 3.1 - Database Schema for Courses, Modules & Enrollments
-- ============================================================================

-- ============================================================================
-- Enums
-- ============================================================================

CREATE TYPE dreyfus_stage_enum AS ENUM (
  'beginner',
  'intermediate',
  'competent',
  'proficient',
  'expert'
);

CREATE TYPE course_status_enum AS ENUM ('draft', 'published', 'archived');
CREATE TYPE content_type_enum AS ENUM ('video', 'text', 'mixed');
CREATE TYPE enrollment_status_enum AS ENUM ('active', 'completed', 'dropped');

-- ============================================================================
-- Table: courses (Course catalog)
-- ============================================================================

CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  short_description TEXT,
  dreyfus_stage dreyfus_stage_enum NOT NULL,
  age_group TEXT[] DEFAULT ARRAY[]::TEXT[],
  region TEXT[] DEFAULT ARRAY[]::TEXT[],
  thumbnail_url TEXT,
  status course_status_enum DEFAULT 'draft' NOT NULL,
  created_by UUID REFERENCES profiles(id),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL
);

COMMENT ON TABLE courses IS 'Course catalog with multi-region, age-appropriate content';
COMMENT ON COLUMN courses.slug IS 'URL-friendly unique identifier';
COMMENT ON COLUMN courses.age_group IS 'Array of age groups: [''10-13'', ''14-17'', ''18-22'']';
COMMENT ON COLUMN courses.region IS 'Array of regions: [''UAE'', ''India'']';

-- Indexes
CREATE INDEX idx_courses_slug ON courses(slug) WHERE deleted_at IS NULL;
CREATE INDEX idx_courses_status ON courses(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_courses_dreyfus_stage ON courses(dreyfus_stage) WHERE deleted_at IS NULL;
CREATE INDEX idx_courses_published ON courses(published_at) WHERE status = 'published' AND deleted_at IS NULL;

-- Enable RLS
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Anyone can read published courses"
  ON courses FOR SELECT
  USING (status = 'published' AND deleted_at IS NULL);

CREATE POLICY "Admins can manage all courses"
  ON courses FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name = 'admin'
        AND pr.deleted_at IS NULL
    )
  );

CREATE POLICY "Service role can manage all courses"
  ON courses FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- Trigger for updated_at
CREATE TRIGGER courses_updated_at
BEFORE UPDATE ON courses
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- Table: modules (Course modules)
-- ============================================================================

CREATE TABLE IF NOT EXISTS modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT,
  sequence INTEGER NOT NULL,
  content_type content_type_enum DEFAULT 'mixed' NOT NULL,
  content_url TEXT,
  estimated_duration INTEGER, -- minutes
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL,
  UNIQUE (course_id, sequence)
);

COMMENT ON TABLE modules IS 'Course modules with sequential ordering';
COMMENT ON COLUMN modules.sequence IS 'Display order within course (1, 2, 3, ...)';
COMMENT ON COLUMN modules.estimated_duration IS 'Estimated completion time in minutes';

-- Indexes
CREATE INDEX idx_modules_course_id ON modules(course_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_modules_sequence ON modules(course_id, sequence) WHERE deleted_at IS NULL;

-- Enable RLS
ALTER TABLE modules ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Anyone can read modules of published courses"
  ON modules FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM courses
      WHERE courses.id = modules.course_id
        AND courses.status = 'published'
        AND courses.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

CREATE POLICY "Admins can manage all modules"
  ON modules FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name = 'admin'
        AND pr.deleted_at IS NULL
    )
  );

CREATE POLICY "Service role can manage all modules"
  ON modules FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- Trigger for updated_at
CREATE TRIGGER modules_updated_at
BEFORE UPDATE ON modules
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- Table: course_prerequisites (Course dependencies)
-- ============================================================================

CREATE TABLE IF NOT EXISTS course_prerequisites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  prerequisite_course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE (course_id, prerequisite_course_id),
  CHECK (course_id != prerequisite_course_id)
);

COMMENT ON TABLE course_prerequisites IS 'Course dependency graph (prerequisite enforcement)';

-- Indexes
CREATE INDEX idx_course_prerequisites_course ON course_prerequisites(course_id);
CREATE INDEX idx_course_prerequisites_prereq ON course_prerequisites(prerequisite_course_id);

-- Enable RLS
ALTER TABLE course_prerequisites ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Anyone can read course prerequisites"
  ON course_prerequisites FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage prerequisites"
  ON course_prerequisites FOR ALL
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
-- Table: enrollments (User course enrollments)
-- ============================================================================

CREATE TABLE IF NOT EXISTS enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  enrolled_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  completed_at TIMESTAMPTZ,
  progress_percentage INTEGER DEFAULT 0 CHECK (progress_percentage BETWEEN 0 AND 100),
  last_accessed_at TIMESTAMPTZ,
  status enrollment_status_enum DEFAULT 'active' NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL,
  UNIQUE (user_id, course_id)
);

COMMENT ON TABLE enrollments IS 'User course enrollments and progress tracking';
COMMENT ON COLUMN enrollments.progress_percentage IS 'Overall course completion (0-100)';

-- Indexes
CREATE INDEX idx_enrollments_user_id ON enrollments(user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_enrollments_course_id ON enrollments(course_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_enrollments_status ON enrollments(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_enrollments_progress ON enrollments(user_id, progress_percentage) WHERE deleted_at IS NULL;

-- Enable RLS
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can read their own enrollments"
  ON enrollments FOR SELECT
  USING (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY "Users can create their own enrollments"
  ON enrollments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own enrollments"
  ON enrollments FOR UPDATE
  USING (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY "Teachers can read enrollments for their courses"
  ON enrollments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name = 'teacher'
        AND pr.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

CREATE POLICY "Parents can read their children's enrollments"
  ON enrollments FOR SELECT
  USING (
    is_parent_of(auth.uid(), user_id)
    AND deleted_at IS NULL
  );

CREATE POLICY "Service role can manage all enrollments"
  ON enrollments FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- Trigger for updated_at
CREATE TRIGGER enrollments_updated_at
BEFORE UPDATE ON enrollments
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- Helper Functions
-- ============================================================================

-- Check if user has completed prerequisite courses
CREATE OR REPLACE FUNCTION has_completed_prerequisites(p_user_id UUID, p_course_id UUID)
RETURNS BOOLEAN AS $$
  SELECT NOT EXISTS (
    SELECT 1
    FROM course_prerequisites cp
    WHERE cp.course_id = p_course_id
      AND NOT EXISTS (
        SELECT 1
        FROM enrollments e
        WHERE e.user_id = p_user_id
          AND e.course_id = cp.prerequisite_course_id
          AND e.status = 'completed'
          AND e.deleted_at IS NULL
      )
  );
$$ LANGUAGE SQL SECURITY DEFINER;

-- Get total module count for a course
CREATE OR REPLACE FUNCTION get_module_count(p_course_id UUID)
RETURNS INTEGER AS $$
  SELECT COUNT(*)::INTEGER
  FROM modules
  WHERE course_id = p_course_id
    AND deleted_at IS NULL;
$$ LANGUAGE SQL SECURITY DEFINER;

-- ============================================================================
-- End of Migration
-- ============================================================================
