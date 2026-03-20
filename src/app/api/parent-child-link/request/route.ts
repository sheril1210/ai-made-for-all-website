export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

import { createRouteHandlerClient, createAdminClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getDeploymentUrl } from '@/lib/env';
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
    const supabase = createRouteHandlerClient(cookies());
    const adminSupabase = createAdminClient();
    // Verify user is authenticated
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    // Verify user has parent role - correctly join with roles table
    const { data: parentRole } = await supabase
      .from('profile_roles')
      .select(`
        roles!inner (
          name
        )
      `)
      .eq('user_id', session.user.id)
      .eq('roles.name', 'parent')
      .is('deleted_at', null)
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
    // Find child user by email - Use adminSupabase to bypass RLS
    const { data: childProfile, error: childError } = await adminSupabase
      .from('profiles')
      .select('id, full_name, email')
      .eq('email', childEmail)
      .is('deleted_at', null)
      .maybeSingle();
    if (childError || !childProfile) {
      return NextResponse.json(
        { error: 'Child account not found with this email' },
        { status: 404 }
      );
    }
    // Verify child has student role - Use adminSupabase
    const { data: studentRole } = await adminSupabase
      .from('profile_roles')
      .select(`
        roles!inner (
          name
        )
      `)
      .eq('user_id', childProfile.id)
      .eq('roles.name', 'student')
      .is('deleted_at', null)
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
      .is('deleted_at', null)
      .maybeSingle();
    if (existingLink) {
      if (existingLink.status === 'active') {
        return NextResponse.json(
          { error: 'Child account is already linked' },
          { status: 400 }
        );
      }
      // If pending, we allow it to proceed to resend the email
      console.log('Pending link exists, will resend invitation email');
    }
    // Create or get link record
    let linkId = existingLink?.id;
    if (!existingLink) {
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
      linkId = link.id;
    }
    // Get parent name for the email
    const { data: parentProfile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', session.user.id)
      .single();
    const parentName = parentProfile?.full_name || 'A parent';
    // Send invitation email to child
    // Email should include link to accept/reject: /parent-child-link/accept?linkId={link.id}
    let appUrl = getDeploymentUrl();
    if (!process.env.NEXT_PUBLIC_SITE_URL || (process.env.NEXT_PUBLIC_SITE_URL.includes('localhost') || process.env.NEXT_PUBLIC_SITE_URL.includes('127.0.0.1'))) {
      const host = request.headers.get('host');
      const protocol = host?.includes('localhost') || host?.includes('127.0.0.1') ? 'http' : 'https';
      appUrl = host ? `${protocol}://${host}` : appUrl;
    }
    const inviteUrl = `${appUrl}/parent-child-link/accept?linkId=${linkId}`;
    try {
      const { emailService } = await import('@/lib/email-service');
      await emailService.sendChildLinkInvitationEmail(childEmail, parentName, inviteUrl);
    } catch (emailErr) {
      console.error('Failed to send link invitation email:', emailErr);
    }
    console.log('Link request processed and email sent:', linkId);
    return NextResponse.json({
      success: true,
      message: 'Link request sent successfully',
      linkId: linkId,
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
