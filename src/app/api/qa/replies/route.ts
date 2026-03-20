export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * Q&A Replies API
 * POST: Story 7.4 - Create reply
 * GET: Included in question detail endpoint
 */
import { NextRequest, NextResponse } from 'next/server';
import { createReply, markReplyAsHelpful } from '@/lib/db/qa';
import { createServerClient } from '@/lib/auth/server';
import { getProfileForSelf } from '@/lib/db/queries';
/**
 * POST /api/qa/replies
 * Create a reply to a question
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
    // Layer 2: API Route Rate Limiting (user-specific)
    const { checkRateLimit, RATE_LIMIT_CONFIGS, rateLimitResponse } = await import('@/lib/rate-limit')
    const limit = await checkRateLimit(user.id, 'qa_reply', RATE_LIMIT_CONFIGS.QA_REPLY)
    if (!limit.success) {
      return rateLimitResponse(limit, 'Too many replies. Please wait before replying again.')
    }
    // Get user profile for age
    const profile = await getProfileForSelf(user.id, supabase);
    if (!profile) {
      return NextResponse.json(
        { error: 'User profile not found' },
        { status: 400 }
      );
    }
    // Parse request
    const body = await req.json();
    const { questionId, body: replyBody } = body;
    if (!questionId || !replyBody) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }
    // Create reply
    const result = await createReply(
      questionId,
      user.id,
      replyBody,
      profile.age || 16
    );
    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json(result.data, { status: 201 });
  } catch (error) {
    console.error('POST /api/qa/replies error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
