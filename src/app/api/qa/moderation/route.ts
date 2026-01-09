/**
 * Q&A Moderation API
 * Story 7.5 - Teacher moderation
 * Story 7.8 - Admin analytics
 */

import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
import {
  getPendingModerationQueue,
  getFlaggedContentQueue,
  updateQuestionStatus,
  updateReplyStatus,
  getModerationAnalytics,
  getModerationLog,
  getModeratorStats,
} from '@/lib/db/qa';
import { createServerClient } from '@/lib/auth/server';
import { getUserRole } from '@/lib/db/queries';

/**
 * GET /api/qa/moderation
 * Get moderation queue or analytics
 */
export async function GET(req: NextRequest) {
  try {
    // Get authenticated user
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is teacher/admin
    const role = await getUserRole(user.id);
    if (!role || !['teacher', 'admin'].includes(role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') || 'pending';
    const page = parseInt(searchParams.get('page') || '1');
    const courseId = searchParams.get('courseId');

    if (type === 'pending') {
      const result = await getPendingModerationQueue({
        page,
        courseId: courseId || undefined,
      });

      if ('error' in result) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }

      return NextResponse.json(result);
    } else if (type === 'flagged') {
      const result = await getFlaggedContentQueue({ page });

      if ('error' in result) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }

      return NextResponse.json(result);
    } else if (type === 'analytics' && role === 'admin') {
      // Admin only - get analytics
      const analytics = await getModerationAnalytics();
      return NextResponse.json(analytics);
    } else if (type === 'log' && role === 'admin') {
      // Admin only - get moderation log
      const moderatorId = searchParams.get('moderatorId');
      const contentType = searchParams.get('contentType') as
        | 'question'
        | 'reply'
        | undefined;
      const action = searchParams.get('action');

      const result = await getModerationLog({
        page,
        moderatorId: moderatorId || undefined,
        contentType,
        action: action || undefined,
      });

      if ('error' in result) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }

      return NextResponse.json(result);
    } else if (type === 'stats' && role === 'admin') {
      // Admin only - get moderator stats
      const result = await getModeratorStats();

      if ('error' in result) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }

      return NextResponse.json(result);
    }

    return NextResponse.json(
      { error: 'Invalid request type' },
      { status: 400 }
    );
  } catch (error) {
    console.error('GET /api/qa/moderation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/qa/moderation
 * Update moderation status
 */
export async function POST(req: NextRequest) {
  try {
    // Get authenticated user
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is teacher/admin
    const role = await getUserRole(user.id);
    if (!role || !['teacher', 'admin'].includes(role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Parse request
    const body = await req.json();
    const { contentType, contentId, status, reason } = body;

    if (!contentType || !contentId || !status) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Update status
    let result;
    if (contentType === 'question') {
      result = await updateQuestionStatus(
        contentId,
        status,
        reason,
        user.id
      );
    } else if (contentType === 'reply') {
      result = await updateReplyStatus(
        contentId,
        status,
        reason,
        user.id
      );
    } else {
      return NextResponse.json(
        { error: 'Invalid content type' },
        { status: 400 }
      );
    }

    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('POST /api/qa/moderation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
