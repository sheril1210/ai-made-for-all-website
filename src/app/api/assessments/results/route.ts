export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * API: Get Assessment Results for Student
 * Story 5.7: Assessment Results Page for Students
 */
import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const assessmentId = searchParams.get('assessmentId')
    const attemptId = searchParams.get('attemptId')
    if (!assessmentId || !attemptId) {
      return NextResponse.json(
        { error: 'assessmentId and attemptId required' },
        { status: 400 },
      )
    }
    // Get the authenticated user
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    // Fetch assessment attempt with all related data
    const { data: attempt, error: attemptError } = await supabase
      .from('student_assessment_attempts')
      .select('*')
      .eq('id', attemptId)
      .single()
    if (attemptError || !attempt) {
      return NextResponse.json(
        { error: 'Attempt not found' },
        { status: 404 },
      )
    }
    // Fetch assessment details
    const { data: assessment, error: assessmentError } = await supabase
      .from('assessments')
      .select('*')
      .eq('id', assessmentId)
      .single()
    if (assessmentError || !assessment) {
      return NextResponse.json(
        { error: 'Assessment not found' },
        { status: 404 },
      )
    }
    // Fetch all questions for the assessment
    const { data: questions, error: questionsError } = await supabase
      .from('questions')
      .select('*')
      .eq('assessment_id', assessmentId)
      .order('sequence')
    if (questionsError) {
      return NextResponse.json(
        { error: 'Error fetching questions' },
        { status: 500 },
      )
    }
    // Fetch student answers for this attempt
    const { data: answers, error: answersError } = await supabase
      .from('student_answers')
      .select('*')
      .eq('attempt_id', attemptId)
    if (answersError) {
      return NextResponse.json(
        { error: 'Error fetching answers' },
        { status: 500 },
      )
    }
    // Fetch user max attempts
    const { data: allAttempts, error: attemptsError } = await supabase
      .from('student_assessment_attempts')
      .select('attempt_number')
      .eq('user_id', attempt.user_id)
      .eq('assessment_id', assessmentId)
    if (attemptsError) {
      return NextResponse.json(
        { error: 'Error fetching attempt history' },
        { status: 500 },
      )
    }
    // Calculate attempts remaining
    let attemptsRemaining = null
    if (assessment.max_attempts) {
      const maxAttempts = Math.max(...(allAttempts?.map(a => a.attempt_number) || [0]))
      attemptsRemaining = assessment.max_attempts - maxAttempts
    }
    // Check if partially graded
    const isPartiallyGraded = answers?.some(a => a.graded_at === null && a.is_correct === null)
    // Build comprehensive result
    const result = {
      attempt,
      assessment,
      questions: questions?.map(q => {
        const answer = answers?.find(a => a.question_id === q.id)
        let correctnessIndicator = 'partial'
        if (answer?.is_correct === true) {
          correctnessIndicator = 'correct'
        } else if (answer?.is_correct === false) {
          correctnessIndicator = 'incorrect'
        } else if (answer?.points_awarded === q.points) {
          correctnessIndicator = 'correct'
        } else if (answer?.points_awarded && answer.points_awarded > 0) {
          correctnessIndicator = 'partial'
        } else {
          correctnessIndicator = 'incorrect'
        }
        return {
          question: q,
          answer,
          correctnessIndicator,
          correctAnswer: q.question_metadata?.correctAnswer || null,
        }
      }),
      totalPoints: questions?.reduce((sum, q) => sum + q.points, 0) || 0,
      isPartiallyGraded,
      attemptsRemaining,
    }
    return NextResponse.json(result)
  } catch (error) {
    console.error('Assessment results error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}
