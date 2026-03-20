export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { z } from 'zod';
import { createServerClient } from '@supabase/ssr';
function createRouteClient() {
  const cookieStore = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
      },
    }
  );
}
const userActionSchema = z.object({
  action: z.enum(['deactivate', 'reactivate', 'reset_password', 'add_role', 'remove_role']),
  reason: z.string().optional(),
  roleToAdd: z.string().optional(),
  roleToRemove: z.string().optional(),
});
/**
 * GET /api/admin/users/[userId]
 * Story 2.10: Get full user profile (read-only)
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const supabase = createRouteClient();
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
    // Use admin client for detail fetching
    const { createAdminClient } = await import('@/lib/supabase/server');
    const adminClient = createAdminClient();
    // Get user profile (including deactivated users)
    const { data: profile, error: profileError } = await adminClient
      .from('profiles')
      .select(`
        id,
        full_name,
        account_status,
        created_at,
        deleted_at,
        profile_roles (
          assigned_at,
          roles (
            name
          )
        )
      `)
      .eq('id', params.userId)
      .single();
    if (profileError || !profile) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }
    // Enrich with auth data
    let enrichedUser: any = { ...profile };
    try {
      const { data: { user: authUser }, error: authError } = await adminClient.auth.admin.getUserById(params.userId);
      if (!authError && authUser) {
        enrichedUser = {
          ...enrichedUser,
          email: authUser.email,
          last_sign_in_at: authUser.last_sign_in_at
        };
      }
    } catch (e) {
      console.error('Failed to enrich user with auth data:', e);
    }
    // Audit log: View Profile
    await supabase.from('admin_actions').insert({
      admin_id: session.user.id,
      target_user_id: params.userId,
      action: 'view_profile',
      metadata: {
        userName: profile.full_name,
        viewedAt: new Date().toISOString()
      }
    });
    // Get student info if applicable
    const { data: student } = await supabase
      .from('students')
      .select('age_group, date_of_birth')
      .eq('id', params.userId)
      .maybeSingle();
    // Get last login info if available
    const { data: auditLog } = await supabase
      .from('admin_actions')
      .select('performed_at')
      .eq('target_user_id', params.userId)
      .eq('action', 'reset_password')
      .order('performed_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    return NextResponse.json({
      success: true,
      user: {
        ...profile,
        student,
        lastPasswordReset: auditLog?.performed_at,
      },
    });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
/**
 * POST /api/admin/users/[userId]
 * Story 2.10: Perform admin actions on user account
 * Actions: deactivate, reactivate, reset_password, add_role, remove_role
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const supabase = createRouteClient();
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
    // Parse and validate action
    const body = await request.json();
    const { action, reason, roleToAdd, roleToRemove } = userActionSchema.parse(body);
    // Use admin client for operations to bypass RLS (needed for soft-deleted users)
    const adminClient = createAdminClient();
    // Verify target user exists
    const { data: targetUser } = await adminClient
      .from('profiles')
      .select('id, deleted_at, full_name, email')
      .eq('id', params.userId)
      .single();
    if (!targetUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }
    // Prevent self-deactivation
    if (action === 'deactivate' && session.user.id === params.userId) {
      return NextResponse.json(
        { error: 'Cannot deactivate your own account' },
        { status: 400 }
      );
    }
    const result = { success: true, message: '' };
    // Handle deactivate action
    if (action === 'deactivate') {
      if (!reason) {
        return NextResponse.json(
          { error: 'Reason is required for account deactivation' },
          { status: 400 }
        );
      }
      // Soft delete: set deleted_at
      const { error: updateError } = await adminClient
        .from('profiles')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', params.userId);
      if (updateError) {
        console.error('Error deactivating user:', updateError);
        return NextResponse.json(
          { error: 'Failed to deactivate account' },
          { status: 500 }
        );
      }
      // Invalidate all user sessions (Story 2.10 requirement)
      const { error: signOutError } = await adminClient.auth.admin.signOut(params.userId);
      if (signOutError) {
        console.error('Error invalidating sessions:', signOutError);
      }
      result.message = 'Account deactivated successfully and sessions invalidated';
    }
    // Handle reactivate action
    else if (action === 'reactivate') {
      if (targetUser.deleted_at === null) {
        return NextResponse.json(
          { error: 'Account is already active' },
          { status: 400 }
        );
      }
      // Restore: set deleted_at to null
      const { error: updateError } = await adminClient
        .from('profiles')
        .update({ deleted_at: null })
        .eq('id', params.userId);
      if (updateError) {
        console.error('Error reactivating user:', updateError);
        return NextResponse.json(
          { error: 'Failed to reactivate account' },
          { status: 500 }
        );
      }
      result.message = 'Account reactivated successfully';
    }
    // Handle reset password action
    else if (action === 'reset_password') {
      // Use Supabase Auth API to reset password
      const adminClient = createAdminClient();
      const { error: resetError } = await adminClient.auth.admin.generateLink({
        type: 'recovery',
        email: targetUser.email || '',
      });
      if (resetError) {
        console.error('Error sending password reset:', resetError);
        return NextResponse.json(
          { error: 'Failed to send password reset email' },
          { status: 500 }
        );
      }
      result.message = 'Password reset email sent to user';
    }
    // Handle add role action
    else if (action === 'add_role') {
      if (!roleToAdd) {
        return NextResponse.json(
          { error: 'Role name is required' },
          { status: 400 }
        );
      }
      // Get role ID
      const { data: roleRecord } = await supabase
        .from('roles')
        .select('id')
        .eq('name', roleToAdd)
        .single();
      if (!roleRecord) {
        return NextResponse.json({ error: `Role ${roleToAdd} not found` }, { status: 400 });
      }
      // Check if role already exists
      const { data: existingRole } = await supabase
        .from('profile_roles')
        .select('id')
        .eq('user_id', params.userId)
        .eq('role_id', roleRecord.id)
        .is('deleted_at', null)
        .maybeSingle();
      if (existingRole) {
        return NextResponse.json(
          { error: `User already has ${roleToAdd} role` },
          { status: 400 }
        );
      }
      // Add new role
      const { error: roleError } = await supabase
        .from('profile_roles')
        .insert({
          user_id: params.userId,
          role_id: roleRecord.id,
        });
      if (roleError) {
        console.error('Error adding role:', roleError);
        return NextResponse.json(
          { error: 'Failed to add role' },
          { status: 500 }
        );
      }
      result.message = `Role '${roleToAdd}' added successfully`;
    }
    // Handle remove role action
    else if (action === 'remove_role') {
      if (!roleToRemove) {
        return NextResponse.json(
          { error: 'Role name is required' },
          { status: 400 }
        );
      }
      // Get role ID
      const { data: roleRecord } = await supabase
        .from('roles')
        .select('id')
        .eq('name', roleToRemove)
        .single();
      if (!roleRecord) {
        return NextResponse.json({ error: `Role ${roleToRemove} not found` }, { status: 400 });
      }
      // Soft delete the role (set deleted_at)
      const { error: roleError } = await supabase
        .from('profile_roles')
        .update({ deleted_at: new Date().toISOString() })
        .eq('user_id', params.userId)
        .eq('role_id', roleRecord.id);
      if (roleError) {
        console.error('Error removing role:', roleError);
        return NextResponse.json(
          { error: 'Failed to remove role' },
          { status: 500 }
        );
      }
      result.message = `Role '${roleToRemove}' removed successfully`;
    }
    // Map API action to DB action
    const dbActionMap: Record<string, string> = {
      'deactivate': 'deactivate_account',
      'reactivate': 'reactivate_account',
      'reset_password': 'reset_password',
      'add_role': 'add_role',
      'remove_role': 'remove_role'
    };
    // Log admin action
    const { error: logError } = await supabase
      .from('admin_actions')
      .insert({
        admin_id: session.user.id,
        target_user_id: params.userId,
        action: dbActionMap[action] || action,
        reason: reason || null,
        metadata: {
          roleToAdd,
          roleToRemove,
          userName: targetUser.full_name,
        },
      });
    if (logError) {
      console.error('Error logging admin action:', logError);
    }
    return NextResponse.json({
      ...result,
    });
  } catch (error) {
    console.error('Error in admin action:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
