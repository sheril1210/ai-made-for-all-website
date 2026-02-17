-- Add updated_at to certificates table
ALTER TABLE certificates ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now() NOT NULL;

-- Create trigger for updated_at if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'certificates_updated_at') THEN
        CREATE TRIGGER certificates_updated_at
        BEFORE UPDATE ON certificates
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
END $$;
