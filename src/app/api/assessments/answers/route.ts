export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * POST /api/assessments/answers
 * Story 5.2, 5.3, 5.4: Save/update answer (auto-save pattern)
 * PUT /api/assessments/answers
 * Story 5.2, 5.3, 5.4: Update answer
 */
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createServerClient } from '@/lib/supabase/server'
import { assessmentService } from '@/lib/services/assessment-service'
export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const supabase = createServerClient(cookieStore)
    // Get current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    const { attemptId, questionId, answerText, answerMetadata, answerFileUrl } =
      await request.json()
    if (!attemptId || !questionId) {
      return NextResponse.json(
        { error: 'attemptId and questionId are required' },
        { status: 400 }
      )
    }
    // Verify user owns this attempt
    const { data: attempt, error: attemptError } = await supabase
      .from('student_assessment_attempts')
      .select('id, status')
      .eq('id', attemptId)
      .eq('user_id', user.id)
      .single()
    if (attemptError || !attempt) {
      return NextResponse.json(
        { error: 'Attempt not found' },
        { status: 404 }
      )
    }
    // Check attempt is still in progress
    if (attempt.status !== 'in_progress') {
      return NextResponse.json(
        { error: 'Assessment has been submitted' },
        { status: 400 }
      )
    }
    // Save answer
    const answer = await assessmentService.saveAnswer(
      attemptId,
      questionId,
      {
        answer_text: answerText,
        answer_metadata: answerMetadata,
        answer_file_url: answerFileUrl,
      }
    )
    return NextResponse.json(answer, { status: 200 })
  } catch (error) {
    console.error('Answer save error:', error)
    return NextResponse.json(
      { error: 'Failed to save answer' },
      { status: 500 }
    )
  }
}
export async function PUT(request: NextRequest) {
  return POST(request)
}
