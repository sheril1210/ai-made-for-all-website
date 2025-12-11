/**
 * Tests for Supabase client configuration
 *
 * Acceptance Criteria:
 * - Supabase client is configured with environment variables
 * - NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set
 * - A lib/supabase/client.ts file exports a configured Supabase client
 * - Connection to Supabase is verified (test query succeeds)
 */

describe('Supabase Client Configuration', () => {
  beforeEach(() => {
    // Set up environment variables
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test-project.supabase.co'
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key'
  })

  describe('Environment Variables', () => {
    it('should have NEXT_PUBLIC_SUPABASE_URL defined', () => {
      expect(process.env.NEXT_PUBLIC_SUPABASE_URL).toBeDefined()
      expect(process.env.NEXT_PUBLIC_SUPABASE_URL).toContain('supabase')
    })

    it('should have NEXT_PUBLIC_SUPABASE_ANON_KEY defined', () => {
      expect(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY).toBeDefined()
      expect(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY).not.toContain('service')
    })
  })

  describe('Client Export', () => {
    it('should export a configured Supabase client from lib/supabase/client.ts', () => {
      const { supabase } = require('../client')
      expect(supabase).toBeDefined()
      expect(supabase).toHaveProperty('from')
      expect(supabase).toHaveProperty('auth')
    })

    it('should create client with correct configuration options', () => {
      const { supabase } = require('../client')

      // Verify client is configured
      expect(supabase.auth).toBeDefined()
      expect(typeof supabase.from).toBe('function')
    })

    it('should throw error if service role key is used', () => {
      // Save original key
      const originalKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

      // Test that assertNoServiceKey is used
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJvbGUiOiJzZXJ2aWNlX3JvbGUi'

      expect(() => {
        // Re-require to trigger validation
        jest.resetModules()
        require('../client')
      }).toThrow(/SECURITY VIOLATION/)

      // Restore original key
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = originalKey
      jest.resetModules()
    })
  })

  describe('Client Configuration', () => {
    it('should configure auth settings correctly', () => {
      const { supabase } = require('../client')
      expect(supabase.auth).toBeDefined()
      expect(supabase.auth.getSession).toBeDefined()
      expect(supabase.auth.onAuthStateChange).toBeDefined()
    })

    it('should be usable for database queries', () => {
      const { supabase } = require('../client')

      // Verify the client has database query capabilities
      expect(typeof supabase.from).toBe('function')
      expect(typeof supabase.rpc).toBe('function')

      // Test that from() returns a query builder
      const queryBuilder = supabase.from('test_table')
      expect(queryBuilder).toBeDefined()
      expect(typeof queryBuilder.select).toBe('function')
    })

    it('should throw error if NEXT_PUBLIC_SUPABASE_URL is missing', () => {
      const originalUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
      delete process.env.NEXT_PUBLIC_SUPABASE_URL

      expect(() => {
        jest.resetModules()
        require('../client')
      }).toThrow(/Missing NEXT_PUBLIC_SUPABASE_URL/)

      // Restore
      process.env.NEXT_PUBLIC_SUPABASE_URL = originalUrl
      jest.resetModules()
    })

    it('should throw error if NEXT_PUBLIC_SUPABASE_ANON_KEY is missing', () => {
      const originalKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

      expect(() => {
        jest.resetModules()
        require('../client')
      }).toThrow(/Missing NEXT_PUBLIC_SUPABASE_ANON_KEY/)

      // Restore
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = originalKey
      jest.resetModules()
    })
  })
})
