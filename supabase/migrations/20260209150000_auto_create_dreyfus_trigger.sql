-- ============================================================================
-- Migration: Auto-create Dreyfus Progression Trigger
-- Purpose: Ensure every new user gets a Dreyfus progression record automatically
-- ============================================================================

-- Function to handle new user progression creation
CREATE OR REPLACE FUNCTION public.handle_new_user_dreyfus_progression()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.dreyfus_progression (user_id, current_stage)
  VALUES (NEW.id, 'beginner')
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to call the function on profile creation
-- This ensures that as soon as a user profile is created (via auth hook or otherwise),
-- the progression record is also created.
DROP TRIGGER IF EXISTS on_auth_user_created_dreyfus ON public.profiles;

CREATE TRIGGER on_auth_user_created_dreyfus
  AFTER INSERT ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_dreyfus_progression();
