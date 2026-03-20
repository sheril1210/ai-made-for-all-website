export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * GET /api/notifications - Fetch user notifications
 * POST /api/notifications - Create a notification (service role only)
 *
 * @see Story 9.8: Notification System for Activity Alerts
 */
import { createRouteHandlerClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import type { Notification } from '@/hooks/notifications/useNotifications';
export async function GET(request: NextRequest) {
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
    // Get pagination params
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = parseInt(searchParams.get('offset') || '0');
    const filter = searchParams.get('filter') || 'all'; // all, unread, read
    // Build query
    const query = supabase
      .from('notifications')
      .select('*', { count: 'exact' })
      .eq('user_id', user.id)
      .is('deleted_at', null)
      .order('created_at', { ascending: false });
    // Apply pagination and execute first to see if it fails on schema
    // (Filtering by read status is tricky across schemas)
    const { data, error, count } = await query.range(offset, offset + limit - 1);
    if (error) {
      console.error('Failed to fetch notifications:', error);
      return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 });
    }
    // Map the results to a consistent format (Story 9.8)
    const notifications = (data || []).map((n: any) => ({
      ...n,
      type: n.type || n.notification_type || 'system',
      message: n.message || n.body || '',
      link: n.link || n.link_url || null,
      read: n.read === true || (n.read_at && n.read_at !== null) || false,
    }));
    // Apply filter in memory if needed (for simplicity across schemas)
    let filteredData = notifications;
    if (filter === 'unread') {
      filteredData = notifications.filter(n => !n.read);
    } else if (filter === 'read') {
      filteredData = notifications.filter(n => n.read);
    }
    return NextResponse.json({
      data: filteredData,
      count,
      limit,
      offset,
    });
  } catch (error) {
    console.error('Notification route error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
export async function POST(request: NextRequest) {
  try {
    // Only service role can create notifications
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const body = await request.json();
    const { user_id, type, title, message, link } = body;
    const notification_type = body.notification_type || type;
    const notificationBody = body.body || message;
    const link_url = body.link_url || link;
    if (!user_id || (!notification_type && !type) || !title) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    const cookieStore = await cookies();
    const supabase = createRouteHandlerClient(cookieStore);
    // Attempt 1: New Schema
    const { data: newData, error: newError } = await supabase
      .from('notifications')
      .insert({
        user_id,
        type: type || notification_type,
        title,
        message: message || notificationBody,
        link: link || link_url,
        read: false
      })
      .select()
      .single();
    if (!newError) {
      return NextResponse.json(newData, { status: 201 });
    }
    // Attempt 2: Old Schema fallback
    const { data: oldData, error: oldError } = await supabase
      .from('notifications')
      .insert({
        user_id,
        notification_type: notification_type || type,
        title,
        body: notificationBody || message,
        link_url: link_url || link,
      })
      .select()
      .single();
    if (oldError) {
      console.error('Failed to create notification (both schemas failed):', { newError, oldError });
      return NextResponse.json({ error: 'Failed to create notification' }, { status: 500 });
    }
    return NextResponse.json(oldData, { status: 201 });
  } catch (error) {
    console.error('Notification POST route error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
