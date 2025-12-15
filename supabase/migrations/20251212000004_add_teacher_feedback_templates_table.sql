-- ============================================================================
-- Migration: Teacher Feedback Templates Table
-- Created: 2025-12-12
-- Story: 5.9 - Teacher Bulk Feedback & Grading Efficiency
-- ============================================================================

-- ============================================================================
-- Table: teacher_feedback_templates (Reusable feedback snippets)
-- ============================================================================

CREATE TABLE IF NOT EXISTS teacher_feedback_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  template_name TEXT NOT NULL,
  template_text TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL
);

COMMENT ON TABLE teacher_feedback_templates IS 'Reusable feedback templates for teachers to speed up grading';
COMMENT ON COLUMN teacher_feedback_templates.template_name IS 'Name of the template for organization';
COMMENT ON COLUMN teacher_feedback_templates.template_text IS 'The feedback text to use as template';

-- Indexes
CREATE INDEX idx_teacher_feedback_templates_teacher_id ON teacher_feedback_templates(teacher_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_teacher_feedback_templates_created_at ON teacher_feedback_templates(created_at DESC) WHERE deleted_at IS NULL;

-- Enable RLS
ALTER TABLE teacher_feedback_templates ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Teachers can read their own templates"
  ON teacher_feedback_templates FOR SELECT
  USING (auth.uid() = teacher_id AND deleted_at IS NULL);

CREATE POLICY "Teachers can create their own templates"
  ON teacher_feedback_templates FOR INSERT
  WITH CHECK (auth.uid() = teacher_id);

CREATE POLICY "Teachers can update their own templates"
  ON teacher_feedback_templates FOR UPDATE
  USING (auth.uid() = teacher_id AND deleted_at IS NULL);

CREATE POLICY "Teachers can delete their own templates"
  ON teacher_feedback_templates FOR DELETE
  USING (auth.uid() = teacher_id);

CREATE POLICY "Admins can manage all templates"
  ON teacher_feedback_templates FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name = 'admin'
        AND pr.deleted_at IS NULL
    )
  );

CREATE POLICY "Service role can manage all templates"
  ON teacher_feedback_templates FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- ============================================================================
-- End of Migration
-- ============================================================================
