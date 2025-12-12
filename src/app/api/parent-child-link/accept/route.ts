import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const acceptLinkSchema = z.object({
  linkId: z.string().uuid(),
  accept: z.boolean(),
});

/**
 * POST /api/parent-child-link/accept
 * Story 2.5: Child accepts or rejects parent link request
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

    // Parse and validate request body
    const body = await request.json();
    const { linkId, accept } = acceptLinkSchema.parse(body);

    // Get link request
    const { data: link, error: linkError } = await supabase
      .from('parent_child_links')
      .select('id, parent_id, child_id, status, profiles!parent_child_links_parent_id_fkey(full_name)')
      .eq('id', linkId)
      .eq('deleted_at', null)
      .maybeSingle();

    if (linkError || !link) {
      return NextResponse.json(
        { error: 'Link request not found' },
        { status: 404 }
      );
    }

    // Verify the current user is the child
    if (link.child_id !== session.user.id) {
      return NextResponse.json(
        { error: 'You are not authorized to respond to this link request' },
        { status: 403 }
      );
    }

    // Check if already processed
    if (link.status !== 'pending') {
      return NextResponse.json(
        { error: `Link request has already been ${link.status}` },
        { status: 400 }
      );
    }

    // Update link status
    const newStatus = accept ? 'active' : 'rejected';
    const updateData: any = {
      status: newStatus,
    };

    if (accept) {
      updateData.linked_at = new Date().toISOString();
    }

    const { error: updateError } = await supabase
      .from('parent_child_links')
      .update(updateData)
      .eq('id', linkId);

    if (updateError) {
      console.error('Error updating link status:', updateError);
      return NextResponse.json(
        { error: 'Failed to update link status' },
        { status: 500 }
      );
    }

    // TODO: Send notification email to parent
    const parentName = (link.profiles as any)?.full_name || 'Parent';
    console.log(`Link ${accept ? 'accepted' : 'rejected'} for parent: ${parentName}`);

    return NextResponse.json({
      success: true,
      message: accept
        ? 'Link request accepted. Your parent can now view your progress.'
        : 'Link request rejected.',
      status: newStatus,
      parentName,
    });

  } catch (error) {
    console.error('Error processing link acceptance:', error);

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

/**
 * GET /api/parent-child-link/accept?linkId=xxx
 * Story 2.5: Get link request details for child to review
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

    const searchParams = request.nextUrl.searchParams;
    const linkId = searchParams.get('linkId');

    if (!linkId) {
      return NextResponse.json(
        { error: 'Link ID is required' },
        { status: 400 }
      );
    }

    // Get link request with parent details
    const { data: link, error: linkError } = await supabase
      .from('parent_child_links')
      .select(`
        id,
        parent_id,
        child_id,
        relationship,
        status,
        created_at,
        profiles!parent_child_links_parent_id_fkey (
          full_name,
          email
        )
      `)
      .eq('id', linkId)
      .eq('deleted_at', null)
      .maybeSingle();

    if (linkError || !link) {
      return NextResponse.json(
        { error: 'Link request not found' },
        { status: 404 }
      );
    }

    // Verify the current user is the child
    if (link.child_id !== session.user.id) {
      return NextResponse.json(
        { error: 'You are not authorized to view this link request' },
        { status: 403 }
      );
    }

    return NextResponse.json({
      linkId: link.id,
      parentName: (link.profiles as any)?.full_name,
      parentEmail: (link.profiles as any)?.email,
      relationship: link.relationship,
      status: link.status,
      createdAt: link.created_at,
    });

  } catch (error) {
    console.error('Error getting link details:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
