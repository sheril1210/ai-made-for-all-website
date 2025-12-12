import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const listUsersSchema = z.object({
  role: z.string().optional(),
  status: z.string().optional(),
  search: z.string().optional(),
  limit: z.number().default(50),
  offset: z.number().default(0),
});

/**
 * GET /api/admin/users
 * Story 2.10: List all users with filtering and search
 * Admin-only endpoint
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies });

    // Verify user is authenticated
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Verify user is admin
    const { data: adminRole } = await supabase
      .from('profile_roles')
      .select('role_name')
      .eq('user_id', session.user.id)
      .eq('role_name', 'admin')
      .eq('deleted_at', null)
      .maybeSingle();

    if (!adminRole) {
      return NextResponse.json(
        { error: 'Access denied. Admin role required.' },
        { status: 403 }
      );
    }

    // Parse query parameters
    const searchParams = request.nextUrl.searchParams;
    const role = searchParams.get('role');
    const status = searchParams.get('status');
    const search = searchParams.get('search');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Build query
    let query = supabase
      .from('profiles')
      .select(`
        id,
        full_name,
        email,
        account_status,
        created_at,
        deleted_at,
        profile_roles!inner(
          role_name
        )
      `, { count: 'exact' });

    // Apply filters
    if (role) {
      query = query.eq('profile_roles.role_name', role);
    }

    if (status === 'active') {
      query = query.is('deleted_at', null);
    } else if (status === 'deactivated') {
      query = query.not('deleted_at', 'is', null);
    }

    if (search) {
      query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
    }

    // Apply pagination
    query = query.range(offset, offset + limit - 1);
    query = query.order('created_at', { ascending: false });

    const { data: users, error: queryError, count } = await query;

    if (queryError) {
      console.error('Error fetching users:', queryError);
      return NextResponse.json(
        { error: 'Failed to fetch users' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      users: users || [],
      pagination: {
        total: count || 0,
        limit,
        offset,
        hasMore: offset + limit < (count || 0),
      },
    });

  } catch (error) {
    console.error('Error in user list endpoint:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
