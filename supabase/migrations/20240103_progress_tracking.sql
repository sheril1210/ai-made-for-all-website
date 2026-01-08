-- Story 4.5: Progress Tracking & Autosave

-- A) learning_sessions
CREATE TABLE IF NOT EXISTS public.learning_sessions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    course_id UUID, -- Optional, for easier analytics
    module_id UUID NOT NULL, -- Assuming modules table exists, add FK if possible
    session_start TIMESTAMPTZ NOT NULL DEFAULT now(),
    session_end TIMESTAMPTZ,
    duration_seconds INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_learning_sessions_user_module ON public.learning_sessions(user_id, module_id);

-- B) module_progress (Ensure it exists and has fields)
CREATE TABLE IF NOT EXISTS public.module_progress (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    course_id UUID NOT NULL,
    module_id UUID NOT NULL,
    progress_percentage INTEGER DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
    time_spent_seconds INTEGER DEFAULT 0,
    status TEXT DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed')),
    completed_at TIMESTAMPTZ,
    last_accessed_at TIMESTAMPTZ DEFAULT now(),
    started_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(user_id, module_id)
);

-- C) enrollments (Ensure progress_percentage exists)
-- Assuming 'enrollments' table exists. 
-- ALTER TABLE public.enrollments ADD COLUMN IF NOT EXISTS progress_percentage INTEGER DEFAULT 0;

-- RPC: Get Course Progress
CREATE OR REPLACE FUNCTION public.get_course_progress(p_user_id UUID, p_course_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_total_modules INTEGER;
    v_completed_modules INTEGER;
    v_progress INTEGER;
BEGIN
    -- Count total published modules for the course
    SELECT COUNT(*) INTO v_total_modules
    FROM modules m
    WHERE m.course_id = p_course_id AND m.status = 'published' AND m.deleted_at IS NULL;

    -- Avoid division by zero
    IF v_total_modules = 0 THEN
        RETURN 0;
    END IF;

    -- Count completed modules for the user
    SELECT COUNT(*) INTO v_completed_modules
    FROM module_progress mp
    WHERE mp.user_id = p_user_id 
      AND mp.course_id = p_course_id 
      AND mp.status = 'completed';

    v_progress := (v_completed_modules::FLOAT / v_total_modules::FLOAT) * 100;
    
    RETURN v_progress;
END;
$$;

-- RPC: Get Last Accessed Module
CREATE OR REPLACE FUNCTION public.get_last_accessed_module(p_user_id UUID, p_course_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_module_id UUID;
BEGIN
    SELECT module_id INTO v_module_id
    FROM module_progress
    WHERE user_id = p_user_id AND course_id = p_course_id
    ORDER BY last_accessed_at DESC
    LIMIT 1;

    RETURN v_module_id;
END;
$$;

-- Enable RLS (if not already)
ALTER TABLE public.learning_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.module_progress ENABLE ROW LEVEL SECURITY;

-- RLS Policies for learning_sessions
CREATE POLICY "Users can insert their own sessions"
ON public.learning_sessions FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own sessions"
ON public.learning_sessions FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own sessions"
ON public.learning_sessions FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- RLS Policies for module_progress (if not already)
-- CREATE POLICY "Users can view own progress" ...
-- CREATE POLICY "Users can insert own progress" ...
-- CREATE POLICY "Users can update own progress" ...
