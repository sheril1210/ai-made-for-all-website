/**
 * Parental Consent API Tests
 * Story 2.4: Parental Consent Workflow (COPPA Compliance)
 * Full TDD coverage for consent request and verification flows
 */

//import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { NextRequest } from 'next/server';

// Mock dependencies
//jest.mock('@supabase/auth-helpers-nextjs');
jest.mock('next/headers', () => ({
  cookies: jest.fn(),
}));

describe('Parental Consent API Tests', () => {
  let mockSupabase: any;
  let mockSession: any;

  beforeEach(() => {
    jest.clearAllMocks();

    mockSession = {
      user: {
        id: '550e8400-e29b-41d4-a716-446655440000',
        email: 'student@example.com',
      },
    };

    mockSupabase = {
      auth: {
        getSession: jest.fn().mockResolvedValue({
          data: { session: mockSession },
          error: null,
        }),
      },
      from: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn(),
      maybeSingle: jest.fn(),
      update: jest.fn().mockReturnThis(),
      upsert: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
    };

    (createRouteHandlerClient as jest.Mock).mockReturnValue(mockSupabase);
  });

  describe('POST /api/parental-consent/request', () => {
    it('should reject unauthenticated requests', async () => {
      mockSupabase.auth.getSession.mockResolvedValueOnce({
        data: { session: null },
        error: null,
      });

      const { default: handler } = require('@/app/api/parental-consent/request');
      const request = new NextRequest('http://localhost:3000/api/parental-consent/request', {
        method: 'POST',
        body: JSON.stringify({
          studentId: '550e8400-e29b-41d4-a716-446655440001',
          parentEmail: 'parent@example.com',
        }),
      });

      const response = await handler.POST(request);
      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data.error).toBe('Unauthorized');
    });

    it('should validate request body with zod schema', async () => {
      const { default: handler } = require('@/app/api/parental-consent/request');
      const request = new NextRequest('http://localhost:3000/api/parental-consent/request', {
        method: 'POST',
        body: JSON.stringify({
          studentId: 'invalid-uuid',
          parentEmail: 'not-an-email',
        }),
      });

      const response = await handler.POST(request);
      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toBe('Invalid request data');
    });

    it('should reject request if student not found', async () => {
      mockSupabase.single.mockResolvedValueOnce({
        data: null,
        error: { message: 'Not found' },
      });

      const { default: handler } = require('@/app/api/parental-consent/request');
      const request = new NextRequest('http://localhost:3000/api/parental-consent/request', {
        method: 'POST',
        body: JSON.stringify({
          studentId: '550e8400-e29b-41d4-a716-446655440001',
          parentEmail: 'parent@example.com',
        }),
      });

      const response = await handler.POST(request);
      expect(response.status).toBe(404);
      const data = await response.json();
      expect(data.error).toContain('Student not found');
    });

    it('should reject if student age group is not 10-13', async () => {
      mockSupabase.single
        .mockResolvedValueOnce({
          data: { id: '550e8400-e29b-41d4-a716-446655440001' },
          error: null,
        })
        .mockResolvedValueOnce({
          data: { id: '550e8400-e29b-41d4-a716-446655440001', age_group: '14-17' },
          error: null,
        });

      const { default: handler } = require('@/app/api/parental-consent/request');
      const request = new NextRequest('http://localhost:3000/api/parental-consent/request', {
        method: 'POST',
        body: JSON.stringify({
          studentId: '550e8400-e29b-41d4-a716-446655440001',
          parentEmail: 'parent@example.com',
        }),
      });

      const response = await handler.POST(request);
      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toContain('Parental consent not required');
    });

    it('should reject if consent already granted', async () => {
      mockSupabase.single
        .mockResolvedValueOnce({
          data: { id: '550e8400-e29b-41d4-a716-446655440001' },
          error: null,
        })
        .mockResolvedValueOnce({
          data: { id: '550e8400-e29b-41d4-a716-446655440001', age_group: '10-13' },
          error: null,
        });

      mockSupabase.maybeSingle.mockResolvedValueOnce({
        data: {
          id: '550e8400-e29b-41d4-a716-446655440002',
          consent_given_at: '2025-12-11T00:00:00Z',
        },
        error: null,
      });

      const { default: handler } = require('@/app/api/parental-consent/request');
      const request = new NextRequest('http://localhost:3000/api/parental-consent/request', {
        method: 'POST',
        body: JSON.stringify({
          studentId: '550e8400-e29b-41d4-a716-446655440001',
          parentEmail: 'parent@example.com',
        }),
      });

      const response = await handler.POST(request);
      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toContain('Consent already granted');
    });

    it('should create consent record with valid request', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();

      mockSupabase.single
        .mockResolvedValueOnce({
          data: { id: '550e8400-e29b-41d4-a716-446655440001' },
          error: null,
        })
        .mockResolvedValueOnce({
          data: { id: '550e8400-e29b-41d4-a716-446655440001', age_group: '10-13' },
          error: null,
        });

      mockSupabase.maybeSingle.mockResolvedValueOnce({
        data: null,
        error: null,
      });

      mockSupabase.upsert.mockReturnValueOnce({
        select: jest.fn().mockReturnValueOnce({
          single: jest.fn().mockResolvedValueOnce({
            data: {
              id: '550e8400-e29b-41d4-a716-446655440003',
              student_id: '550e8400-e29b-41d4-a716-446655440001',
              consent_token: expect.any(String),
            },
            error: null,
          }),
        }),
      });

      mockSupabase.update.mockReturnValueOnce({
        eq: jest.fn().mockResolvedValueOnce({
          error: null,
        }),
      });

      const { default: handler } = require('@/app/api/parental-consent/request');
      const request = new NextRequest('http://localhost:3000/api/parental-consent/request', {
        method: 'POST',
        body: JSON.stringify({
          studentId: '550e8400-e29b-41d4-a716-446655440001',
          parentEmail: 'parent@example.com',
        }),
      });

      const response = await handler.POST(request);
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.consentId).toBeDefined();

      consoleLogSpy.mockRestore();
    });

    it('should set account status to pending_parental_consent', async () => {
      const updateMock = jest.fn().mockReturnValueOnce({
        eq: jest.fn().mockResolvedValueOnce({ error: null }),
      });

      mockSupabase.update = updateMock;
      mockSupabase.single
        .mockResolvedValueOnce({
          data: { id: '550e8400-e29b-41d4-a716-446655440001' },
          error: null,
        })
        .mockResolvedValueOnce({
          data: { id: '550e8400-e29b-41d4-a716-446655440001', age_group: '10-13' },
          error: null,
        });

      mockSupabase.maybeSingle.mockResolvedValueOnce({
        data: null,
        error: null,
      });

      mockSupabase.upsert.mockReturnValueOnce({
        select: jest.fn().mockReturnValueOnce({
          single: jest.fn().mockResolvedValueOnce({
            data: {
              id: '550e8400-e29b-41d4-a716-446655440003',
              student_id: '550e8400-e29b-41d4-a716-446655440001',
            },
            error: null,
          }),
        }),
      });

      const { default: handler } = require('@/app/api/parental-consent/request');
      const request = new NextRequest('http://localhost:3000/api/parental-consent/request', {
        method: 'POST',
        body: JSON.stringify({
          studentId: '550e8400-e29b-41d4-a716-446655440001',
          parentEmail: 'parent@example.com',
        }),
      });

      await handler.POST(request);

      // Verify update was called with pending_parental_consent status
      expect(updateMock).toHaveBeenCalledWith({
        account_status: 'pending_parental_consent',
      });
    });

    it('should generate unique consent token with 7-day expiry', async () => {
      const upsertMock = jest.fn().mockReturnValueOnce({
        select: jest.fn().mockReturnValueOnce({
          single: jest.fn().mockResolvedValueOnce({
            data: {
              id: '550e8400-e29b-41d4-a716-446655440003',
              student_id: '550e8400-e29b-41d4-a716-446655440001',
            },
            error: null,
          }),
        }),
      });

      mockSupabase.upsert = upsertMock;
      mockSupabase.single
        .mockResolvedValueOnce({
          data: { id: '550e8400-e29b-41d4-a716-446655440001' },
          error: null,
        })
        .mockResolvedValueOnce({
          data: { id: '550e8400-e29b-41d4-a716-446655440001', age_group: '10-13' },
          error: null,
        });

      mockSupabase.maybeSingle.mockResolvedValueOnce({
        data: null,
        error: null,
      });

      mockSupabase.update.mockReturnValueOnce({
        eq: jest.fn().mockResolvedValueOnce({ error: null }),
      });

      const { default: handler } = require('@/app/api/parental-consent/request');
      const request = new NextRequest('http://localhost:3000/api/parental-consent/request', {
        method: 'POST',
        body: JSON.stringify({
          studentId: '550e8400-e29b-41d4-a716-446655440001',
          parentEmail: 'parent@example.com',
        }),
      });

      await handler.POST(request);

      const upsertCall = upsertMock.mock.calls[0][0];
      expect(upsertCall).toHaveProperty('consent_token');
      expect(upsertCall).toHaveProperty('token_expires_at');

      // Verify token_expires_at is approximately 7 days from now
      const expiresAt = new Date(upsertCall.token_expires_at);
      const now = new Date();
      const daysUntilExpiry = (expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
      expect(daysUntilExpiry).toBeGreaterThan(6.9);
      expect(daysUntilExpiry).toBeLessThan(7.1);
    });
  });

  describe('POST /api/parental-consent/verify', () => {
    it('should reject if token not provided', async () => {
      const { default: handler } = require('@/app/api/parental-consent/verify');
      const request = new NextRequest('http://localhost:3000/api/parental-consent/verify', {
        method: 'GET',
      });

      const response = await handler.GET(request);
      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toContain('Token is required');
    });

    it('should reject invalid consent token', async () => {
      mockSupabase.maybeSingle.mockResolvedValueOnce({
        data: null,
        error: null,
      });

      const { default: handler } = require('@/app/api/parental-consent/verify');
      const request = new NextRequest('http://localhost:3000/api/parental-consent/verify?token=invalid-token', {
        method: 'GET',
      });

      const response = await handler.GET(request);
      expect(response.status).toBe(404);
      const data = await response.json();
      expect(data.error).toContain('Invalid consent token');
    });

    it('should reject if consent already granted', async () => {
      mockSupabase.maybeSingle.mockResolvedValueOnce({
        data: {
          id: '550e8400-e29b-41d4-a716-446655440002',
          consent_given_at: '2025-12-11T00:00:00Z',
        },
        error: null,
      });

      const { default: handler } = require('@/app/api/parental-consent/verify');
      const request = new NextRequest('http://localhost:3000/api/parental-consent/verify?token=valid-token', {
        method: 'GET',
      });

      const response = await handler.GET(request);
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.alreadyGranted).toBe(true);
    });

    it('should reject expired consent token', async () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1); // 1 day ago

      mockSupabase.maybeSingle.mockResolvedValueOnce({
        data: {
          id: '550e8400-e29b-41d4-a716-446655440002',
          consent_given_at: null,
          token_expires_at: pastDate.toISOString(),
        },
        error: null,
      });

      const { default: handler } = require('@/app/api/parental-consent/verify');
      const request = new NextRequest('http://localhost:3000/api/parental-consent/verify?token=expired-token', {
        method: 'GET',
      });

      const response = await handler.GET(request);
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.expired).toBe(true);
    });

    it('should validate parental consent form submission', async () => {
      const { default: handler } = require('@/app/api/parental-consent/verify');
      const request = new NextRequest('http://localhost:3000/api/parental-consent/verify', {
        method: 'POST',
        body: JSON.stringify({
          token: 'valid-token',
          parentName: '',
          consent: false,
        }),
      });

      const response = await handler.POST(request);
      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toContain('Invalid request data');
    });

    it('should grant consent and update account status', async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 7);

      mockSupabase.maybeSingle.mockResolvedValueOnce({
        data: {
          id: '550e8400-e29b-41d4-a716-446655440002',
          student_id: '550e8400-e29b-41d4-a716-446655440001',
          parent_email: 'parent@example.com',
          consent_given_at: null,
          token_expires_at: futureDate.toISOString(),
        },
        error: null,
      });

      const updateMock1 = jest.fn().mockReturnValueOnce({
        eq: jest.fn().mockResolvedValueOnce({ error: null }),
      });

      const updateMock2 = jest.fn().mockReturnValueOnce({
        eq: jest.fn().mockResolvedValueOnce({ error: null }),
      });

      const selectMock = jest.fn().mockResolvedValueOnce({
        data: {
          full_name: 'Test Student',
          email: 'student@example.com',
        },
        error: null,
      });

      mockSupabase.from = jest.fn()
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              maybeSingle: jest.fn().mockResolvedValueOnce({
                data: {
                  id: '550e8400-e29b-41d4-a716-446655440002',
                  student_id: '550e8400-e29b-41d4-a716-446655440001',
                  parent_email: 'parent@example.com',
                  consent_given_at: null,
                  token_expires_at: futureDate.toISOString(),
                },
                error: null,
              }),
            }),
          }),
        })
        .mockReturnValueOnce({
          update: updateMock1,
        })
        .mockReturnValueOnce({
          update: updateMock2,
        })
        .mockReturnValueOnce({
          select: selectMock,
        });

      const { default: handler } = require('@/app/api/parental-consent/verify');
      const request = new NextRequest('http://localhost:3000/api/parental-consent/verify', {
        method: 'POST',
        body: JSON.stringify({
          token: 'valid-token',
          parentName: 'John Doe',
          consent: true,
        }),
      });

      const response = await handler.POST(request);
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.message).toContain('Consent granted successfully');
    });
  });
});
