export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * PATCH /api/notifications/[notificationId] - Mark notification as read
 * DELETE /api/notifications/[notificationId] - Soft delete notification
 *
 * @see Story 9.8: Notification System for Activity Alerts
 */
import { createRouteHandlerClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ notificationId: string }> }
) {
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
    const { notificationId } = await params;
    const body = await request.json();
    // Mark as read
    if (body.read === true) {
      // Attempt 1: New Schema (read: boolean)
      const { data: newData, error: newError } = await supabase
        .from('notifications')
        .update({ read: true } as any)
        .eq('id', notificationId)
        .eq('user_id', user.id)
        .select()
        .single();
      if (!newError) {
        return NextResponse.json(newData);
      }
      // Attempt 2: Old Schema (read_at: timestamp)
      const { data: oldData, error: oldError } = await supabase
        .from('notifications')
        .update({ read_at: new Date().toISOString() } as any)
        .eq('id', notificationId)
        .eq('user_id', user.id)
        .select()
        .single();
      if (oldError) {
        console.error('Failed to update notification (both schemas failed):', { newError, oldError });
        return NextResponse.json({ error: 'Failed to update notification' }, { status: 500 });
      }
      return NextResponse.json(oldData);
    }
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  } catch (error) {
    console.error('Notification PATCH route error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ notificationId: string }> }
) {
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
    const { notificationId } = await params;
    // Soft delete notification
    const { data, error } = await supabase
      .from('notifications')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', notificationId)
      .eq('user_id', user.id)
      .select()
      .single();
    if (error) {
      console.error('Failed to delete notification:', error);
      return NextResponse.json({ error: 'Failed to delete notification' }, { status: 500 });
    }
    return NextResponse.json(data);
  } catch (error) {
    console.error('Notification DELETE route error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
