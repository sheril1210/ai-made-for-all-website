export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * POST /api/assessments/submit
 * Story 5.2, 5.3, 5.4: Submit assessment (triggers auto-grading for MCQ)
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
    // Layer 2: API Route Rate Limiting (user-specific)
    const { checkRateLimit, RATE_LIMIT_CONFIGS, rateLimitResponse } = await import('@/lib/rate-limit')
    const limit = await checkRateLimit(user.id, 'assessment_submit', RATE_LIMIT_CONFIGS.ASSESSMENT_SUBMIT)
    if (!limit.success) {
      return rateLimitResponse(limit, 'Too many assessment submissions. Please wait.')
    }
    const { attemptId } = await request.json()
    if (!attemptId) {
      return NextResponse.json(
        { error: 'attemptId is required' },
        { status: 400 }
      )
    }
    // Verify user owns this attempt
    const { data: attempt, error: attemptError } = await supabase
      .from('student_assessment_attempts')
      .select('id, status, user_id')
      .eq('id', attemptId)
      .single()
    if (attemptError || !attempt) {
      return NextResponse.json(
        { error: 'Attempt not found' },
        { status: 404 }
      )
    }
    if (attempt.user_id !== user.id) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      )
    }
    if (attempt.status !== 'in_progress') {
      return NextResponse.json(
        { error: 'Assessment already submitted' },
        { status: 400 }
      )
    }
    // Submit assessment (triggers auto-grading for MCQ)
    const submittedAttempt = await assessmentService.submitAssessment(attemptId)
    return NextResponse.json(submittedAttempt, { status: 200 })
  } catch (error) {
    console.error('Assessment submission error:', error)
    return NextResponse.json(
      { error: 'Failed to submit assessment' },
      { status: 500 }
    )
  }
}
