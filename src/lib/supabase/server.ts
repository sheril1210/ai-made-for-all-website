import { createServerClient as ssrCreateServerClient, type CookieOptions } from '@supabase/ssr'
import { createClient as supabaseCreateClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * Get and validate environment variables
 */
function getEnvVars(): { url: string; anonKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !anonKey) {
    throw new Error('Missing Supabase environment variables')
  }

  return { url, anonKey }
}

/**
 * Create a Supabase client for server-side usage with cookie-based auth
 * This is the base function using @supabase/ssr for correct cookie handling
 */
export function createServerClient(cookieStore: any) {
  const { url, anonKey } = getEnvVars()

  return ssrCreateServerClient(url, anonKey, {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value
      },
      set(name: string, value: string, options: CookieOptions) {
        try {
          cookieStore.set({ name, value, ...options })
        } catch (error) {
          // This can happen in Server Components if they attempt to set cookies
        }
      },
      remove(name: string, options: CookieOptions) {
        try {
          cookieStore.set({ name, value: '', ...options })
        } catch (error) {
          // This can happen in Server Components if they attempt to set cookies
        }
      },
    },
  })
}

export function createRouteHandlerClient(cookieStore: any) {
  return createServerClient(cookieStore)
}

export function createServerComponentClient(cookieStore: any) {
  return createServerClient(cookieStore)
}

/**
 * Create a Supabase admin client (Service Role)
 * CRITICAL: Use ONLY on the server. Bypasses all RLS policies.
 */
export function createAdminClient(): SupabaseClient {
  const { url } = getEnvVars()
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!serviceRoleKey) {
    throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY environment variable')
  }

  return supabaseCreateClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}

// Export a safe createClient function for server-side (no cookies)
export function createClient() {
  const { url, anonKey } = getEnvVars()
  return supabaseCreateClient(url, anonKey)
}

export const supabase = createClient()
