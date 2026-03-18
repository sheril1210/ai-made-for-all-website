-- ============================================================================
-- Migration: Fix Notification Preferences RLS (Story 9.9)
-- Created: 2026-03-18
-- Description: Adds missing INSERT policy for users to manage their preferences
-- ============================================================================

-- 1. Ensure user can insert their own notification preferences
-- This is required for .upsert() to work when the record doesn't exist yet.

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'notification_preferences' 
    AND policyname = 'Users can insert their own preferences'
  ) THEN
    CREATE POLICY "Users can insert their own preferences"
      ON notification_preferences FOR INSERT
      WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- 2. Audit existing policies (ensure they cover all use cases)
-- SELECT: auth.uid() = user_id (Exists)
-- UPDATE: auth.uid() = user_id (Exists)
-- INSERT: auth.uid() = user_id (Added above)
-- DELETE: Not needed for normal users, service role has ALL.
