-- Migration Template: [Feature Name]
-- Description: [Brief description of the changes]

-- 1. Create Table
CREATE TABLE IF NOT EXISTS example_table (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    -- Soft Delete Standard: Mandatory for user-generated content
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Add Indexes
CREATE INDEX IF NOT EXISTS idx_example_table_user_id ON example_table(user_id);
CREATE INDEX IF NOT EXISTS idx_example_table_deleted_at ON example_table(deleted_at) WHERE deleted_at IS NULL;

-- 3. Enable RLS
ALTER TABLE example_table ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies
-- SELECT: Users see their own active records
CREATE POLICY "Users can view their own active records"
ON example_table FOR SELECT
USING (auth.uid() = user_id AND deleted_at IS NULL);

-- SELECT: Admins can view all records (including deleted)
CREATE POLICY "Admins can view all records"
ON example_table FOR SELECT
USING (is_admin(auth.uid()));

-- INSERT: Users can create their own records
CREATE POLICY "Users can insert their own records"
ON example_table FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- UPDATE: Users can update their own active records
CREATE POLICY "Users can update their own active records"
ON example_table FOR UPDATE
USING (auth.uid() = user_id AND deleted_at IS NULL)
WITH CHECK (auth.uid() = user_id AND deleted_at IS NULL);

-- DELETE (Soft Delete): Users mark their own records as deleted
-- Note: We use UPDATE for soft delete, but you can still have a DELETE policy
-- if hard deletion is absolutely necessary for admins, otherwise leave it out.
-- Standard practice: Normal users NEVER hard delete.
