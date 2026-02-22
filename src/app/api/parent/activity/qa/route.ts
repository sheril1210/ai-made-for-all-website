/**
 * Parent Q&A Activity API
 * Story 7.7: Parent Q&A Activity Summary
 */

import { NextRequest, NextResponse } from 'next/server';

// Prevent static analysis during build to avoid CSS file access issues
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

import { getChildQAActivity } from '@/lib/db/qa';
import { createServerClient } from '@/lib/auth/server';
import { getProfileForSelf } from '@/lib/db/queries';

/**
 * GET /api/parent/activity/qa?childId={childId}
 * Get child's Q&A activity summary for parents
 */
export async function GET(req: NextRequest) {
  try {
    // Get authenticated parent
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify user is a parent
    const profile = await getProfileForSelf(user.id, supabase);
    if (!profile || profile.role !== 'parent') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const childId = searchParams.get('childId');
    const page = parseInt(searchParams.get('page') || '1');

    if (!childId) {
      return NextResponse.json(
        { error: 'Missing childId parameter' },
        { status: 400 }
      );
    }

    // Verify parent has access to this child
    const { data: linkData } = await supabase
      .from('parent_child_links')
      .select('id')
      .eq('parent_id', user.id)
      .eq('child_id', childId)
      .is('deleted_at', null)
      .single();

    if (!linkData) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Get child's activity
    const result = await getChildQAActivity(childId, { page });

    return NextResponse.json(result);
  } catch (error) {
    console.error('GET /api/parent/activity/qa error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
