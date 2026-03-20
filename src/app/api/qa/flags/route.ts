export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * Q&A Flags API
 * POST: Story 7.6 - Flag content for moderation
 */
import { NextRequest, NextResponse } from 'next/server';
import { flagContent } from '@/lib/db/qa';
import { createServerClient } from '@/lib/auth/server';
/**
 * POST /api/qa/flags
 * Flag content as inappropriate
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
    const { contentType, contentId, reason, details } = body;
    if (
      !contentType ||
      !contentId ||
      !reason ||
      !['question', 'reply'].includes(contentType)
    ) {
      return NextResponse.json(
        { error: 'Invalid request parameters' },
        { status: 400 }
      );
    }
    // Flag content
    const result = await flagContent(
      user.id,
      contentType as 'question' | 'reply',
      contentId,
      reason as 'spam' | 'inappropriate' | 'offensive' | 'other',
      details
    );
    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json(result.data, { status: 201 });
  } catch (error) {
    console.error('POST /api/qa/flags error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
