export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * API: Create New Assessment Attempt (Retry)
 * Story 5.8: Assessment Retry with Hints
 */
import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
)
export async function POST(request: NextRequest) {
  try {
    const { assessmentId, previousAttemptId } = await request.json()
    if (!assessmentId || !previousAttemptId) {
      return NextResponse.json(
        { error: 'assessmentId and previousAttemptId required' },
        { status: 400 },
      )
    }
    // Get the authenticated user
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    // Fetch previous attempt to get user_id and current attempt_number
    const { data: previousAttempt, error: prevError } = await supabase
      .from('student_assessment_attempts')
      .select('*')
      .eq('id', previousAttemptId)
      .single()
    if (prevError || !previousAttempt) {
      return NextResponse.json(
        { error: 'Previous attempt not found' },
        { status: 404 },
      )
    }
    // Fetch assessment to check max attempts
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
    // Check max attempts limit
    if (assessment.max_attempts && previousAttempt.attempt_number >= assessment.max_attempts) {
      return NextResponse.json(
        { error: 'Maximum attempts reached' },
        { status: 400 },
      )
    }
    // Create new attempt
    const { data: newAttempt, error: createError } = await supabase
      .from('student_assessment_attempts')
      .insert({
        user_id: previousAttempt.user_id,
        assessment_id: assessmentId,
        attempt_number: previousAttempt.attempt_number + 1,
        status: 'in_progress',
        started_at: new Date().toISOString(),
      })
      .select()
      .single()
    if (createError || !newAttempt) {
      return NextResponse.json(
        { error: 'Failed to create new attempt' },
        { status: 500 },
      )
    }
    // Fetch previous answers to identify wrong questions for hints
    const { data: previousAnswers, error: answersError } = await supabase
      .from('student_answers')
      .select('*')
      .eq('attempt_id', previousAttemptId)
    if (answersError) {
      return NextResponse.json(
        { error: 'Error fetching previous answers' },
        { status: 500 },
      )
    }
    // Get questions with hints for wrong answers
    const wrongQuestionIds = previousAnswers
      ?.filter(a => a.is_correct === false)
      .map(a => a.question_id) || []
    const hints: Record<string, { hint: string; wrongOptions?: string[] }> = {}
    if (wrongQuestionIds.length > 0) {
      const { data: questionsWithHints, error: hintsError } = await supabase
        .from('questions')
        .select('id, question_metadata')
        .in('id', wrongQuestionIds)
      if (!hintsError && questionsWithHints) {
        questionsWithHints.forEach(q => {
          const metadata = q.question_metadata
          hints[q.id] = {
            hint: metadata?.hint || 'Review this question carefully',
            wrongOptions: previousAnswers
              ?.find(a => a.question_id === q.id)
              ?.answer_metadata?.selectedOption ? [previousAnswers.find(a => a.question_id === q.id)?.answer_metadata?.selectedOption] : [],
          }
        })
      }
    }
    return NextResponse.json({
      newAttempt,
      hints,
      attemptsRemaining: assessment.max_attempts
        ? assessment.max_attempts - (previousAttempt.attempt_number + 1)
        : null,
    })
  } catch (error) {
    console.error('Retry attempt error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}
