-- ============================================================================
-- Migration: Add Notification Preference Columns (Story 9.9)
-- Created: 2026-03-18
-- Description: Adds specific toggles for in-app and email notifications
-- ============================================================================

-- 1. Ensure notification_preferences table exists (in case it doesn't)
CREATE TABLE IF NOT EXISTS notification_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  email_notifications BOOLEAN DEFAULT FALSE,
  assessment_results BOOLEAN DEFAULT TRUE,
  certificate_earned BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 2. Add in-app notification preference columns
ALTER TABLE notification_preferences ADD COLUMN IF NOT EXISTS stage_advancement BOOLEAN DEFAULT TRUE;
ALTER TABLE notification_preferences ADD COLUMN IF NOT EXISTS course_reminders BOOLEAN DEFAULT TRUE;
ALTER TABLE notification_preferences ADD COLUMN IF NOT EXISTS qa_notifications BOOLEAN DEFAULT TRUE;

-- 3. Add parent-specific preference columns
ALTER TABLE notification_preferences ADD COLUMN IF NOT EXISTS child_activity_updates BOOLEAN DEFAULT TRUE;
ALTER TABLE notification_preferences ADD COLUMN IF NOT EXISTS child_achievements BOOLEAN DEFAULT TRUE;

-- 4. Add teacher-specific preference columns
ALTER TABLE notification_preferences ADD COLUMN IF NOT EXISTS grading_queue_alerts BOOLEAN DEFAULT TRUE;
ALTER TABLE notification_preferences ADD COLUMN IF NOT EXISTS student_questions BOOLEAN DEFAULT TRUE;
ALTER TABLE notification_preferences ADD COLUMN IF NOT EXISTS at_risk_student_alerts BOOLEAN DEFAULT TRUE;

-- 5. Add email-specific preference columns
ALTER TABLE notification_preferences ADD COLUMN IF NOT EXISTS email_assessment_results BOOLEAN DEFAULT TRUE;
ALTER TABLE notification_preferences ADD COLUMN IF NOT EXISTS email_certificate_earned BOOLEAN DEFAULT TRUE;
ALTER TABLE notification_preferences ADD COLUMN IF NOT EXISTS email_stage_advancement BOOLEAN DEFAULT TRUE;
ALTER TABLE notification_preferences ADD COLUMN IF NOT EXISTS email_weekly_summary BOOLEAN DEFAULT FALSE;

-- 6. Cleanup old columns if they exist (backward compatibility fallback)
-- child_activity was used in previous story
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'notification_preferences' AND column_name = 'child_activity') THEN
    UPDATE notification_preferences SET child_activity_updates = child_activity;
    ALTER TABLE notification_preferences DROP COLUMN child_activity;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'notification_preferences' AND column_name = 'teacher_messages') THEN
    UPDATE notification_preferences SET grading_queue_alerts = teacher_messages;
    ALTER TABLE notification_preferences DROP COLUMN teacher_messages;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'notification_preferences' AND column_name = 'email_enabled') THEN
    UPDATE notification_preferences SET email_notifications = email_enabled;
    ALTER TABLE notification_preferences DROP COLUMN email_enabled;
  END IF;
END $$;

-- 7. Ensure defaults match Story 9.9 requirements:
-- All in-app: Enabled (TRUE)
-- Email: Disabled (FALSE)
ALTER TABLE notification_preferences ALTER COLUMN email_notifications SET DEFAULT FALSE;
ALTER TABLE notification_preferences ALTER COLUMN assessment_results SET DEFAULT TRUE;
ALTER TABLE notification_preferences ALTER COLUMN certificate_earned SET DEFAULT TRUE;
ALTER TABLE notification_preferences ALTER COLUMN stage_advancement SET DEFAULT TRUE;
ALTER TABLE notification_preferences ALTER COLUMN course_reminders SET DEFAULT TRUE;
ALTER TABLE notification_preferences ALTER COLUMN child_activity_updates SET DEFAULT TRUE;
ALTER TABLE notification_preferences ALTER COLUMN child_achievements SET DEFAULT TRUE;
ALTER TABLE notification_preferences ALTER COLUMN grading_queue_alerts SET DEFAULT TRUE;
ALTER TABLE notification_preferences ALTER COLUMN student_questions SET DEFAULT TRUE;
ALTER TABLE notification_preferences ALTER COLUMN at_risk_student_alerts SET DEFAULT TRUE;

-- Email specific toggles default to TRUE when master is enabled (except weekly summary)
ALTER TABLE notification_preferences ALTER COLUMN email_assessment_results SET DEFAULT TRUE;
ALTER TABLE notification_preferences ALTER COLUMN email_certificate_earned SET DEFAULT TRUE;
ALTER TABLE notification_preferences ALTER COLUMN email_stage_advancement SET DEFAULT TRUE;
ALTER TABLE notification_preferences ALTER COLUMN email_weekly_summary SET DEFAULT FALSE;
