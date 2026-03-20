export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * Q&A Votes API
 * POST: Story 7.4 - Upvote question/reply
 */
import { NextRequest, NextResponse } from 'next/server';
import { upvoteContent } from '@/lib/db/qa';
import { createServerClient } from '@/lib/auth/server';
/**
 * POST /api/qa/votes
 * Upvote content (question or reply)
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
    // Parse request
    const body = await req.json();
    const { contentType, contentId } = body;
    if (
      !contentType ||
      !contentId ||
      !['question', 'reply'].includes(contentType)
    ) {
      return NextResponse.json(
        { error: 'Invalid content type or missing contentId' },
        { status: 400 }
      );
    }
    // Upvote
    const result = await upvoteContent(
      user.id,
      contentType as 'question' | 'reply',
      contentId
    );
    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('POST /api/qa/votes error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
