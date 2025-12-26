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

  // Check for service role key using multiple reliable methods
  let isServiceKey = false;

  // Method 1: Check for JWT service role prefix (most reliable)
  // This is the base64-encoded JWT header + payload start for service_role
  const serviceRoleJwtPrefix = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJvbGUiOiJzZXJ2aWNlX3JvbGUi';
  if (key.startsWith(serviceRoleJwtPrefix)) {
    isServiceKey = true;
  }

  // Method 2: Try to decode JWT and check role field (if it's a JWT)
  // Browser-compatible base64 decoding
  if (!isServiceKey && key.includes('.')) {
    try {
      const parts = key.split('.');
      if (parts.length >= 2) {
        // Decode the payload (second part) - browser-compatible base64url decode
        const base64Url = parts[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
          atob(base64)
            .split('')
            .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        );
        const payload = JSON.parse(jsonPayload);
        // Check if role is "service_role"
        if (payload.role === 'service_role') {
          isServiceKey = true;
        }
      }
    } catch (error) {
      // Not a valid JWT or can't decode - that's okay, continue with other checks
    }
  }

  // Method 3: Check for "service_role" string (more specific than just "service")
  // Only check this if it's not already identified as service key
  if (!isServiceKey && key.toLowerCase().includes('service_role')) {
    isServiceKey = true;
  }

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
