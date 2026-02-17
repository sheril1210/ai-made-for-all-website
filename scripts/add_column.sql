-- Add missing column to certificates table
-- Run this in the Supabase Dashboard SQL Editor

ALTER TABLE certificates 
ADD COLUMN IF NOT EXISTS celebration_shown_at TIMESTAMPTZ DEFAULT NULL;

COMMENT ON COLUMN certificates.celebration_shown_at IS 'Timestamp when the celebration modal was shown to the student';
