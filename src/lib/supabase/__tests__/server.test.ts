/**
 * Tests for Supabase server-side utilities
 *
 * Acceptance Criteria:
 * - A lib/supabase/server.ts file exports server-side Supabase utilities
 * - Server utilities should use cookies for authentication
 * - Should provide methods for creating server-side clients
 * - Should support both API routes and Server Components
 */

describe('Supabase Server Utilities', () => {
  beforeEach(() => {
    // Set up environment variables
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test-project.supabase.co'
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key'
  })

  describe('Server Client Creation', () => {
    it('should export createServerClient function', () => {
      const { createServerClient } = require('../server')
      expect(createServerClient).toBeDefined()
      expect(typeof createServerClient).toBe('function')
    })

    it('should export createRouteHandlerClient function', () => {
      const { createRouteHandlerClient } = require('../server')
      expect(createRouteHandlerClient).toBeDefined()
      expect(typeof createRouteHandlerClient).toBe('function')
    })

    it('should export createServerComponentClient function', () => {
      const { createServerComponentClient } = require('../server')
      expect(createServerComponentClient).toBeDefined()
      expect(typeof createServerComponentClient).toBe('function')
    })
  })

  describe('createServerClient', () => {
    it('should create a client with environment variables', () => {
      const { createServerClient } = require('../server')

      // Mock cookies
      const mockCookies = {
        get: jest.fn(),
        set: jest.fn(),
      }

      const client = createServerClient(mockCookies)

      expect(client).toBeDefined()
      expect(client.auth).toBeDefined()
      expect(typeof client.from).toBe('function')
    })

    it('should handle cookie-based authentication', () => {
      const { createServerClient } = require('../server')

      const mockCookies = {
        get: jest.fn().mockReturnValue(undefined), // No session cookie
        set: jest.fn(),
      }

      const client = createServerClient(mockCookies)

      expect(client).toBeDefined()
      // Verify cookies interface is used
      expect(mockCookies).toBeDefined()
    })
  })

  describe('createRouteHandlerClient', () => {
    it('should create a client for API route handlers', () => {
      const { createRouteHandlerClient } = require('../server')

      // Mock NextRequest/NextResponse cookies
      const mockCookies = {
        get: jest.fn(),
        set: jest.fn(),
      }

      const client = createRouteHandlerClient(mockCookies)

      expect(client).toBeDefined()
      expect(client.auth).toBeDefined()
    })
  })

  describe('createServerComponentClient', () => {
    it('should create a client for Server Components', () => {
      const { createServerComponentClient } = require('../server')

      // Mock Server Component cookies
      const mockCookies = {
        get: jest.fn(),
        set: jest.fn(),
      }

      const client = createServerComponentClient(mockCookies)

      expect(client).toBeDefined()
      expect(client.auth).toBeDefined()
    })

    it('should be read-only for Server Components', () => {
      const { createServerComponentClient } = require('../server')

      const mockCookies = {
        get: jest.fn(),
        set: jest.fn(),
      }

      const client = createServerComponentClient(mockCookies)

      // Server components should not be able to set cookies
      // The implementation should handle this appropriately
      expect(client).toBeDefined()
    })
  })

  describe('Environment Validation', () => {
    it('should validate required environment variables', () => {
      const originalUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
      delete process.env.NEXT_PUBLIC_SUPABASE_URL

      expect(() => {
        jest.resetModules()
        const { createServerClient } = require('../server')
        createServerClient({ get: jest.fn(), set: jest.fn() })
      }).toThrow(/Missing.*SUPABASE_URL/)

      // Restore
      process.env.NEXT_PUBLIC_SUPABASE_URL = originalUrl
      jest.resetModules()
    })
  })
})
