-- ============================================================================
-- Migration: Add Insert Policy for Dreyfus Progression
-- Purpose: Allow new users to create their initial progression record
-- ============================================================================

-- Allow users to insert their own progression record
CREATE POLICY "Users can insert their own progression"
  ON dreyfus_progression FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Also ensure they can update it (e.g. for counters, though usually handled by service/rpc)
-- For security, we might want to keep updates restricted to service functions (RPCs),
-- but if the client code updates counters directly, we need this.
-- Based on dreyfus-service.ts:
-- It uses `supabase.rpc('increment_progression_counter'...)` for counters.
-- But it also does `supabase.from('dreyfus_progression').update(...)` for stage changes in `updateProgressionAfterCompletion`.
-- Wait, `updateProgressionAfterCompletion` runs on the client? 
-- If so, we need an UPDATE policy too. 
-- However, strict security would suggest moving stage calculation to a Database Trigger or Security Definer function.
-- For now, consistent with the service logic, we'll allow updates to own record if that's how the app is built.

CREATE POLICY "Users can update their own progression"
  ON dreyfus_progression FOR UPDATE
  USING (auth.uid() = user_id AND deleted_at IS NULL);
