/**
 * Runtime security check to prevent service role key usage on client side.
 *
 * Service role keys bypass ALL RLS policies and should NEVER be used in:
 * - Frontend components
 * - Client-side API calls
 * - Browser-executed code
 *
 * Allowed usage:
 * - Server-side API routes (Next.js API)
 * - Supabase Edge Functions
 * - Background jobs
 *
 * @param key - Supabase API key to validate
 * @throws Error if service role key detected
 *
 * @see docs/architecture/enforcement/service-role-boundary.md
 */
export function assertNoServiceKey(key: string | undefined): void {
  if (!key) {
    throw new Error(
      '🚨 SECURITY: Supabase API key is undefined\n' +
      'Ensure NEXT_PUBLIC_SUPABASE_ANON_KEY is set in environment variables'
    );
  }

  // Service role keys are typically longer and contain "service" in metadata
  const isServiceKey =
    key.includes('service') ||
    key.length > 60 ||  // Service keys are longer than anon keys
    key.startsWith('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJvbGUiOiJzZXJ2aWNlX3JvbGUi');  // JWT service role prefix

  if (isServiceKey) {
    throw new Error(
      '🚨 SECURITY VIOLATION: Service role key detected on client side!\n\n' +
      'Service role keys bypass ALL RLS policies and MUST NOT be used in frontend code.\n' +
      'This would allow:\n' +
      '  - Students to see each other\'s data\n' +
      '  - Parents to see all children\'s data (not just linked children)\n' +
      '  - All soft-deleted records to be exposed\n' +
      '  - Complete COPPA/FERPA compliance breakdown\n\n' +
      'Solution:\n' +
      '  - Use NEXT_PUBLIC_SUPABASE_ANON_KEY instead\n' +
      '  - Service role ONLY in: /api routes, Edge Functions, background jobs\n\n' +
      'Documentation: docs/architecture/enforcement/service-role-boundary.md'
    );
  }
}
