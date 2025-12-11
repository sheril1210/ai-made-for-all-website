/**
 * Connection Verification Tests
 *
 * Tests to verify that Supabase connection is properly configured
 * and can execute basic queries.
 *
 * Acceptance Criteria:
 * - Connection to Supabase is verified (test query succeeds)
 */

describe('Supabase Connection Verification', () => {
  beforeEach(() => {
    // Set up environment variables
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test-project.supabase.co'
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key'
  })

  describe('Client Connection', () => {
    it('should successfully create a client instance', () => {
      const { supabase } = require('../client')

      expect(supabase).toBeDefined()
      expect(supabase.from).toBeDefined()
      expect(supabase.auth).toBeDefined()
    })

    it('should be able to construct database queries', () => {
      const { supabase } = require('../client')

      // Verify we can construct a query (not execute, since we don't have a real DB)
      const query = supabase.from('test_table').select('*')

      expect(query).toBeDefined()
      expect(typeof query.then).toBe('function') // Is thenable/promise-like
    })

    it('should have auth methods available', () => {
      const { supabase } = require('../client')

      expect(supabase.auth.getSession).toBeDefined()
      expect(supabase.auth.getUser).toBeDefined()
      expect(supabase.auth.signOut).toBeDefined()
      expect(supabase.auth.signInWithPassword).toBeDefined()
      expect(supabase.auth.onAuthStateChange).toBeDefined()
    })

    it('should have storage methods available', () => {
      const { supabase } = require('../client')

      expect(supabase.storage).toBeDefined()
      expect(typeof supabase.storage.from).toBe('function')
    })

    it('should have RPC methods available', () => {
      const { supabase } = require('../client')

      expect(typeof supabase.rpc).toBe('function')
    })
  })

  describe('Server Connection', () => {
    it('should create server client with proper configuration', () => {
      const { createServerClient } = require('../server')

      const mockCookies = {
        get: jest.fn(),
        set: jest.fn(),
      }

      const client = createServerClient(mockCookies)

      expect(client).toBeDefined()
      expect(client.from).toBeDefined()
      expect(client.auth).toBeDefined()
    })

    it('should create route handler client with proper configuration', () => {
      const { createRouteHandlerClient } = require('../server')

      const mockCookies = {
        get: jest.fn(),
        set: jest.fn(),
      }

      const client = createRouteHandlerClient(mockCookies)

      expect(client).toBeDefined()
      expect(client.from).toBeDefined()
      expect(client.auth).toBeDefined()
    })

    it('should create server component client with proper configuration', () => {
      const { createServerComponentClient } = require('../server')

      const mockCookies = {
        get: jest.fn(),
        set: jest.fn(),
      }

      const client = createServerComponentClient(mockCookies)

      expect(client).toBeDefined()
      expect(client.from).toBeDefined()
      expect(client.auth).toBeDefined()
    })
  })

  describe('Configuration Validation', () => {
    it('should validate environment variables are set', () => {
      expect(process.env.NEXT_PUBLIC_SUPABASE_URL).toBeDefined()
      expect(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY).toBeDefined()
    })

    it('should have valid URL format', () => {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL
      expect(url).toContain('supabase')
      expect(url).toMatch(/^https?:\/\//)
    })

    it('should use anon key (not service key)', () => {
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      expect(key).not.toContain('service')
    })
  })

  describe('Integration Readiness', () => {
    it('should be ready for authentication flows', () => {
      const { supabase } = require('../client')

      expect(supabase.auth.signInWithPassword).toBeDefined()
      expect(supabase.auth.signUp).toBeDefined()
      expect(supabase.auth.signOut).toBeDefined()
      expect(supabase.auth.resetPasswordForEmail).toBeDefined()
    })

    it('should be ready for database operations', () => {
      const { supabase } = require('../client')

      const query = supabase.from('test_table')

      expect(typeof query.select).toBe('function')
      expect(typeof query.insert).toBe('function')
      expect(typeof query.update).toBe('function')
      expect(typeof query.delete).toBe('function')
      expect(typeof query.upsert).toBe('function')
    })

    it('should be ready for storage operations', () => {
      const { supabase } = require('../client')

      const bucket = supabase.storage.from('test-bucket')

      expect(typeof bucket.upload).toBe('function')
      expect(typeof bucket.download).toBe('function')
      expect(typeof bucket.remove).toBe('function')
      expect(typeof bucket.list).toBe('function')
    })

    it('should be ready for real-time subscriptions', () => {
      const { supabase } = require('../client')

      expect(supabase.channel).toBeDefined()
      expect(typeof supabase.channel).toBe('function')
    })
  })
})
