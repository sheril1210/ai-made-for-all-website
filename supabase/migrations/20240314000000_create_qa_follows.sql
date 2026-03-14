-- Create qa_follows table
CREATE TABLE IF NOT EXISTS public.qa_follows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES public.qa_questions(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(user_id, question_id)
);

-- Add qa_notifications column to notification_preferences if it doesn't exist
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'notification_preferences' AND COLUMN_NAME = 'qa_notifications') THEN
        ALTER TABLE public.notification_preferences ADD COLUMN qa_notifications BOOLEAN DEFAULT TRUE;
    END IF;
END $$;

-- Enable RLS
ALTER TABLE public.qa_follows ENABLE ROW LEVEL SECURITY;

-- Simple RLS Policies for qa_follows
DROP POLICY IF EXISTS "Users can view their own follows" ON public.qa_follows;
CREATE POLICY "Users can view their own follows" ON public.qa_follows
    FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can follow/unfollow" ON public.qa_follows;
CREATE POLICY "Users can follow/unfollow" ON public.qa_follows
    FOR ALL USING (auth.uid() = user_id);
