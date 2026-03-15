-- ============================================================================
-- Migration: Fix Learning Sessions RLS
-- Created: 2026-03-16
-- Description: Allow users to update their own learning sessions.
-- ============================================================================

-- Drop the restrictive policy if it exists
DROP POLICY IF EXISTS "Service role can update sessions" ON learning_sessions;

-- Allow service role (for background tasks)
CREATE POLICY "Service role can update sessions"
  ON learning_sessions FOR UPDATE
  USING (auth.jwt() ->> 'role' = 'service_role');

-- Allow users to update their own sessions (for heartbeat and ending session)
DROP POLICY IF EXISTS "Users can update their own sessions" ON learning_sessions;
CREATE POLICY "Users can update their own sessions"
  ON learning_sessions FOR UPDATE
  USING (auth.uid() = user_id);

-- Verify policies
-- SELECT * FROM pg_policies WHERE tablename = 'learning_sessions';
