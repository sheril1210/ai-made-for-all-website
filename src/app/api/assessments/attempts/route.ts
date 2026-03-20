export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * POST /api/assessments/attempts
 * Story 5.2, 5.3, 5.4: Create new assessment attempt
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
    const { assessmentId } = await request.json()
    if (!assessmentId) {
      return NextResponse.json(
        { error: 'assessmentId is required' },
        { status: 400 }
      )
    }
    // Verify user can access assessment
    const canAccess = await assessmentService.canAccessAssessment(
      user.id,
      assessmentId
    )
    if (!canAccess) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      )
    }
    // Create attempt
    const attempt = await assessmentService.createAttempt(
      user.id,
      assessmentId
    )
    return NextResponse.json(attempt, { status: 201 })
  } catch (error: any) {
    console.error('Attempt creation error:', error)
    if (error.message?.includes('Maximum attempts exceeded')) {
      return NextResponse.json(
        { error: 'Maximum attempts exceeded' },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to create attempt' },
      { status: 500 }
    )
  }
}
/**
 * GET /api/assessments/attempts?attemptId=xxx
 * Get attempt details with answers
 */
export async function GET(request: NextRequest) {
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
    const { searchParams } = new URL(request.url)
    const attemptId = searchParams.get('attemptId')
    if (!attemptId) {
      return NextResponse.json(
        { error: 'attemptId is required' },
        { status: 400 }
      )
    }
    // Get attempt
    const { data: attempt, error: attemptError } = await supabase
      .from('student_assessment_attempts')
      .select('*')
      .eq('id', attemptId)
      .eq('user_id', user.id)
      .single()
    if (attemptError) {
      return NextResponse.json(
        { error: 'Attempt not found' },
        { status: 404 }
      )
    }
    // Get answers
    const answers = await assessmentService.getAttemptAnswers(attemptId)
    return NextResponse.json({
      attempt,
      answers,
    })
  } catch (error) {
    console.error('Attempt fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch attempt' },
      { status: 500 }
    )
  }
}
