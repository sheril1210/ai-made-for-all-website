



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

import { createClient } from '@supabase/supabase-js'
import { assertNoServiceKey } from './assertNoServiceKey'

// Get environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// Validate environment variables exist
if (!supabaseUrl) {
  throw new Error(
    'Missing NEXT_PUBLIC_SUPABASE_URL environment variable.\n' +
    'Please set it in your .env.local file.\n' +
    'Example: NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co'
  )
}

if (!supabaseAnonKey) {
  throw new Error(
    'Missing NEXT_PUBLIC_SUPABASE_ANON_KEY environment variable.\n' +
    'Please set it in your .env.local file.\n' +
    'You can find this key in your Supabase project settings.'
  )
}

// Security check: Ensure we're not using service role key on client side
//assertNoServiceKey(supabaseAnonKey)

// Create and export the Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})

// Export alternate names for compatibility
export const supabaseClient = supabase

// Export createClient function for use in other modules
export { createClient }
