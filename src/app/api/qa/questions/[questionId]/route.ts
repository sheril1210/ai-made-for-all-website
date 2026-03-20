export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * Q&A Question Detail API
 * Story 7.4: Threaded Q&A Discussion View
 */
import { NextRequest, NextResponse } from 'next/server';
import { getQuestionWithReplies, markReplyAsHelpful } from '@/lib/db/qa';
import { createServerClient } from '@/lib/auth/server';
/**
 * GET /api/qa/questions/[questionId]
 * Get question with all replies
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { questionId: string } }
) {
  try {
    const { questionId } = params;
    if (!questionId) {
      return NextResponse.json(
        { error: 'Missing questionId' },
        { status: 400 }
      );
    }
    const result = await getQuestionWithReplies(questionId);
    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: 404 });
    }
    return NextResponse.json(result);
  } catch (error) {
    console.error(`GET /api/qa/questions/[${params.questionId}] error:`, error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
