-- ============================================================================
-- Migration: Dyslexia-Friendly Formatting & Reading Modes (Story 10.5)
-- Created: 2026-03-19
-- Description: Adds dyslexia-friendly typography and spacing settings to user_settings.
-- ============================================================================

-- 1. Add dyslexia-related columns to user_settings
ALTER TABLE user_settings 
  ADD COLUMN IF NOT EXISTS dyslexia_mode BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS dyslexia_font BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS increased_letter_spacing BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS increased_line_height BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS reduced_line_length BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS background_color TEXT DEFAULT 'white' CHECK (background_color IN ('white', 'cream', 'lightBlue'));

-- 2. Add comments for documentation
COMMENT ON COLUMN user_settings.dyslexia_mode IS 'Enables global dyslexia-friendly formatting (UXR23)';
COMMENT ON COLUMN user_settings.dyslexia_font IS 'Specifically enables Atkinson Hyperlegible font';
COMMENT ON COLUMN user_settings.increased_letter_spacing IS 'Increases spacing between letters (NFR42)';
COMMENT ON COLUMN user_settings.increased_line_height IS 'Increases vertical spacing between lines (NFR42)';
COMMENT ON COLUMN user_settings.reduced_line_length IS 'Caps paragraph width at 70ch for easier tracking';
COMMENT ON COLUMN user_settings.background_color IS 'Selected reading background tint for glare reduction';
