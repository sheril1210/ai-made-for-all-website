import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const linkRequestSchema = z.object({
  childEmail: z.string().email(),
  relationship: z.enum(['parent', 'guardian', 'grandparent', 'other']).default('parent'),
});

/**
 * POST /api/parent-child-link/request
 * Story 2.5: Request to link existing child account
 * Sends invitation email to child for acceptance
 */
export async function POST(request: NextRequest) {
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

    // Verify user has parent role
    const { data: parentRole } = await supabase
      .from('profile_roles')
      .select('role_name')
      .eq('user_id', session.user.id)
      .eq('role_name', 'parent')
      .eq('deleted_at', null)
      .maybeSingle();

    if (!parentRole) {
      return NextResponse.json(
        { error: 'Only parent users can link child accounts' },
        { status: 403 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const { childEmail, relationship } = linkRequestSchema.parse(body);

    // Find child user by email
    const { data: childProfile, error: childError } = await supabase
      .from('profiles')
      .select('id, full_name, email')
      .eq('email', childEmail)
      .eq('deleted_at', null)
      .maybeSingle();

    if (childError || !childProfile) {
      return NextResponse.json(
        { error: 'Child account not found with this email' },
        { status: 404 }
      );
    }

    // Verify child has student role
    const { data: studentRole } = await supabase
      .from('profile_roles')
      .select('role_name')
      .eq('user_id', childProfile.id)
      .eq('role_name', 'student')
      .eq('deleted_at', null)
      .maybeSingle();

    if (!studentRole) {
      return NextResponse.json(
        { error: 'The specified account is not a student account' },
        { status: 400 }
      );
    }

    // Check if link already exists
    const { data: existingLink } = await supabase
      .from('parent_child_links')
      .select('id, status')
      .eq('parent_id', session.user.id)
      .eq('child_id', childProfile.id)
      .eq('deleted_at', null)
      .maybeSingle();

    if (existingLink) {
      if (existingLink.status === 'active') {
        return NextResponse.json(
          { error: 'Child account is already linked' },
          { status: 400 }
        );
      } else if (existingLink.status === 'pending') {
        return NextResponse.json(
          { error: 'A link request is already pending for this child' },
          { status: 400 }
        );
      }
    }

    // Create link request with pending status
    const { data: link, error: linkError } = await supabase
      .from('parent_child_links')
      .insert({
        parent_id: session.user.id,
        child_id: childProfile.id,
        relationship: relationship,
        status: 'pending',
      })
      .select()
      .single();

    if (linkError) {
      console.error('Error creating link request:', linkError);
      return NextResponse.json(
        { error: 'Failed to create link request' },
        { status: 500 }
      );
    }

    // TODO: Send invitation email to child
    // Email should include link to accept/reject: /parent-child-link/accept?linkId={link.id}
    console.log('Link request created:', link.id);

    return NextResponse.json({
      success: true,
      message: 'Link request sent successfully',
      linkId: link.id,
      childName: childProfile.full_name,
    });

  } catch (error) {
    console.error('Error in link request:', error);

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
