-- ============================================================================
-- Migration: Color Contrast Compliance & High Contrast Mode (Story 10.6)
-- Created: 2026-03-19
-- Description: Adds high contrast mode and reduced motion settings to user_settings.
-- ============================================================================

-- 1. Add high contrast and reduced motion columns to user_settings
ALTER TABLE user_settings 
  ADD COLUMN IF NOT EXISTS high_contrast_mode BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS reduced_motion BOOLEAN DEFAULT FALSE;

-- 2. Add comments for documentation
COMMENT ON COLUMN user_settings.high_contrast_mode IS 'Enables pure black on white high contrast mode (UXR22, NFR43)';
COMMENT ON COLUMN user_settings.reduced_motion IS 'Reduces or disables non-essential animations (Story 10.8)';
