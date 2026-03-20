export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * POST /api/notifications/mark-all-read - Mark all user notifications as read
 *
 * @see Story 9.8: Notification System for Activity Alerts
 */
import { createRouteHandlerClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const supabase = createRouteHandlerClient(cookieStore);
    // Get authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    // Call RPC function to mark all as read
    const { error } = await supabase.rpc('mark_all_notifications_read', {
      p_user_id: user.id,
    });
    if (error) {
      console.error('Failed to mark all notifications as read:', error);
      return NextResponse.json(
        { error: 'Failed to mark all notifications as read' },
        { status: 500 }
      );
    }
    return NextResponse.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all read route error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
