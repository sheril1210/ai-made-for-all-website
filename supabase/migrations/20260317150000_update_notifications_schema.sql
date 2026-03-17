-- ============================================================================
-- Migration: Update Notifications Schema for Story 9.8
-- Created: 2026-03-17
-- Description: Aligns notifications table with acceptance criteria
-- ============================================================================

-- 1. Update notification_type_enum
-- Note: PostgreSQL doesn't support easy enum updates in some versions, 
-- but we can add values if it's not in a transaction or use a temporary type.
-- Since this is a migration, we'll try adding values.
ALTER TYPE notification_type_enum ADD VALUE IF NOT EXISTS 'assessment_graded';
ALTER TYPE notification_type_enum ADD VALUE IF NOT EXISTS 'course_completed';
ALTER TYPE notification_type_enum ADD VALUE IF NOT EXISTS 'question_posted';
ALTER TYPE notification_type_enum ADD VALUE IF NOT EXISTS 'stage_advanced';
ALTER TYPE notification_type_enum ADD VALUE IF NOT EXISTS 'reminder';
ALTER TYPE notification_type_enum ADD VALUE IF NOT EXISTS 'teacher_message';
ALTER TYPE notification_type_enum ADD VALUE IF NOT EXISTS 'system';
ALTER TYPE notification_type_enum ADD VALUE IF NOT EXISTS 'question_reply';
ALTER TYPE notification_type_enum ADD VALUE IF NOT EXISTS 'reply_helpful';
ALTER TYPE notification_type_enum ADD VALUE IF NOT EXISTS 'question_upvote';
ALTER TYPE notification_type_enum ADD VALUE IF NOT EXISTS 'content_moderated';
-- 'certificate_earned' and 'child_activity' already exist.

-- 2. Alter notifications table
-- Rename columns
ALTER TABLE notifications RENAME COLUMN notification_type TO type;
ALTER TABLE notifications RENAME COLUMN body TO message;
ALTER TABLE notifications RENAME COLUMN link_url TO link;

-- Change read_at to read (boolean)
-- We'll add the new column, migrate data, then drop the old one.
ALTER TABLE notifications ADD COLUMN read BOOLEAN DEFAULT FALSE;
UPDATE notifications SET read = (read_at IS NOT NULL);
ALTER TABLE notifications DROP COLUMN read_at;

-- Ensure message is not null (story says text not null)
ALTER TABLE notifications ALTER COLUMN message SET NOT NULL;

-- 3. Update Indexes (Optional: Rename if needed, but PostgreSQL handles it)
-- The existing indexes use the old column names, so they might need recreation.
DROP INDEX IF EXISTS idx_notifications_unread;
CREATE INDEX idx_notifications_unread ON notifications(user_id, read) WHERE read = FALSE AND deleted_at IS NULL;

-- 4. Update Helper Functions
CREATE OR REPLACE FUNCTION get_unread_notification_count(p_user_id UUID)
RETURNS INTEGER AS $$
  SELECT COUNT(*)::INTEGER
  FROM notifications
  WHERE user_id = p_user_id
    AND read = FALSE
    AND deleted_at IS NULL;
$$ LANGUAGE SQL SECURITY DEFINER;

CREATE OR REPLACE FUNCTION mark_all_notifications_read(p_user_id UUID)
RETURNS VOID AS $$
  UPDATE notifications
  SET read = TRUE
  WHERE user_id = p_user_id
    AND read = FALSE
    AND deleted_at IS NULL;
$$ LANGUAGE SQL SECURITY DEFINER;

-- 5. Notification Preferences Alignment
-- The story mentions user_settings.email_notifications, but our table is notification_preferences.
-- We'll keep the existing table name but ensure the columns align where possible.
-- Currently has: email_enabled, push_enabled, assessment_results, certificate_earned, child_activity, teacher_messages
-- Story mentions: email_notifications = TRUE
ALTER TABLE notification_preferences RENAME COLUMN email_enabled TO email_notifications;

-- 6. Re-enable RLS with new column names (PostgreSQL RLS policies update automatically if using column names, 
-- but let's be explicit if they were complex)
-- Existing policies used user_id which didn't change.
