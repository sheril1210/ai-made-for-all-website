-- ============================================================================
-- Migration: Dreyfus Progression & Certificate System Tables (Epic 6)
-- Created: 2025-12-11
-- Story: 6.1 - Dreyfus Progression Database Schema & Calculation Logic
-- ============================================================================

-- ============================================================================
-- Table: dreyfus_progression (User skill progression tracking)
-- ============================================================================

CREATE TABLE IF NOT EXISTS dreyfus_progression (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  current_stage dreyfus_stage_enum DEFAULT 'beginner' NOT NULL,
  beginner_courses_completed INTEGER DEFAULT 0,
  intermediate_courses_completed INTEGER DEFAULT 0,
  competent_courses_completed INTEGER DEFAULT 0,
  proficient_courses_completed INTEGER DEFAULT 0,
  expert_courses_completed INTEGER DEFAULT 0,
  total_assessments_passed INTEGER DEFAULT 0,
  total_learning_hours INTEGER DEFAULT 0,
  last_progression_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL
);

COMMENT ON TABLE dreyfus_progression IS 'User skill progression through Dreyfus stages (beginner → expert)';
COMMENT ON COLUMN dreyfus_progression.total_learning_hours IS 'Total hours spent learning across all courses';
COMMENT ON COLUMN dreyfus_progression.last_progression_date IS 'Date of last stage advancement';

