export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * Q&A Mark Reply as Helpful API
 * Story 7.4: Threaded Q&A Discussion View
 */
import { NextRequest, NextResponse } from 'next/server';
import { markReplyAsHelpful } from '@/lib/db/qa';
import { createServerClient } from '@/lib/auth/server';
/**
 * POST /api/qa/replies/[replyId]/helpful
 * Mark a reply as helpful
 */
export async function POST(
  req: NextRequest,
  { params }: { params: { replyId: string } }
) {
  try {
    // Get authenticated user
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { replyId } = params;
    const body = await req.json();
    const { questionId } = body;
    if (!replyId || !questionId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }
    // Mark as helpful
    const result = await markReplyAsHelpful(replyId, questionId);
    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(`POST /api/qa/replies/[${params.replyId}]/helpful error:`, error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
