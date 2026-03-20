export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

import { createRouteHandlerClient } from '@/lib/supabase/server';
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
    const supabase = createRouteHandlerClient(cookies());
    // Verify user is authenticated
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    // Verify user is admin or professional
    const { data: userRoles } = await supabase
      .from('profile_roles')
      .select('roles!inner(name)')
      .eq('user_id', session.user.id)
      .in('roles.name', ['admin', 'professional'])
      .is('deleted_at', null);
    const isAdminOrProfessional = userRoles && userRoles.length > 0;
    if (!isAdminOrProfessional) {
      return NextResponse.json(
        { error: 'Access denied. Admin or Professional role required.' },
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
    // Use admin client for data fetching after verifying requester is admin
    const { createAdminClient } = await import('@/lib/supabase/server');
    const adminClient = createAdminClient();
    // 1. Build and execute query for profiles
    let profilesQuery = adminClient
      .from('profiles')
      .select(`
        id,
        full_name,
        account_status,
        created_at,
        updated_at,
        deleted_at,
        profile_roles (
          roles (
            name
          )
        )
      `, { count: 'exact' });
    // Apply filters
    if (role && role !== 'all') {
      profilesQuery = profilesQuery.filter('profile_roles.roles.name', 'eq', role);
    }
    if (status === 'active') {
      profilesQuery = profilesQuery.is('deleted_at', null);
    } else if (status === 'deactivated') {
      profilesQuery = profilesQuery.not('deleted_at', 'is', null);
    }
    if (search) {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(search);
      if (isUuid) {
        profilesQuery = profilesQuery.eq('id', search);
      } else {
        profilesQuery = profilesQuery.ilike('full_name', `%${search}%`);
      }
    }
    profilesQuery = profilesQuery.order('created_at', { ascending: false });
    profilesQuery = profilesQuery.range(offset, offset + limit - 1);
    const { data: profiles, error: profilesError, count } = await profilesQuery;
    console.log(`[DEBUG] Profiles found for search "${search}":`, profiles?.length || 0);
    if (profilesError) console.error('[DEBUG] Profiles query error:', profilesError);
    if (profilesError) {
      console.error('API Profiles Fetch Error:', profilesError);
      return NextResponse.json(
        { error: `Query failed: ${profilesError.message}` },
        { status: 500 }
      );
    }
    // 2. Fetch basic totals for the header stats
    const { count: absoluteTotal, error: totalError } = await adminClient
      .from('profiles')
      .select('*', { count: 'exact', head: true });
    console.log('[DEBUG] Absolute total profiles count:', absoluteTotal);
    if (totalError) console.error('[DEBUG] Total count error:', totalError);
    // 3. Enrichment: Fetch emails from auth.users (if any profiles found)
    let enrichedUsers = profiles || [];
    if (enrichedUsers.length > 0) {
      try {
        const userIds = enrichedUsers.map(u => u.id);
        const { data: { users: authUsers }, error: authError } = await adminClient.auth.admin.listUsers();
        if (!authError && authUsers) {
          const emailMap = new Map(authUsers.map(u => [u.id, { email: u.email, last_sign_in: u.last_sign_in_at }]));
          enrichedUsers = enrichedUsers.map(user => ({
            ...user,
            email: emailMap.get(user.id)?.email || 'Unknown',
            last_sign_in_at: emailMap.get(user.id)?.last_sign_in || null
          }));
          // Post-fetch filtering if searching by email (since we can't search auth schema easily)
          if (search && !/^[0-9a-f]{8}-/.test(search)) {
            const filteredByEmail = enrichedUsers.filter(u =>
              u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
              (u as any).email?.toLowerCase().includes(search.toLowerCase())
            );
            // If we filtered out items that matched the email, we might have fewer than 'limit'
            // but this is a reasonable compromise for now.
            enrichedUsers = filteredByEmail;
          }
        }
      } catch (e) {
        console.error('Failed to enrich users with auth data:', e);
      }
    }
    return NextResponse.json({
      success: true,
      users: enrichedUsers,
      pagination: {
        total: absoluteTotal || 0,
        filteredCount: count || 0,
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
