-- Add supplementary_viewed column to module_progress if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'module_progress' AND column_name = 'supplementary_viewed') THEN
        ALTER TABLE module_progress ADD COLUMN supplementary_viewed BOOLEAN DEFAULT FALSE;
    END IF;
END $$;
