-- ============================================================================
-- Migration: Authentication & User Management Tables (Epic 2)
-- Created: 2025-12-11
-- Stories: 2.2 (Registration), 2.3 (Age Verification), 2.4 (Parental Consent), 2.5 (Parent-Child Linking)
-- ============================================================================

-- ============================================================================
-- Table: students (Student-specific data with age verification)
-- Story: 2.3 - Student Age Verification Workflow
-- ============================================================================

CREATE TYPE age_group_enum AS ENUM ('10-13', '14-17', '18-22');

CREATE TABLE IF NOT EXISTS students (
  id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  date_of_birth DATE NOT NULL,
  age_group age_group_enum NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL
);

COMMENT ON TABLE students IS 'Student-specific data with age verification for COPPA compliance';
COMMENT ON COLUMN students.date_of_birth IS 'Student date of birth (PII - protected by RLS)';
COMMENT ON COLUMN students.age_group IS 'Calculated age group for age-appropriate content';

-- Indexes
CREATE INDEX idx_students_age_group ON students(age_group) WHERE deleted_at IS NULL;

-- Enable RLS
ALTER TABLE students ENABLE ROW LEVEL SECURITY;

-- RLS Policies for students
CREATE POLICY "Students can read their own data"
  ON students FOR SELECT
  USING (auth.uid() = id AND deleted_at IS NULL);

CREATE POLICY "Service role can manage all students"
  ON students FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- Trigger for updated_at
CREATE TRIGGER students_updated_at
BEFORE UPDATE ON students
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Helper function: Calculate age group from date of birth
CREATE OR REPLACE FUNCTION calculate_age_group(p_date_of_birth DATE)
RETURNS age_group_enum AS $$
DECLARE
  v_age INTEGER;
BEGIN
  v_age := DATE_PART('year', AGE(p_date_of_birth));

  IF v_age BETWEEN 10 AND 13 THEN
    RETURN '10-13'::age_group_enum;
  ELSIF v_age BETWEEN 14 AND 17 THEN
    RETURN '14-17'::age_group_enum;
  ELSIF v_age BETWEEN 18 AND 22 THEN
    RETURN '18-22'::age_group_enum;
  ELSE
    RAISE EXCEPTION 'Age must be between 10 and 22';
  END IF;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ============================================================================
-- Table: parental_consents (COPPA compliance - IMMUTABLE)
-- Story: 2.4 - Parental Consent Workflow
-- ============================================================================

CREATE TABLE IF NOT EXISTS parental_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  parent_email TEXT NOT NULL,
  parent_name TEXT,
  consent_given_at TIMESTAMPTZ,
  consent_token TEXT UNIQUE,
  token_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
  -- NO deleted_at - Immutable compliance record (COPPA audit trail)
);

COMMENT ON TABLE parental_consents IS 'Parental consent records for COPPA compliance - IMMUTABLE (no soft delete)';
COMMENT ON COLUMN parental_consents.consent_token IS 'Unique token sent via email for consent verification';

-- Indexes
CREATE INDEX idx_parental_consents_student_id ON parental_consents(student_id);
CREATE INDEX idx_parental_consents_token ON parental_consents(consent_token) WHERE consent_token IS NOT NULL;

-- Enable RLS
ALTER TABLE parental_consents ENABLE ROW LEVEL SECURITY;

-- RLS Policies for parental_consents
CREATE POLICY "Students can read their own consent record"
  ON parental_consents FOR SELECT
  USING (student_id IN (SELECT id FROM students WHERE id = auth.uid()));

CREATE POLICY "Service role can manage all consents"
  ON parental_consents FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- ============================================================================
-- Table: parent_child_links (Parent-child relationships)
-- Story: 2.5 - Parent-Child Account Linking
-- ============================================================================

CREATE TYPE link_status_enum AS ENUM ('pending', 'active', 'rejected');

CREATE TABLE IF NOT EXISTS parent_child_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  child_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  relationship TEXT DEFAULT 'parent' CHECK (relationship IN ('parent', 'guardian', 'grandparent', 'other')),
  status link_status_enum DEFAULT 'pending' NOT NULL,
  linked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL,
  UNIQUE (parent_id, child_id)
);

COMMENT ON TABLE parent_child_links IS 'Parent-child account linking for progress monitoring (FR4, FR35, FR65)';
COMMENT ON COLUMN parent_child_links.status IS 'pending = awaiting child approval, active = linked, rejected = child declined';

-- Indexes
CREATE INDEX idx_parent_child_links_parent_id ON parent_child_links(parent_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_parent_child_links_child_id ON parent_child_links(child_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_parent_child_links_status ON parent_child_links(status) WHERE deleted_at IS NULL;

-- Enable RLS
ALTER TABLE parent_child_links ENABLE ROW LEVEL SECURITY;

-- RLS Policies for parent_child_links
CREATE POLICY "Parents can read their own links"
  ON parent_child_links FOR SELECT
  USING (auth.uid() = parent_id AND deleted_at IS NULL);

CREATE POLICY "Children can read links to their account"
  ON parent_child_links FOR SELECT
  USING (auth.uid() = child_id AND deleted_at IS NULL);

CREATE POLICY "Children can update link status (accept/reject)"
  ON parent_child_links FOR UPDATE
  USING (auth.uid() = child_id AND deleted_at IS NULL);

CREATE POLICY "Parents can create links"
  ON parent_child_links FOR INSERT
  WITH CHECK (auth.uid() = parent_id);

CREATE POLICY "Service role can manage all links"
  ON parent_child_links FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- Trigger for updated_at
CREATE TRIGGER parent_child_links_updated_at
BEFORE UPDATE ON parent_child_links
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- Helper Functions
-- ============================================================================

-- Function: Check if user is parent of child (used in RLS policies)
CREATE OR REPLACE FUNCTION is_parent_of(p_parent_id UUID, p_child_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM parent_child_links
    WHERE parent_id = p_parent_id
      AND child_id = p_child_id
      AND status = 'active'
      AND deleted_at IS NULL
  );
$$ LANGUAGE SQL SECURITY DEFINER;

-- Function: Check if student requires parental consent (under 13)
CREATE OR REPLACE FUNCTION requires_parental_consent(p_student_id UUID)
RETURNS BOOLEAN AS $$
  SELECT age_group = '10-13'::age_group_enum
  FROM students
  WHERE id = p_student_id AND deleted_at IS NULL;
$$ LANGUAGE SQL SECURITY DEFINER;

-- ============================================================================
-- End of Migration
-- ============================================================================
