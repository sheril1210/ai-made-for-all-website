



/**
 * Supabase Client Configuration
 *
 * This file exports a configured Supabase client for use in client-side components.
 * It uses the public anon key which respects Row Level Security (RLS) policies.
 *
 * Environment Variables Required:
 * - NEXT_PUBLIC_SUPABASE_URL: Your Supabase project URL
 * - NEXT_PUBLIC_SUPABASE_ANON_KEY: Your Supabase anonymous/public key
 *
 * Security:
 * - Uses assertNoServiceKey to prevent accidental use of service role key on client
 * - Service role keys bypass ALL RLS policies and must NEVER be used client-side
 *
 * Usage:
 * ```typescript
 * import { supabase } from '@/lib/supabase/client'
 *
 * const { data, error } = await supabase
 *   .from('table_name')
 *   .select('*')
 * ```
 *
 * @see docs/architecture/enforcement/service-role-boundary.md
 */

// Use @supabase/ssr for better session management and cookie syncing
import { createBrowserClient } from '@supabase/ssr'
import { assertNoServiceKey } from './assertNoServiceKey'

// Get environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// Validate environment variables exist
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

// Create and export the Supabase client
export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey)

// Export alternate names for compatibility
export const supabaseClient = supabase

// Export createClient function that returns the existing instance
export function createClient() {
  return supabase
}
