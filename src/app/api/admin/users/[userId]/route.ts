import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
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

    // Get user profile (including deactivated users)
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select(`
        id,
        full_name,
        email,
        account_status,
        created_at,
        deleted_at,
        profile_roles (
          role_name,
          assigned_at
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

    // Parse and validate action
    const body = await request.json();
    const { action, reason, roleToAdd, roleToRemove } = userActionSchema.parse(body);

    // Verify target user exists
    const { data: targetUser } = await supabase
      .from('profiles')
      .select('id, deleted_at, full_name')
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

    let result = { success: true, message: '' };

    // Handle deactivate action
    if (action === 'deactivate') {
      if (!reason) {
        return NextResponse.json(
          { error: 'Reason is required for account deactivation' },
          { status: 400 }
        );
      }

      // Soft delete: set deleted_at
      const { error: updateError } = await supabase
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

      result.message = 'Account deactivated successfully';
    }

    // Handle reactivate action
    if (action === 'reactivate') {
      if (targetUser.deleted_at === null) {
        return NextResponse.json(
          { error: 'Account is already active' },
          { status: 400 }
        );
      }

      // Restore: set deleted_at to null
      const { error: updateError } = await supabase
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
    if (action === 'reset_password') {
      // Use Supabase Auth API to reset password
      // This would send a password reset email
      const { error: resetError } = await supabase.auth.admin.generateLink({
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
    if (action === 'add_role') {
      if (!roleToAdd) {
        return NextResponse.json(
          { error: 'Role name is required' },
          { status: 400 }
        );
      }

      // Check if role already exists
      const { data: existingRole } = await supabase
        .from('profile_roles')
        .select('role_name')
        .eq('user_id', params.userId)
        .eq('role_name', roleToAdd)
        .eq('deleted_at', null)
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
          role_name: roleToAdd,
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
    if (action === 'remove_role') {
      if (!roleToRemove) {
        return NextResponse.json(
          { error: 'Role name is required' },
          { status: 400 }
        );
      }

      // Soft delete the role (set deleted_at)
      const { error: roleError } = await supabase
        .from('profile_roles')
        .update({ deleted_at: new Date().toISOString() })
        .eq('user_id', params.userId)
        .eq('role_name', roleToRemove);

      if (roleError) {
        console.error('Error removing role:', roleError);
        return NextResponse.json(
          { error: 'Failed to remove role' },
          { status: 500 }
        );
      }

      result.message = `Role '${roleToRemove}' removed successfully`;
    }

    // Log admin action
    const { error: logError } = await supabase
      .from('admin_actions')
      .insert({
        admin_id: session.user.id,
        target_user_id: params.userId,
        action,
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
      success: true,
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
