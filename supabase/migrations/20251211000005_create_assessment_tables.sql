-- ============================================================================
-- Migration: Assessment System & Grading Tables (Epic 5)
-- Created: 2025-12-11
-- Story: 5.1 - Database Schema for Assessment & Grading
-- ============================================================================

-- ============================================================================
-- Enums
-- ============================================================================

CREATE TYPE assessment_type_enum AS ENUM ('mcq', 'short_answer', 'file_upload', 'mixed');
CREATE TYPE question_type_enum AS ENUM ('mcq', 'short_answer', 'file_upload');
CREATE TYPE assessment_status_enum AS ENUM ('draft', 'published', 'archived');
CREATE TYPE attempt_status_enum AS ENUM ('in_progress', 'submitted', 'graded');

-- ============================================================================
-- Table: assessments (Module assessments)
-- ============================================================================

CREATE TABLE IF NOT EXISTS assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  assessment_type assessment_type_enum NOT NULL,
  passing_score INTEGER NOT NULL CHECK (passing_score BETWEEN 0 AND 100),
  max_attempts INTEGER, -- NULL = unlimited
  time_limit_minutes INTEGER, -- NULL = no time limit
  status assessment_status_enum DEFAULT 'draft' NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL
);

COMMENT ON TABLE assessments IS 'Module assessments with type, scoring, and attempt limits';
COMMENT ON COLUMN assessments.passing_score IS 'Minimum score to pass (0-100)';
COMMENT ON COLUMN assessments.max_attempts IS 'NULL = unlimited retries';
COMMENT ON COLUMN assessments.time_limit_minutes IS 'NULL = no time limit';

-- Indexes
CREATE INDEX idx_assessments_module_id ON assessments(module_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_assessments_status ON assessments(status) WHERE deleted_at IS NULL;

-- Enable RLS
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Anyone can read published assessments"
  ON assessments FOR SELECT
  USING (status = 'published' AND deleted_at IS NULL);

CREATE POLICY "Admins can manage all assessments"
  ON assessments FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name = 'admin'
        AND pr.deleted_at IS NULL
    )
  );

CREATE POLICY "Service role can manage all assessments"
  ON assessments FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- Trigger for updated_at
CREATE TRIGGER assessments_updated_at
BEFORE UPDATE ON assessments
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- Table: questions (Assessment questions)
-- ============================================================================

CREATE TABLE IF NOT EXISTS questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  sequence INTEGER NOT NULL,
  question_type question_type_enum NOT NULL,
  question_text TEXT NOT NULL,
  question_metadata JSONB, -- MCQ options, correct answer
  points INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL,
  UNIQUE (assessment_id, sequence)
);

COMMENT ON TABLE questions IS 'Assessment questions with metadata for MCQ auto-grading';
COMMENT ON COLUMN questions.question_metadata IS 'JSONB: {options: [...], correctAnswer: "A", hints: [...]}';
COMMENT ON COLUMN questions.points IS 'Point value for this question';

-- Indexes
CREATE INDEX idx_questions_assessment_id ON questions(assessment_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_questions_sequence ON questions(assessment_id, sequence) WHERE deleted_at IS NULL;

-- Enable RLS
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Anyone can read questions for published assessments"
  ON questions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM assessments
      WHERE assessments.id = questions.assessment_id
        AND assessments.status = 'published'
        AND assessments.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

CREATE POLICY "Admins can manage all questions"
  ON questions FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name = 'admin'
        AND pr.deleted_at IS NULL
    )
  );

CREATE POLICY "Service role can manage all questions"
  ON questions FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- Trigger for updated_at
CREATE TRIGGER questions_updated_at
BEFORE UPDATE ON questions
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- Table: student_assessment_attempts (Student attempts)
-- ============================================================================

CREATE TABLE IF NOT EXISTS student_assessment_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  attempt_number INTEGER NOT NULL DEFAULT 1,
  status attempt_status_enum DEFAULT 'in_progress' NOT NULL,
  started_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  submitted_at TIMESTAMPTZ,
  score INTEGER CHECK (score BETWEEN 0 AND 100),
  passed BOOLEAN,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL,
  UNIQUE (user_id, assessment_id, attempt_number)
);

COMMENT ON TABLE student_assessment_attempts IS 'Student assessment attempts - NEVER hard delete (FERPA)';
COMMENT ON COLUMN student_assessment_attempts.score IS 'Final score (0-100) calculated from answers';
COMMENT ON COLUMN student_assessment_attempts.passed IS 'TRUE if score >= passing_score';

