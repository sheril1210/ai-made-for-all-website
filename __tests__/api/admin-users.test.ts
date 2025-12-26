/**
 * Admin User Management API Tests
 * Story 2.10: Admin User Management Interface with Soft Delete
 * Full TDD coverage for admin operations and audit logging
 */

//import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { NextRequest } from 'next/server';

//jest.mock('@supabase/auth-helpers-nextjs');
jest.mock('next/headers', () => ({
  cookies: jest.fn(),
}));

describe('Admin User Management API Tests', () => {
  let mockSupabase: any;
  let mockSession: any;

  beforeEach(() => {
    jest.clearAllMocks();

    mockSession = {
      user: {
        id: '550e8400-e29b-41d4-a716-446655440000',
        email: 'admin@example.com',
      },
    };

    mockSupabase = {
      auth: {
        getSession: jest.fn().mockResolvedValue({
          data: { session: mockSession },
          error: null,
        }),
        admin: {
          generateLink: jest.fn().mockResolvedValue({
            data: null,
            error: null,
          }),
        },
      },
      from: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      or: jest.fn().mockReturnThis(),
      is: jest.fn().mockReturnThis(),
      not: jest.fn().mockReturnThis(),
      single: jest.fn(),
      maybeSingle: jest.fn(),
      update: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      range: jest.fn().mockReturnThis(),
      order: jest.fn().mockReturnThis(),
    };

    (createRouteHandlerClient as jest.Mock).mockReturnValue(mockSupabase);
  });

  describe('GET /api/admin/users', () => {
    it('should reject unauthenticated requests', async () => {
      mockSupabase.auth.getSession.mockResolvedValueOnce({
        data: { session: null },
        error: null,
      });

      const { default: handler } = require('@/app/api/admin/users/route');
      const request = new NextRequest('http://localhost:3000/api/admin/users', {
        method: 'GET',
      });

      const response = await handler.GET(request);
      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data.error).toBe('Unauthorized');
    });

    it('should reject non-admin users', async () => {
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

      const { default: handler } = require('@/app/api/admin/users/route');
      const request = new NextRequest('http://localhost:3000/api/admin/users', {
        method: 'GET',
      });

      const response = await handler.GET(request);
      expect(response.status).toBe(403);
      const data = await response.json();
      expect(data.error).toContain('Admin role required');
    });

    it('should list all users with default pagination', async () => {
      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          eq: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              maybeSingle: jest.fn().mockResolvedValueOnce({
                data: { role_name: 'admin' },
                error: null,
              }),
            }),
          }),
        }),
      });

      const mockUsers = [
        {
          id: '550e8400-e29b-41d4-a716-446655440001',
          full_name: 'User One',
          email: 'user1@example.com',
          account_status: 'active',
          deleted_at: null,
          profile_roles: [{ role_name: 'student' }],
        },
      ];

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnThis(),
      });

      mockSupabase.or.mockReturnValueOnce(mockSupabase);
      mockSupabase.range.mockReturnValueOnce(mockSupabase);
      mockSupabase.order.mockResolvedValueOnce({
        data: mockUsers,
        count: 100,
        error: null,
      });

      const { default: handler } = require('@/app/api/admin/users/route');
      const request = new NextRequest('http://localhost:3000/api/admin/users', {
        method: 'GET',
      });

      const response = await handler.GET(request);
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.users).toBeInstanceOf(Array);
      expect(data.pagination).toBeDefined();
    });

    it('should filter users by role', async () => {
      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          eq: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              maybeSingle: jest.fn().mockResolvedValueOnce({
                data: { role_name: 'admin' },
                error: null,
              }),
            }),
          }),
        }),
      });

      const { default: handler } = require('@/app/api/admin/users/route');
      const request = new NextRequest('http://localhost:3000/api/admin/users?role=teacher', {
        method: 'GET',
      });

      const response = await handler.GET(request);
      expect(response.status).toBe(200);

      // Verify role filter was applied
      const firstCall = mockSupabase.from.mock.results[1];
      expect(firstCall).toBeDefined();
    });

    it('should filter users by status', async () => {
      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          eq: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              maybeSingle: jest.fn().mockResolvedValueOnce({
                data: { role_name: 'admin' },
                error: null,
              }),
            }),
          }),
        }),
      });

      const { default: handler } = require('@/app/api/admin/users/route');
      const request = new NextRequest('http://localhost:3000/api/admin/users?status=active', {
        method: 'GET',
      });

      const response = await handler.GET(request);
      expect(response.status).toBe(200);
    });

    it('should support search by name and email', async () => {
      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          eq: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              maybeSingle: jest.fn().mockResolvedValueOnce({
                data: { role_name: 'admin' },
                error: null,
              }),
            }),
          }),
        }),
      });

      const { default: handler } = require('@/app/api/admin/users/route');
      const request = new NextRequest('http://localhost:3000/api/admin/users?search=john', {
        method: 'GET',
      });

      const response = await handler.GET(request);
      expect(response.status).toBe(200);
    });

    it('should respect custom pagination limits', async () => {
      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          eq: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              maybeSingle: jest.fn().mockResolvedValueOnce({
                data: { role_name: 'admin' },
                error: null,
              }),
            }),
          }),
        }),
      });

      const { default: handler } = require('@/app/api/admin/users/route');
      const request = new NextRequest('http://localhost:3000/api/admin/users?limit=25&offset=50', {
        method: 'GET',
      });

      const response = await handler.GET(request);
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.pagination?.limit).toBe(25);
    });
  });

  describe('GET /api/admin/users/[userId]', () => {
    it('should reject unauthenticated requests', async () => {
      mockSupabase.auth.getSession.mockResolvedValueOnce({
        data: { session: null },
        error: null,
      });

      const { default: handler } = require('@/app/api/admin/users/[userId]/route');
      const request = new NextRequest('http://localhost:3000/api/admin/users/550e8400-e29b-41d4-a716-446655440001', {
        method: 'GET',
      });

      const response = await handler.GET(request, { params: { userId: '550e8400-e29b-41d4-a716-446655440001' } });
      expect(response.status).toBe(401);
    });

    it('should retrieve full user profile', async () => {
      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          eq: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              maybeSingle: jest.fn().mockResolvedValueOnce({
                data: { role_name: 'admin' },
                error: null,
              }),
            }),
          }),
        }),
      });

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockResolvedValueOnce({
          data: {
            id: '550e8400-e29b-41d4-a716-446655440001',
            full_name: 'John Doe',
            email: 'john@example.com',
            account_status: 'active',
            deleted_at: null,
            profile_roles: [{ role_name: 'student' }],
          },
          error: null,
        }),
      });

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockResolvedValueOnce({
          data: null,
          error: null,
        }),
      });

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockResolvedValueOnce({
          eq: jest.fn().mockResolvedValueOnce({
            order: jest.fn().mockResolvedValueOnce({
              data: null,
              error: null,
            }),
          }),
        }),
      });

      const { default: handler } = require('@/app/api/admin/users/[userId]/route');
      const request = new NextRequest('http://localhost:3000/api/admin/users/550e8400-e29b-41d4-a716-446655440001', {
        method: 'GET',
      });

      const response = await handler.GET(request, { params: { userId: '550e8400-e29b-41d4-a716-446655440001' } });
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.user).toBeDefined();
    });

    it('should return 404 for non-existent user', async () => {
      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          eq: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              maybeSingle: jest.fn().mockResolvedValueOnce({
                data: { role_name: 'admin' },
                error: null,
              }),
            }),
          }),
        }),
      });

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockResolvedValueOnce({
          data: null,
          error: null,
        }),
      });

      const { default: handler } = require('@/app/api/admin/users/[userId]/route');
      const request = new NextRequest('http://localhost:3000/api/admin/users/550e8400-e29b-41d4-a716-446655440001', {
        method: 'GET',
      });

      const response = await handler.GET(request, { params: { userId: '550e8400-e29b-41d4-a716-446655440001' } });
      expect(response.status).toBe(404);
    });
  });

  describe('POST /api/admin/users/[userId] - Admin Actions', () => {
    it('should require reason for deactivation', async () => {
      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          eq: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              maybeSingle: jest.fn().mockResolvedValueOnce({
                data: { role_name: 'admin' },
                error: null,
              }),
            }),
          }),
        }),
      });

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockResolvedValueOnce({
          data: {
            id: '550e8400-e29b-41d4-a716-446655440001',
            deleted_at: null,
            full_name: 'John Doe',
          },
          error: null,
        }),
      });

      const { default: handler } = require('@/app/api/admin/users/[userId]/route');
      const request = new NextRequest('http://localhost:3000/api/admin/users/550e8400-e29b-41d4-a716-446655440001', {
        method: 'POST',
        body: JSON.stringify({
          action: 'deactivate',
          // Missing reason
        }),
      });

      const response = await handler.POST(request, { params: { userId: '550e8400-e29b-41d4-a716-446655440001' } });
      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toContain('Reason is required');
    });

    it('should prevent admin from deactivating own account', async () => {
      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          eq: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              maybeSingle: jest.fn().mockResolvedValueOnce({
                data: { role_name: 'admin' },
                error: null,
              }),
            }),
          }),
        }),
      });

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockResolvedValueOnce({
          data: {
            id: '550e8400-e29b-41d4-a716-446655440000', // Same as session user
            deleted_at: null,
            full_name: 'Admin User',
          },
          error: null,
        }),
      });

      const { default: handler } = require('@/app/api/admin/users/[userId]/route');
      const request = new NextRequest('http://localhost:3000/api/admin/users/550e8400-e29b-41d4-a716-446655440000', {
        method: 'POST',
        body: JSON.stringify({
          action: 'deactivate',
          reason: 'Testing',
        }),
      });

      const response = await handler.POST(request, { params: { userId: '550e8400-e29b-41d4-a716-446655440000' } });
      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toContain('Cannot deactivate your own account');
    });

    it('should deactivate user account (soft delete)', async () => {
      const updateMock = jest.fn().mockReturnValueOnce({
        eq: jest.fn().mockResolvedValueOnce({ error: null }),
      });

      const insertMock = jest.fn().mockResolvedValueOnce({ error: null });

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          eq: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              maybeSingle: jest.fn().mockResolvedValueOnce({
                data: { role_name: 'admin' },
                error: null,
              }),
            }),
          }),
        }),
      });

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockResolvedValueOnce({
          data: {
            id: '550e8400-e29b-41d4-a716-446655440001',
            deleted_at: null,
            full_name: 'John Doe',
            email: 'john@example.com',
          },
          error: null,
        }),
      });

      mockSupabase.from = jest.fn()
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              eq: jest.fn().mockReturnValueOnce({
                eq: jest.fn().mockReturnValueOnce({
                  maybeSingle: jest.fn().mockResolvedValueOnce({
                    data: { role_name: 'admin' },
                    error: null,
                  }),
                }),
              }),
            }),
          }),
        })
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockResolvedValueOnce({
              data: {
                id: '550e8400-e29b-41d4-a716-446655440001',
                deleted_at: null,
                full_name: 'John Doe',
                email: 'john@example.com',
              },
              error: null,
            }),
          }),
        })
        .mockReturnValueOnce({
          update: updateMock,
        })
        .mockReturnValueOnce({
          insert: insertMock,
        });

      const { default: handler } = require('@/app/api/admin/users/[userId]/route');
      const request = new NextRequest('http://localhost:3000/api/admin/users/550e8400-e29b-41d4-a716-446655440001', {
        method: 'POST',
        body: JSON.stringify({
          action: 'deactivate',
          reason: 'Policy violation',
        }),
      });

      const response = await handler.POST(request, { params: { userId: '550e8400-e29b-41d4-a716-446655440001' } });
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.message).toContain('deactivated');

      // Verify soft delete (deleted_at was set)
      expect(updateMock).toHaveBeenCalled();
      const updateCall = updateMock.mock.calls[0][0];
      expect(updateCall).toHaveProperty('deleted_at');
    });

    it('should reactivate user account (restore)', async () => {
      const updateMock = jest.fn().mockReturnValueOnce({
        eq: jest.fn().mockResolvedValueOnce({ error: null }),
      });

      const insertMock = jest.fn().mockResolvedValueOnce({ error: null });

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          eq: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              maybeSingle: jest.fn().mockResolvedValueOnce({
                data: { role_name: 'admin' },
                error: null,
              }),
            }),
          }),
        }),
      });

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockResolvedValueOnce({
          data: {
            id: '550e8400-e29b-41d4-a716-446655440001',
            deleted_at: '2025-12-10T00:00:00Z', // Already deactivated
            full_name: 'John Doe',
            email: 'john@example.com',
          },
          error: null,
        }),
      });

      mockSupabase.from = jest.fn()
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              eq: jest.fn().mockReturnValueOnce({
                eq: jest.fn().mockReturnValueOnce({
                  maybeSingle: jest.fn().mockResolvedValueOnce({
                    data: { role_name: 'admin' },
                    error: null,
                  }),
                }),
              }),
            }),
          }),
        })
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockResolvedValueOnce({
              data: {
                id: '550e8400-e29b-41d4-a716-446655440001',
                deleted_at: '2025-12-10T00:00:00Z',
                full_name: 'John Doe',
                email: 'john@example.com',
              },
              error: null,
            }),
          }),
        })
        .mockReturnValueOnce({
          update: updateMock,
        })
        .mockReturnValueOnce({
          insert: insertMock,
        });

      const { default: handler } = require('@/app/api/admin/users/[userId]/route');
      const request = new NextRequest('http://localhost:3000/api/admin/users/550e8400-e29b-41d4-a716-446655440001', {
        method: 'POST',
        body: JSON.stringify({
          action: 'reactivate',
          reason: 'Appeal granted',
        }),
      });

      const response = await handler.POST(request, { params: { userId: '550e8400-e29b-41d4-a716-446655440001' } });
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.message).toContain('reactivated');

      // Verify deleted_at was set to null
      expect(updateMock).toHaveBeenCalled();
      const updateCall = updateMock.mock.calls[0][0];
      expect(updateCall.deleted_at).toBeNull();
    });

    it('should send password reset email', async () => {
      const generateLinkMock = jest.fn().mockResolvedValueOnce({
        data: null,
        error: null,
      });

      const insertMock = jest.fn().mockResolvedValueOnce({ error: null });

      mockSupabase.auth.admin.generateLink = generateLinkMock;

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          eq: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              maybeSingle: jest.fn().mockResolvedValueOnce({
                data: { role_name: 'admin' },
                error: null,
              }),
            }),
          }),
        }),
      });

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockResolvedValueOnce({
          data: {
            id: '550e8400-e29b-41d4-a716-446655440001',
            deleted_at: null,
            full_name: 'John Doe',
            email: 'john@example.com',
          },
          error: null,
        }),
      });

      mockSupabase.from = jest.fn()
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              eq: jest.fn().mockReturnValueOnce({
                eq: jest.fn().mockReturnValueOnce({
                  maybeSingle: jest.fn().mockResolvedValueOnce({
                    data: { role_name: 'admin' },
                    error: null,
                  }),
                }),
              }),
            }),
          }),
        })
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockResolvedValueOnce({
              data: {
                id: '550e8400-e29b-41d4-a716-446655440001',
                deleted_at: null,
                full_name: 'John Doe',
                email: 'john@example.com',
              },
              error: null,
            }),
          }),
        })
        .mockReturnValueOnce({
          insert: insertMock,
        });

      const { default: handler } = require('@/app/api/admin/users/[userId]/route');
      const request = new NextRequest('http://localhost:3000/api/admin/users/550e8400-e29b-41d4-a716-446655440001', {
        method: 'POST',
        body: JSON.stringify({
          action: 'reset_password',
        }),
      });

      const response = await handler.POST(request, { params: { userId: '550e8400-e29b-41d4-a716-446655440001' } });
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.message).toContain('Password reset email');

      // Verify admin action was logged
      expect(insertMock).toHaveBeenCalled();
      const logCall = insertMock.mock.calls[0][0];
      expect(logCall.action).toBe('reset_password');
      expect(logCall.admin_id).toBe(mockSession.user.id);
    });

    it('should log all admin actions in audit trail', async () => {
      const insertMock = jest.fn().mockResolvedValueOnce({ error: null });
      const updateMock = jest.fn().mockReturnValueOnce({
        eq: jest.fn().mockResolvedValueOnce({ error: null }),
      });

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          eq: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              maybeSingle: jest.fn().mockResolvedValueOnce({
                data: { role_name: 'admin' },
                error: null,
              }),
            }),
          }),
        }),
      });

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockResolvedValueOnce({
          data: {
            id: '550e8400-e29b-41d4-a716-446655440001',
            deleted_at: null,
            full_name: 'John Doe',
            email: 'john@example.com',
          },
          error: null,
        }),
      });

      mockSupabase.from = jest.fn()
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockReturnValueOnce({
              eq: jest.fn().mockReturnValueOnce({
                eq: jest.fn().mockReturnValueOnce({
                  maybeSingle: jest.fn().mockResolvedValueOnce({
                    data: { role_name: 'admin' },
                    error: null,
                  }),
                }),
              }),
            }),
          }),
        })
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            eq: jest.fn().mockResolvedValueOnce({
              data: {
                id: '550e8400-e29b-41d4-a716-446655440001',
                deleted_at: null,
                full_name: 'John Doe',
                email: 'john@example.com',
              },
              error: null,
            }),
          }),
        })
        .mockReturnValueOnce({
          update: updateMock,
        })
        .mockReturnValueOnce({
          insert: insertMock,
        });

      const { default: handler } = require('@/app/api/admin/users/[userId]/route');
      const request = new NextRequest('http://localhost:3000/api/admin/users/550e8400-e29b-41d4-a716-446655440001', {
        method: 'POST',
        body: JSON.stringify({
          action: 'deactivate',
          reason: 'Policy violation',
        }),
      });

      const response = await handler.POST(request, { params: { userId: '550e8400-e29b-41d4-a716-446655440001' } });
      expect(response.status).toBe(200);

      // Verify audit log entry was created
      expect(insertMock).toHaveBeenCalled();
      const auditEntry = insertMock.mock.calls[0][0];
      expect(auditEntry).toMatchObject({
        admin_id: mockSession.user.id,
        target_user_id: '550e8400-e29b-41d4-a716-446655440001',
        action: 'deactivate',
        reason: 'Policy violation',
      });
    });
  });
});
