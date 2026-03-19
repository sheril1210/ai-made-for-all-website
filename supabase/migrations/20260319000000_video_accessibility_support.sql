-- ============================================================================
-- Migration: Video Player Captions & Transcript Support (Story 10.4)
-- Created: 2026-03-19
-- Description: Adds database support for video captions, transcripts, and user accessibility settings.
-- ============================================================================

-- 1. Add caption and transcript support to modules
ALTER TABLE modules ADD COLUMN IF NOT EXISTS caption_url TEXT;
ALTER TABLE modules ADD COLUMN IF NOT EXISTS transcript TEXT;

COMMENT ON COLUMN modules.caption_url IS 'URL to the WebVTT (.vtt) caption file in Supabase Storage';
COMMENT ON COLUMN modules.transcript IS 'Full text transcript of the video content (HTML supported)';

-- 2. Create user_settings table for accessibility preferences
CREATE TABLE IF NOT EXISTS user_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Video Caption Settings
  captions_enabled BOOLEAN DEFAULT TRUE,
  caption_font_size TEXT DEFAULT 'medium' CHECK (caption_font_size IN ('small', 'medium', 'large')),
  caption_text_color TEXT DEFAULT 'white' CHECK (caption_text_color IN ('white', 'yellow', 'black')),
  caption_background_color TEXT DEFAULT 'black' CHECK (caption_background_color IN ('black', 'gray', 'transparent')),
  caption_position TEXT DEFAULT 'bottom' CHECK (caption_position IN ('bottom', 'top')),
  
  -- Created/Updated timestamps
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

COMMENT ON TABLE user_settings IS 'User-specific accessibility and platform settings (Story 10.4, NFR41)';

-- 3. Enable RLS on user_settings
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies for user_settings
DROP POLICY IF EXISTS "Users can manage their own settings" ON user_settings;
CREATE POLICY "Users can manage their own settings"
  ON user_settings FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Service role can manage all settings" ON user_settings;
CREATE POLICY "Service role can manage all settings"
  ON user_settings FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- 5. Trigger for updated_at on user_settings
DROP TRIGGER IF EXISTS user_settings_updated_at ON user_settings;
CREATE TRIGGER user_settings_updated_at
BEFORE UPDATE ON user_settings
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 6. Storage Bucket for video captions (Policy update if needed)
-- Note: As per Epic 3, course-videos bucket should already exist.
-- We ensure captions are accessible to enrolled students.
-- (This is typically handled in Supabase Dashboard, but documenting intent here)
