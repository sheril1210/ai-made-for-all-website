/**
 * Parent-Child Account Linking API Tests
 * Story 2.5: Parent-Child Account Linking
 * Full TDD coverage for linking workflows
 */

//import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { NextRequest } from 'next/server';

//jest.mock('@supabase/auth-helpers-nextjs');
jest.mock('next/headers', () => ({
  cookies: jest.fn(),
}));

describe('Parent-Child Link API Tests', () => {
  let mockSupabase: any;
  let mockSession: any;

  beforeEach(() => {
    jest.clearAllMocks();

    mockSession = {
      user: {
        id: '550e8400-e29b-41d4-a716-446655440000',
        email: 'parent@example.com',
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

  describe('POST /api/parent-child-link/request - Link existing child account', () => {
    it('should reject unauthenticated requests', async () => {
      mockSupabase.auth.getSession.mockResolvedValueOnce({
        data: { session: null },
        error: null,
      });

      const { default: handler } = require('@/app/api/parent-child-link/request');
      const request = new NextRequest('http://localhost:3000/api/parent-child-link/request', {
        method: 'POST',
        body: JSON.stringify({
          childEmail: 'child@example.com',
        }),
      });

      const response = await handler.POST(request);
      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data.error).toBe('Unauthorized');
    });

    it('should reject if user is not a parent', async () => {
      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          eq: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              maybeSingle: jest.fn().mockResolvedValueOnce({
                data: null,
                error: null,
              }),
            }),
          }),
        }),
      });

      const { default: handler } = require('@/app/api/parent-child-link/request');
      const request = new NextRequest('http://localhost:3000/api/parent-child-link/request', {
        method: 'POST',
        body: JSON.stringify({
          childEmail: 'child@example.com',
        }),
      });

      const response = await handler.POST(request);
      expect(response.status).toBe(403);
      const data = await response.json();
      expect(data.error).toContain('Only parent users');
    });

    it('should reject if child account not found', async () => {
      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          eq: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              maybeSingle: jest.fn().mockResolvedValueOnce({
                data: { role_name: 'parent' },
                error: null,
              }),
            }),
          }),
        }),
      });

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          eq: jest.fn().mockReturnValueOnce({
            maybeSingle: jest.fn().mockResolvedValueOnce({
              data: null,
              error: null,
            }),
          }),
        }),
      });

      const { default: handler } = require('@/app/api/parent-child-link/request');
      const request = new NextRequest('http://localhost:3000/api/parent-child-link/request', {
        method: 'POST',
        body: JSON.stringify({
          childEmail: 'nonexistent@example.com',
        }),
      });

      const response = await handler.POST(request);
      expect(response.status).toBe(404);
      const data = await response.json();
      expect(data.error).toContain('Child account not found');
    });

    it('should create pending link for existing child account', async () => {
      const insertMock = jest.fn().mockReturnValueOnce({
        select: jest.fn().mockReturnValueOnce({
          single: jest.fn().mockResolvedValueOnce({
            data: {
              id: '550e8400-e29b-41d4-a716-446655440003',
              parent_id: '550e8400-e29b-41d4-a716-446655440000',
              child_id: '550e8400-e29b-41d4-a716-446655440001',
              status: 'pending',
            },
            error: null,
          }),
        }),
      });

      mockSupabase.insert = insertMock;
      mockSupabase.from = jest.fn()
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              eq: jest.fn().mockReturnValueOnce({
                eq: jest.fn().mockReturnValueOnce({
                  maybeSingle: jest.fn().mockResolvedValueOnce({
                    data: { role_name: 'parent' },
                    error: null,
                  }),
                }),
              }),
            }),
          }),
        })
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              eq: jest.fn().mockReturnValueOnce({
                maybeSingle: jest.fn().mockResolvedValueOnce({
                  data: {
                    id: '550e8400-e29b-41d4-a716-446655440001',
                    full_name: 'Test Child',
                    email: 'child@example.com',
                  },
                  error: null,
                }),
              }),
            }),
          }),
        })
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              eq: jest.fn().mockReturnValueOnce({
                eq: jest.fn().mockReturnValueOnce({
                  maybeSingle: jest.fn().mockResolvedValueOnce({
                    data: { role_name: 'student' },
                    error: null,
                  }),
                }),
              }),
            }),
          }),
        })
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              eq: jest.fn().mockReturnValueOnce({
                eq: jest.fn().mockReturnValueOnce({
                  maybeSingle: jest.fn().mockResolvedValueOnce({
                    data: null,
                    error: null,
                  }),
                }),
              }),
            }),
          }),
        })
        .mockReturnValueOnce(insertMock);

      const { default: handler } = require('@/app/api/parent-child-link/request');
      const request = new NextRequest('http://localhost:3000/api/parent-child-link/request', {
        method: 'POST',
        body: JSON.stringify({
          childEmail: 'child@example.com',
          relationship: 'parent',
        }),
      });

      const response = await handler.POST(request);
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.linkId).toBeDefined();
      expect(data.childName).toBe('Test Child');
    });

    it('should reject duplicate active link', async () => {
      mockSupabase.from = jest.fn()
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              eq: jest.fn().mockReturnValueOnce({
                eq: jest.fn().mockReturnValueOnce({
                  maybeSingle: jest.fn().mockResolvedValueOnce({
                    data: { role_name: 'parent' },
                    error: null,
                  }),
                }),
              }),
            }),
          }),
        })
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              eq: jest.fn().mockReturnValueOnce({
                maybeSingle: jest.fn().mockResolvedValueOnce({
                  data: {
                    id: '550e8400-e29b-41d4-a716-446655440001',
                    full_name: 'Test Child',
                    email: 'child@example.com',
                  },
                  error: null,
                }),
              }),
            }),
          }),
        })
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              eq: jest.fn().mockReturnValueOnce({
                eq: jest.fn().mockReturnValueOnce({
                  maybeSingle: jest.fn().mockResolvedValueOnce({
                    data: { role_name: 'student' },
                    error: null,
                  }),
                }),
              }),
            }),
          }),
        })
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              eq: jest.fn().mockReturnValueOnce({
                eq: jest.fn().mockReturnValueOnce({
                  maybeSingle: jest.fn().mockResolvedValueOnce({
                    data: {
                      id: '550e8400-e29b-41d4-a716-446655440003',
                      status: 'active',
                    },
                    error: null,
                  }),
                }),
              }),
            }),
          }),
        });

      const { default: handler } = require('@/app/api/parent-child-link/request');
      const request = new NextRequest('http://localhost:3000/api/parent-child-link/request', {
        method: 'POST',
        body: JSON.stringify({
          childEmail: 'child@example.com',
        }),
      });

      const response = await handler.POST(request);
      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toContain('already linked');
    });
  });

  describe('POST /api/parent-child-link/create - Create new child account', () => {
    it('should validate date of birth format', async () => {
      const { default: handler } = require('@/app/api/parent-child-link/create');
      const request = new NextRequest('http://localhost:3000/api/parent-child-link/create', {
        method: 'POST',
        body: JSON.stringify({
          fullName: 'Test Child',
          dateOfBirth: 'invalid-date',
          relationship: 'parent',
        }),
      });

      const response = await handler.POST(request);
      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toContain('Invalid request data');
    });

    it('should validate age is within 10-22 range', async () => {
      mockSupabase.from = jest.fn().mockReturnValueOnce({
        select: jest.fn().mockReturnValueOnce({
          eq: jest.fn().mockReturnValueOnce({
            single: jest.fn().mockResolvedValueOnce({
              data: {
                full_name: 'Test Parent',
                email: 'parent@example.com',
              },
              error: null,
            }),
          }),
        }),
      });

      const { default: handler } = require('@/app/api/parent-child-link/create');
      const request = new NextRequest('http://localhost:3000/api/parent-child-link/create', {
        method: 'POST',
        body: JSON.stringify({
          fullName: 'Test Child',
          dateOfBirth: '2020-01-01', // 4 or 5 years old
          relationship: 'parent',
        }),
      });

      const response = await handler.POST(request);
      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toContain('between 10 and 22');
    });

    it('should create student account with proper age group calculation', async () => {
      // Child born 2015-01-01 = ~10 years old = '10-13' age group
      const birthDate = '2015-01-01';

      mockSupabase.from = jest.fn()
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              single: jest.fn().mockResolvedValueOnce({
                data: {
                  full_name: 'Test Parent',
                  email: 'parent@example.com',
                },
                error: null,
              }),
            }),
          }),
        })
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              eq: jest.fn().mockReturnValueOnce({
                eq: jest.fn().mockReturnValueOnce({
                  maybeSingle: jest.fn().mockResolvedValueOnce({
                    data: { role_name: 'parent' },
                    error: null,
                  }),
                }),
              }),
            }),
          }),
        });

      mockSupabase.auth.signUp.mockResolvedValueOnce({
        data: {
          user: {
            id: '550e8400-e29b-41d4-a716-446655440002',
          },
        },
        error: null,
      });

      // Mock remaining operations
      const upsertMock = jest.fn().mockResolvedValueOnce({ error: null });
      const roleInsertMock = jest.fn().mockResolvedValueOnce({ error: null });
      const studentInsertMock = jest.fn().mockResolvedValueOnce({ error: null });
      const consentInsertMock = jest.fn().mockResolvedValueOnce({ error: null });
      const linkInsertMock = jest.fn().mockReturnValueOnce({
        select: jest.fn().mockReturnValueOnce({
          single: jest.fn().mockResolvedValueOnce({
            data: {
              id: '550e8400-e29b-41d4-a716-446655440003',
              parent_id: '550e8400-e29b-41d4-a716-446655440000',
              child_id: '550e8400-e29b-41d4-a716-446655440002',
              status: 'active',
            },
            error: null,
          }),
        }),
      });

      mockSupabase.from = jest.fn()
        .mockReturnValueOnce({ upsert: upsertMock })
        .mockReturnValueOnce({ insert: roleInsertMock })
        .mockReturnValueOnce({ insert: studentInsertMock })
        .mockReturnValueOnce({ insert: consentInsertMock })
        .mockReturnValueOnce(linkInsertMock);

      const { default: handler } = require('@/app/api/parent-child-link/create');
      const request = new NextRequest('http://localhost:3000/api/parent-child-link/create', {
        method: 'POST',
        body: JSON.stringify({
          fullName: 'Test Child',
          dateOfBirth: birthDate,
          relationship: 'parent',
        }),
      });

      const response = await handler.POST(request);
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.child.ageGroup).toBe('10-13');
    });

    it('should auto-grant parental consent for under-13 children', async () => {
      const birthDate = '2015-01-01';
      const consentInsertMock = jest.fn().mockResolvedValueOnce({ error: null });

      mockSupabase.from = jest.fn()
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              single: jest.fn().mockResolvedValueOnce({
                data: {
                  full_name: 'Test Parent',
                  email: 'parent@example.com',
                },
                error: null,
              }),
            }),
          }),
        })
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              eq: jest.fn().mockReturnValueOnce({
                eq: jest.fn().mockReturnValueOnce({
                  maybeSingle: jest.fn().mockResolvedValueOnce({
                    data: { role_name: 'parent' },
                    error: null,
                  }),
                }),
              }),
            }),
          }),
        });

      mockSupabase.auth.signUp.mockResolvedValueOnce({
        data: {
          user: {
            id: '550e8400-e29b-41d4-a716-446655440002',
          },
        },
        error: null,
      });

      mockSupabase.from = jest.fn()
        .mockReturnValueOnce({ upsert: jest.fn().mockResolvedValueOnce({ error: null }) })
        .mockReturnValueOnce({ insert: jest.fn().mockResolvedValueOnce({ error: null }) })
        .mockReturnValueOnce({ insert: jest.fn().mockResolvedValueOnce({ error: null }) })
        .mockReturnValueOnce({ insert: consentInsertMock })
        .mockReturnValueOnce({
          insert: jest.fn().mockReturnValueOnce({
            select: jest.fn().mockReturnValueOnce({
              single: jest.fn().mockResolvedValueOnce({
                data: {
                  id: '550e8400-e29b-41d4-a716-446655440003',
                  status: 'active',
                },
                error: null,
              }),
            }),
          }),
        });

      const { default: handler } = require('@/app/api/parent-child-link/create');
      const request = new NextRequest('http://localhost:3000/api/parent-child-link/create', {
        method: 'POST',
        body: JSON.stringify({
          fullName: 'Test Child',
          dateOfBirth: birthDate,
          relationship: 'parent',
        }),
      });

      const response = await handler.POST(request);
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.consentAutoGranted).toBe(true);

      // Verify consent insert was called with consent_given_at
      const consentCall = consentInsertMock.mock.calls[0][0];
      expect(consentCall).toHaveProperty('consent_given_at');
    });
  });

  describe('POST /api/parent-child-link/accept - Child accepts or rejects link', () => {
    it('should reject invalid link ID', async () => {
      const { default: handler } = require('@/app/api/parent-child-link/accept');
      const request = new NextRequest('http://localhost:3000/api/parent-child-link/accept', {
        method: 'POST',
        body: JSON.stringify({
          linkId: 'invalid-uuid',
          accept: true,
        }),
      });

      const response = await handler.POST(request);
      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toContain('Invalid request data');
    });

    it('should reject if child is not authorized to respond', async () => {
      mockSupabase.from = jest.fn().mockReturnValueOnce({
        select: jest.fn().mockReturnValueOnce({
          eq: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              maybeSingle: jest.fn().mockResolvedValueOnce({
                data: {
                  id: '550e8400-e29b-41d4-a716-446655440003',
                  parent_id: '550e8400-e29b-41d4-a716-446655440000',
                  child_id: '550e8400-e29b-41d4-a716-446655440099', // Different child
                  status: 'pending',
                },
                error: null,
              }),
            }),
          }),
        }),
      });

      const { default: handler } = require('@/app/api/parent-child-link/accept');
      const request = new NextRequest('http://localhost:3000/api/parent-child-link/accept', {
        method: 'POST',
        body: JSON.stringify({
          linkId: '550e8400-e29b-41d4-a716-446655440003',
          accept: true,
        }),
      });

      const response = await handler.POST(request);
      expect(response.status).toBe(403);
      const data = await response.json();
      expect(data.error).toContain('not authorized');
    });

    it('should accept pending link request and set status to active', async () => {
      const updateMock = jest.fn().mockResolvedValueOnce({ error: null });

      mockSupabase.from = jest.fn()
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              eq: jest.fn().mockReturnValueOnce({
                maybeSingle: jest.fn().mockResolvedValueOnce({
                  data: {
                    id: '550e8400-e29b-41d4-a716-446655440003',
                    parent_id: '550e8400-e29b-41d4-a716-446655440000',
                    child_id: '550e8400-e29b-41d4-a716-446655440001',
                    status: 'pending',
                    profiles: {
                      full_name: 'Test Parent',
                    },
                  },
                  error: null,
                }),
              }),
            }),
          }),
        })
        .mockReturnValueOnce({
          update: updateMock,
        });

      const { default: handler } = require('@/app/api/parent-child-link/accept');
      const request = new NextRequest('http://localhost:3000/api/parent-child-link/accept', {
        method: 'POST',
        body: JSON.stringify({
          linkId: '550e8400-e29b-41d4-a716-446655440003',
          accept: true,
        }),
      });

      const response = await handler.POST(request);
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.status).toBe('active');

      // Verify update was called
      expect(updateMock).toHaveBeenCalled();
    });

    it('should reject pending link request and set status to rejected', async () => {
      const updateMock = jest.fn().mockResolvedValueOnce({ error: null });

      mockSupabase.from = jest.fn()
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              eq: jest.fn().mockReturnValueOnce({
                maybeSingle: jest.fn().mockResolvedValueOnce({
                  data: {
                    id: '550e8400-e29b-41d4-a716-446655440003',
                    parent_id: '550e8400-e29b-41d4-a716-446655440000',
                    child_id: '550e8400-e29b-41d4-a716-446655440001',
                    status: 'pending',
                    profiles: {
                      full_name: 'Test Parent',
                    },
                  },
                  error: null,
                }),
              }),
            }),
          }),
        })
        .mockReturnValueOnce({
          update: updateMock,
        });

      const { default: handler } = require('@/app/api/parent-child-link/accept');
      const request = new NextRequest('http://localhost:3000/api/parent-child-link/accept', {
        method: 'POST',
        body: JSON.stringify({
          linkId: '550e8400-e29b-41d4-a716-446655440003',
          accept: false,
        }),
      });

      const response = await handler.POST(request);
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.status).toBe('rejected');
    });
  });
});
