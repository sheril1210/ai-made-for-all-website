export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * Q&A Questions API
 * POST: Story 7.2 - Create question
 * GET: Story 7.3 - Get questions with search/browse
 */
import { NextRequest, NextResponse } from 'next/server';
import { createQuestion, getQuestionsForCourse } from '@/lib/db/qa';
import { createServerClient } from '@/lib/auth/server';
import { getProfileForSelf } from '@/lib/db/queries';
import { triggerQuestionNotifications } from '@/lib/services/qaNotificationService';
/**
 * POST /api/qa/questions
 * Create a new question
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
    const limit = await checkRateLimit(user.id, 'qa_question', RATE_LIMIT_CONFIGS.QA_QUESTION)
    if (!limit.success) {
      return rateLimitResponse(limit, 'Too many questions. Please wait before asking another.')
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
    const { courseId, title, body: questionBody, moduleId } = body;
    if (!courseId || !title || !questionBody) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }
    // Create question
    const result = await createQuestion(
      courseId,
      user.id,
      title,
      questionBody,
      moduleId,
      profile.age || 16
    );
    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    // Trigger Notifications
    await triggerQuestionNotifications(courseId);
    return NextResponse.json(result.data, { status: 201 });
  } catch (error) {
    console.error('POST /api/qa/questions error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
/**
 * GET /api/qa/questions
 * Get questions for a course
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get('courseId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const filter = (searchParams.get('filter') || 'all') as
      | 'all'
      | 'answered'
      | 'unanswered';
    const sort = (searchParams.get('sort') || 'recent') as
      | 'recent'
      | 'upvotes'
      | 'replies';
    const search = searchParams.get('search') || '';
    if (!courseId) {
      return NextResponse.json(
        { error: 'Missing courseId parameter' },
        { status: 400 }
      );
    }
    const result = await getQuestionsForCourse(courseId, {
      page,
      limit,
      filter,
      sort,
      search,
      includeUnapproved: false,
    });
    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json(result);
  } catch (error) {
    console.error('GET /api/qa/questions error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
