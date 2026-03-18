-- Migration: Add Admin Access to Analytics Tables (Story 9.6)
-- Description: Ensures admins can fetch real-time engagement data directly from the base tables.

-- 1. real_time_aggregates
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'real_time_aggregates' 
        AND policyname = 'Admins can read all aggregates'
    ) THEN
        CREATE POLICY "Admins can read all aggregates"
          ON real_time_aggregates FOR SELECT
          USING (is_admin());
    END IF;
END $$;

-- 2. profiles (ensure full read for analytics counting)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'profiles' 
        AND policyname = 'Admins can read all profiles'
    ) THEN
        CREATE POLICY "Admins can read all profiles"
          ON profiles FOR SELECT
          USING (is_admin());
    END IF;
END $$;

-- 3. profile_roles
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'profile_roles' 
        AND policyname = 'Admins can read all role assignments'
    ) THEN
        CREATE POLICY "Admins can read all role assignments"
          ON profile_roles FOR SELECT
          USING (is_admin());
    END IF;
END $$;

-- 4. enrollments
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'enrollments' 
        AND policyname = 'Admins can read all enrollments'
    ) THEN
        CREATE POLICY "Admins can read all enrollments"
          ON enrollments FOR SELECT
          USING (is_admin());
    END IF;
END $$;

-- 5. student_assessment_attempts (for assessment analytics)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'student_assessment_attempts' 
        AND policyname = 'Admins can read all attempts'
    ) THEN
        CREATE POLICY "Admins can read all attempts"
          ON student_assessment_attempts FOR SELECT
          USING (is_admin());
    END IF;
END $$;
