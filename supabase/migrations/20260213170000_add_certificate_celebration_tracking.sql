-- Migration: Add celebration_shown_at to certificates
-- Story 6.7: Certificate Notification & Celebration
-- Created: 2026-02-13

ALTER TABLE certificates 
ADD COLUMN IF NOT EXISTS celebration_shown_at TIMESTAMPTZ DEFAULT NULL;

COMMENT ON COLUMN certificates.celebration_shown_at IS 'Timestamp when the celebration modal was shown to the student';
