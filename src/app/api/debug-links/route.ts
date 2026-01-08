import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient, createAdminClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    try {
        const supabase = createRouteHandlerClient(cookies());
        const adminSupabase = createAdminClient();

        const { data: { session }, error: sessionError } = await supabase.auth.getSession();

        if (sessionError) {
            return NextResponse.json({ error: 'Session error', details: sessionError.message }, { status: 500 });
        }

        if (!session) {
            return NextResponse.json({
                error: 'Not logged in',
                message: 'Please log in to your parent account first, then refresh this page.'
            }, { status: 401 });
        }

        // 1. Check parent role
        const { data: roles } = await supabase
            .from('profile_roles')
            .select('roles(name)')
            .eq('user_id', session.user.id);

        // 2. Get links
        const { data: rawLinks, error: linksError } = await adminSupabase
            .from('parent_child_links')
            .select('*')
            .eq('parent_id', session.user.id);

        const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

        const invitationLinks = (rawLinks || [])
            .filter(l => l.status === 'pending')
            .map(l => ({
                id: l.id,
                child_id: l.child_id,
                invitation_url: `${appUrl}/parent-child-link/accept?linkId=${l.id}`,
                status: l.status
            }));

        return NextResponse.json({
            status: '✅ Debugger Active',
            currentUser: {
                id: session.user.id,
                email: session.user.email,
                roles: roles || []
            },
            summary: {
                totalLinks: rawLinks?.length || 0,
                pendingInvitations: invitationLinks.length
            },
            invitationLinks: invitationLinks.length > 0 ? invitationLinks : 'No pending invitations found. Send a request from the dashboard first!',
            allLinks: rawLinks || [],
            databaseError: linksError?.message || null
        });

    } catch (e: any) {
        return NextResponse.json({
            status: '❌ Debugger Error',
            error: e.message,
            stack: process.env.NODE_ENV === 'development' ? e.stack : undefined
        }, { status: 500 });
    }
}