-- Indexes
CREATE INDEX idx_dreyfus_progression_user_id ON dreyfus_progression(user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_dreyfus_progression_stage ON dreyfus_progression(current_stage) WHERE deleted_at IS NULL;

-- Enable RLS
ALTER TABLE dreyfus_progression ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can read their own progression"
  ON dreyfus_progression FOR SELECT
  USING (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY "Parents can read their children's progression"
  ON dreyfus_progression FOR SELECT
  USING (
    is_parent_of(auth.uid(), user_id)
    AND deleted_at IS NULL
  );

CREATE POLICY "Service role can manage all progressions"
  ON dreyfus_progression FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- Trigger for updated_at
CREATE TRIGGER dreyfus_progression_updated_at
BEFORE UPDATE ON dreyfus_progression
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- Table: dreyfus_stage_requirements (Reference data for stage advancement)
-- ============================================================================

CREATE TABLE IF NOT EXISTS dreyfus_stage_requirements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stage dreyfus_stage_enum UNIQUE NOT NULL,
  required_courses INTEGER NOT NULL,
  required_assessments INTEGER NOT NULL,
  required_hours INTEGER,
  next_stage TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

COMMENT ON TABLE dreyfus_stage_requirements IS 'Stage advancement requirements (read-only reference data)';
COMMENT ON COLUMN dreyfus_stage_requirements.next_stage IS 'NULL for expert (highest stage)';

-- Seed requirements data
INSERT INTO dreyfus_stage_requirements (stage, required_courses, required_assessments, required_hours, next_stage) VALUES
  ('beginner', 0, 0, NULL, 'intermediate'),
  ('intermediate', 2, 4, NULL, 'competent'),
  ('competent', 3, 6, NULL, 'proficient'),
  ('proficient', 4, 8, NULL, 'expert'),
  ('expert', 5, 10, NULL, NULL)
ON CONFLICT (stage) DO NOTHING;

-- Enable RLS
ALTER TABLE dreyfus_stage_requirements ENABLE ROW LEVEL SECURITY;

-- RLS Policies (read-only for all authenticated users)
CREATE POLICY "Anyone can read stage requirements"
  ON dreyfus_stage_requirements FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Service role can manage requirements"
  ON dreyfus_stage_requirements FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- ============================================================================
-- Table: certificates (Course completion certificates)
-- ============================================================================

CREATE TABLE IF NOT EXISTS certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  certificate_number TEXT UNIQUE NOT NULL,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  course_title TEXT NOT NULL,
  dreyfus_stage TEXT NOT NULL,
  completion_date DATE NOT NULL,
  issued_date TIMESTAMPTZ DEFAULT now() NOT NULL,
  pdf_url TEXT,
  verification_url TEXT NOT NULL,
  is_revoked BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL
);

COMMENT ON TABLE certificates IS 'Course completion certificates with verification - snapshots data at generation';
COMMENT ON COLUMN certificates.certificate_number IS 'Format: AIFA-YYYY-XXXXXXXX (e.g., AIFA-2025-A3F2B7D9)';
COMMENT ON COLUMN certificates.full_name IS 'Snapshot of user name at certificate generation';
COMMENT ON COLUMN certificates.course_title IS 'Snapshot of course title at certificate generation';
COMMENT ON COLUMN certificates.dreyfus_stage IS 'Snapshot of Dreyfus stage at completion';
COMMENT ON COLUMN certificates.is_revoked IS 'TRUE if certificate revoked (academic misconduct)';

-- Indexes
CREATE INDEX idx_certificates_user_id ON certificates(user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_certificates_course_id ON certificates(course_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_certificates_number ON certificates(certificate_number);
CREATE INDEX idx_certificates_active ON certificates(user_id, is_revoked) WHERE deleted_at IS NULL AND is_revoked = FALSE;

-- Enable RLS
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can read their own certificates"
  ON certificates FOR SELECT
  USING (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY "Parents can read their children's certificates"
  ON certificates FOR SELECT
  USING (
    is_parent_of(auth.uid(), user_id)
    AND deleted_at IS NULL
  );

CREATE POLICY "Public verification allows reading by certificate number"
  ON certificates FOR SELECT
  USING (deleted_at IS NULL); -- Public verification API checks certificate_number

CREATE POLICY "Service role can manage all certificates"
  ON certificates FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- ============================================================================
-- Helper Functions
-- ============================================================================

-- Calculate Dreyfus stage based on user progress (MVP: beginner → intermediate only)
CREATE OR REPLACE FUNCTION calculate_dreyfus_stage(p_user_id UUID)
RETURNS TEXT AS $$
DECLARE
  v_beginner_count INTEGER;
  v_intermediate_count INTEGER;
  v_assessments_passed INTEGER;
  v_current_stage TEXT := 'beginner';
BEGIN
  -- Count completed courses by stage
  SELECT
    COUNT(CASE WHEN c.dreyfus_stage = 'beginner' THEN 1 END),
    COUNT(CASE WHEN c.dreyfus_stage = 'intermediate' THEN 1 END)
  INTO v_beginner_count, v_intermediate_count
  FROM enrollments e
  JOIN courses c ON c.id = e.course_id
  WHERE e.user_id = p_user_id
    AND e.status = 'completed'
    AND e.deleted_at IS NULL
    AND c.deleted_at IS NULL;

  -- Count passed assessments
  SELECT COUNT(*)
  INTO v_assessments_passed
  FROM student_assessment_attempts
  WHERE user_id = p_user_id
    AND passed = TRUE
    AND deleted_at IS NULL;

  -- Determine stage (MVP: only beginner → intermediate)
  IF v_beginner_count >= 2 AND v_assessments_passed >= 4 THEN
    v_current_stage := 'intermediate';
  END IF;

  -- Future: Add logic for competent, proficient, expert

  RETURN v_current_stage;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Generate unique certificate number
CREATE OR REPLACE FUNCTION generate_certificate_number()
RETURNS TEXT AS $$
DECLARE
  v_year TEXT;
  v_random TEXT;
BEGIN
  v_year := TO_CHAR(now(), 'YYYY');
  v_random := UPPER(SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 8));
  RETURN 'AIFA-' || v_year || '-' || v_random;
END;
$$ LANGUAGE plpgsql VOLATILE;

-- Get next Dreyfus stage requirements
CREATE OR REPLACE FUNCTION get_next_stage_requirements(p_current_stage dreyfus_stage_enum)
RETURNS TABLE(
  next_stage TEXT,
  courses_needed INTEGER,
  assessments_needed INTEGER
) AS $$
  SELECT
    dsr.next_stage,
    dsr.required_courses,
    dsr.required_assessments
  FROM dreyfus_stage_requirements dsr
  WHERE dsr.stage = p_current_stage;
$$ LANGUAGE SQL SECURITY DEFINER;

-- ============================================================================
-- End of Migration
-- ============================================================================
