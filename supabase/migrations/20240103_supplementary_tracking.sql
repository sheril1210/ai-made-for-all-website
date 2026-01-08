-- Add supplementary_viewed column to module_progress table
ALTER TABLE module_progress
ADD COLUMN IF NOT EXISTS supplementary_viewed BOOLEAN DEFAULT FALSE;

-- Update existing records to have false (already handled by default, but good for clarity)
UPDATE module_progress
SET supplementary_viewed = FALSE
WHERE supplementary_viewed IS NULL;
