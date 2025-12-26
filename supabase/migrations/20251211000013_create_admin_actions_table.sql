-- ============================================================================
-- Migration: Admin Actions Audit Log (Story 2.10)
-- Created: 2025-12-11
-- Description: Immutable audit log for admin actions on user accounts
-- ============================================================================

-- ============================================================================
-- Helper Function: is_admin() (if not already exists)
-- ============================================================================

-- Create is_admin() function if it doesn't exist (may have been created in RLS policies migration)
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND r.name = 'admin'
      AND pr.deleted_at IS NULL
  );
$$ LANGUAGE SQL SECURITY DEFINER;

-- ============================================================================
-- Table: admin_actions (Immutable audit log - NO soft delete)
-- Story: 2.10 - Admin User Management Interface
-- ============================================================================

CREATE TABLE IF NOT EXISTS admin_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  target_user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  action TEXT NOT NULL CHECK (action IN (
    'deactivate_account',
    'reactivate_account',
    'reset_password',
    'add_role',
    'remove_role',
    'view_profile'
  )),
  reason TEXT,
  metadata JSONB DEFAULT '{}',
  performed_at TIMESTAMPTZ DEFAULT now() NOT NULL
  -- NO deleted_at - Immutable audit trail (FR89, FR90, AR35)
);

COMMENT ON TABLE admin_actions IS 'Immutable audit log for admin actions - NEVER soft delete (compliance requirement)';
COMMENT ON COLUMN admin_actions.action IS 'Type of admin action performed';
COMMENT ON COLUMN admin_actions.reason IS 'Admin-provided reason for the action (required for deactivate/reactivate)';
COMMENT ON COLUMN admin_actions.metadata IS 'Additional context (e.g., old/new role values, password reset email status)';

-- Indexes
CREATE INDEX idx_admin_actions_admin_id ON admin_actions(admin_id);
CREATE INDEX idx_admin_actions_target_user_id ON admin_actions(target_user_id);
CREATE INDEX idx_admin_actions_action ON admin_actions(action);
CREATE INDEX idx_admin_actions_performed_at ON admin_actions(performed_at DESC);

-- Enable RLS
ALTER TABLE admin_actions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for admin_actions
CREATE POLICY "Admins can read all admin actions"
  ON admin_actions FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can insert admin actions"
  ON admin_actions FOR INSERT
  WITH CHECK (
    auth.uid() = admin_id
    AND is_admin()
  );

CREATE POLICY "Service role can manage all admin actions"
  ON admin_actions FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- ============================================================================
-- Helper Function: Log admin action
-- ============================================================================

CREATE OR REPLACE FUNCTION log_admin_action(
  p_admin_id UUID,
  p_target_user_id UUID,
  p_action TEXT,
  p_reason TEXT DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'
)
RETURNS UUID AS $$
DECLARE
  v_action_id UUID;
BEGIN
  INSERT INTO admin_actions (admin_id, target_user_id, action, reason, metadata)
  VALUES (p_admin_id, p_target_user_id, p_action, p_reason, p_metadata)
  RETURNING id INTO v_action_id;

  RETURN v_action_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- End of Migration
-- ============================================================================
