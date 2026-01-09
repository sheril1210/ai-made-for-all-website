export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient, createAdminClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';

/**
 * GET /api/parent-child-link/list
 * Story 2.5: Get all linked children for the authenticated parent
 */
export async function GET(request: NextRequest) {
    try {
        const supabase = createRouteHandlerClient(cookies());
        const adminSupabase = createAdminClient();

        // 1) Verify user is authenticated
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        if (sessionError || !session) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        // 2) Verify user has parent role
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
                { error: 'Only parent users can view linked children' },
                { status: 403 }
            );
        }

        // 3) Get all linked children - SIMPLE FETCH FIRST
        // Using adminSupabase to bypass any RLS that might be hiding pending links
        const { data: links, error: linksError } = await adminSupabase
            .from('parent_child_links')
            .select(`
                id,
                child_id,
                relationship,
                status,
                linked_at,
                created_at
            `)
            .eq('parent_id', session.user.id)
            .is('deleted_at', null)
            .order('created_at', { ascending: false });

        if (linksError) {
            console.error('Error fetching links:', linksError);
            return NextResponse.json({ error: linksError.message }, { status: 500 });
        }

        if (!links || links.length === 0) {
            return NextResponse.json({ success: true, linkedChildren: [] });
        }

        // 4) Fetch profiles and students for these children
        const childIds = links.map(l => l.child_id);

        // Fetch profiles (be careful with email column)
        const { data: profiles } = await adminSupabase
            .from('profiles')
            .select('id, full_name') // REMOVED EMAIL TO BE SAFE
            .in('id', childIds);

        // Fetch students
        const { data: students } = await adminSupabase
            .from('students')
            .select('id, date_of_birth, age_group')
            .in('id', childIds);

        // 5) Combine data
        const linkedChildren = links.map(link => {
            const profile = profiles?.find(p => p.id === link.child_id);
            const student = students?.find(s => s.id === link.child_id);

            let age = 0;
            if (student?.date_of_birth) {
                const dob = new Date(student.date_of_birth);
                const today = new Date();
                let yearDiff = today.getFullYear() - dob.getFullYear();
                let monthDiff = today.getMonth() - dob.getMonth();
                if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
                    yearDiff--;
                }
                age = yearDiff;
            }

            return {
                linkId: link.id,
                childId: link.child_id,
                childName: profile?.full_name || 'Unknown Student',
                childEmail: 'Email hidden for security', // Placeholder since we removed it from profile query
                age,
                ageGroup: student?.age_group || 'N/A',
                relationship: link.relationship,
                status: link.status,
                linkedAt: link.linked_at,
                createdAt: link.created_at,
            };
        });

        return NextResponse.json({
            success: true,
            linkedChildren,
        });

    } catch (error: any) {
        console.error('Error in list linked children:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: 500 }
        );
    }
}