-- Indexes
CREATE INDEX idx_attempts_user_id ON student_assessment_attempts(user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_attempts_assessment_id ON student_assessment_attempts(assessment_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_attempts_status ON student_assessment_attempts(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_attempts_user_assessment ON student_assessment_attempts(user_id, assessment_id) WHERE deleted_at IS NULL;

-- Enable RLS
ALTER TABLE student_assessment_attempts ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can read their own attempts"
  ON student_assessment_attempts FOR SELECT
  USING (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY "Users can insert their own attempts"
  ON student_assessment_attempts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own in-progress attempts"
  ON student_assessment_attempts FOR UPDATE
  USING (auth.uid() = user_id AND status = 'in_progress' AND deleted_at IS NULL);

CREATE POLICY "Teachers can read all attempts"
  ON student_assessment_attempts FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name IN ('teacher', 'admin')
        AND pr.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

CREATE POLICY "Service role can manage all attempts"
  ON student_assessment_attempts FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- ============================================================================
-- Table: student_answers (Individual question answers)
-- ============================================================================

CREATE TABLE IF NOT EXISTS student_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID NOT NULL REFERENCES student_assessment_attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  answer_text TEXT,
  answer_file_url TEXT, -- Supabase Storage path
  answer_metadata JSONB, -- MCQ selected option: {selectedOption: "A"}
  is_correct BOOLEAN,
  points_awarded INTEGER,
  feedback TEXT,
  graded_by UUID REFERENCES profiles(id),
  graded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL
);

COMMENT ON TABLE student_answers IS 'Individual question answers with grading - NEVER hard delete (FERPA)';
COMMENT ON COLUMN student_answers.answer_file_url IS 'Supabase Storage path for file uploads';
COMMENT ON COLUMN student_answers.answer_metadata IS 'JSONB: {selectedOption: "A"} for MCQ';
COMMENT ON COLUMN student_answers.is_correct IS 'Auto-graded for MCQ, manually set for others';

-- Indexes
CREATE INDEX idx_answers_attempt_id ON student_answers(attempt_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_answers_question_id ON student_answers(question_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_answers_graded_by ON student_answers(graded_by) WHERE deleted_at IS NULL;
CREATE INDEX idx_answers_ungraded ON student_answers(attempt_id) WHERE is_correct IS NULL AND deleted_at IS NULL;

-- Enable RLS
ALTER TABLE student_answers ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can read their own answers"
  ON student_answers FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM student_assessment_attempts
      WHERE student_assessment_attempts.id = student_answers.attempt_id
        AND student_assessment_attempts.user_id = auth.uid()
    )
    AND deleted_at IS NULL
  );

CREATE POLICY "Users can insert their own answers"
  ON student_answers FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM student_assessment_attempts
      WHERE student_assessment_attempts.id = student_answers.attempt_id
        AND student_assessment_attempts.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own in-progress answers"
  ON student_answers FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM student_assessment_attempts
      WHERE student_assessment_attempts.id = student_answers.attempt_id
        AND student_assessment_attempts.user_id = auth.uid()
        AND student_assessment_attempts.status = 'in_progress'
    )
    AND deleted_at IS NULL
  );

CREATE POLICY "Teachers can read all answers for grading"
  ON student_answers FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name IN ('teacher', 'admin')
        AND pr.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

CREATE POLICY "Teachers can update answers for grading"
  ON student_answers FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name IN ('teacher', 'admin')
        AND pr.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

CREATE POLICY "Service role can manage all answers"
  ON student_answers FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- Trigger for updated_at
CREATE TRIGGER student_answers_updated_at
BEFORE UPDATE ON student_answers
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- Helper Functions
-- ============================================================================

-- Calculate attempt score based on answers
CREATE OR REPLACE FUNCTION calculate_attempt_score(p_attempt_id UUID)
RETURNS INTEGER AS $$
  SELECT COALESCE(
    ROUND((SUM(sa.points_awarded)::DECIMAL / NULLIF(SUM(q.points)::DECIMAL, 0)) * 100), 0
  )::INTEGER
  FROM student_answers sa
  JOIN questions q ON q.id = sa.question_id
  WHERE sa.attempt_id = p_attempt_id
    AND sa.deleted_at IS NULL
    AND q.deleted_at IS NULL;
$$ LANGUAGE SQL SECURITY DEFINER;

-- Auto-grade MCQ question
CREATE OR REPLACE FUNCTION auto_grade_mcq(p_answer_id UUID)
RETURNS VOID AS $$
DECLARE
  v_selected_option TEXT;
  v_correct_answer TEXT;
  v_question_points INTEGER;
BEGIN
  -- Get selected option from answer
  SELECT answer_metadata->>'selectedOption'
  INTO v_selected_option
  FROM student_answers
  WHERE id = p_answer_id;

  -- Get correct answer and points from question
  SELECT
    question_metadata->>'correctAnswer',
    points
  INTO v_correct_answer, v_question_points
  FROM questions q
  JOIN student_answers sa ON sa.question_id = q.id
  WHERE sa.id = p_answer_id;

  -- Update answer with grading
  UPDATE student_answers
  SET
    is_correct = (v_selected_option = v_correct_answer),
    points_awarded = CASE WHEN v_selected_option = v_correct_answer THEN v_question_points ELSE 0 END,
    updated_at = now()
  WHERE id = p_answer_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- End of Migration
-- ============================================================================
