/**
 * Supabase Server-Side Utilities
 *
 * This file exports utilities for creating Supabase clients on the server side.
 * Server-side clients use cookies for authentication and maintain session state.
 *
 * Environment Variables Required:
 * - NEXT_PUBLIC_SUPABASE_URL: Your Supabase project URL
 * - NEXT_PUBLIC_SUPABASE_ANON_KEY: Your Supabase anonymous/public key
 *
 * Usage:
 *
 * In API Routes:
 * ```typescript
 * import { createRouteHandlerClient } from '@/lib/supabase/server'
 * import { cookies } from 'next/headers'
 *
 * export async function GET(request: Request) {
 *   const supabase = createRouteHandlerClient(cookies())
 *   const { data } = await supabase.from('table').select('*')
 *   return Response.json(data)
 * }
 * ```
 *
 * In Server Components:
 * ```typescript
 * import { createServerComponentClient } from '@/lib/supabase/server'
 * import { cookies } from 'next/headers'
 *
 * export default async function Page() {
 *   const supabase = createServerComponentClient(cookies())
 *   const { data } = await supabase.from('table').select('*')
 *   return <div>{data}</div>
 * }
 * ```
 *
 * @see https://supabase.com/docs/guides/auth/server-side
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { cookies as nextCookies } from 'next/headers'

// Cookie interface for type safety
interface CookieStore {
  get: (name: string) => { name: string; value: string } | undefined
  set: (name: string, value: string, options?: any) => void
}

/**
 * Get and validate environment variables
 */
function getEnvVars(): { url: string; anonKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url) {
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_URL environment variable.\n' +
      'Please set it in your .env.local file.\n' +
      'Example: NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co'
    )
  }

  if (!anonKey) {
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_ANON_KEY environment variable.\n' +
      'Please set it in your .env.local file.\n' +
      'You can find this key in your Supabase project settings.'
    )
  }

  return { url, anonKey }
}

/**
 * Create a Supabase client for server-side usage with cookie-based auth
 *
 * @param cookieStore - The cookie store to use for session management
 * @returns Configured Supabase client
 */
export function createServerClient(cookieStore: CookieStore): SupabaseClient {
  const { url, anonKey } = getEnvVars()

  return createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      storage: {
        getItem: async (key: string) => {
          const cookie = cookieStore.get(key)
          return cookie?.value ?? null
        },
        setItem: async (key: string, value: string) => {
          cookieStore.set(key, value, {
            maxAge: 60 * 60 * 24 * 7, // 1 week
            path: '/',
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production',
          })
        },
        removeItem: async (key: string) => {
          cookieStore.set(key, '', {
            maxAge: 0,
            path: '/',
          })
        },
      },
    },
  })
}

/**
 * Create a Supabase client for Next.js API Route Handlers
 *
 * Use this in API routes (/app/api/...) where you have access to the request/response.
 *
 * @param cookieStore - Next.js cookies() from next/headers
 * @returns Configured Supabase client
 */
export function createRouteHandlerClient(cookieStore: ReturnType<typeof nextCookies>): SupabaseClient {
  const { url, anonKey } = getEnvVars()

  return createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      storage: {
        getItem: async (key: string) => {
          const cookie = cookieStore.get(key)
          return cookie?.value ?? null
        },
        setItem: async (key: string, value: string) => {
          cookieStore.set(key, value, {
            maxAge: 60 * 60 * 24 * 7, // 1 week
            path: '/',
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production',
          })
        },
        removeItem: async (key: string) => {
          cookieStore.set(key, '', {
            maxAge: 0,
            path: '/',
          })
        },
      },
    },
  })
}

/**
 * Create a Supabase client for Next.js Server Components
 *
 * Use this in Server Components where you only need read access to data.
 * Note: Server Components cannot modify cookies, so auth state changes
 * should be handled in Route Handlers or Client Components.
 *
 * @param cookieStore - Next.js cookies() from next/headers
 * @returns Configured Supabase client
 */
export function createServerComponentClient(cookieStore: ReturnType<typeof nextCookies>): SupabaseClient {
  const { url, anonKey } = getEnvVars()

  return createClient(url, anonKey, {
    auth: {
      persistSession: false, // Server Components don't persist session
      autoRefreshToken: false, // Server Components don't refresh tokens
      detectSessionInUrl: false,
      storage: {
        getItem: async (key: string) => {
          const cookie = cookieStore.get(key)
          return cookie?.value ?? null
        },
        setItem: async () => {
          // Server Components cannot set cookies
          // This is intentionally a no-op
        },
        removeItem: async () => {
          // Server Components cannot remove cookies
          // This is intentionally a no-op
        },
      },
    },
  })
}

// Export createClient for direct usage
export { createClient }
