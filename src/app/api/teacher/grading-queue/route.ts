export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * API: Get Grading Queue for Assessment
 * Story 5.9: Teacher Bulk Feedback & Grading Efficiency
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
    if (!assessmentId) {
      return NextResponse.json(
        { error: 'assessmentId required' },
        { status: 400 },
      )
    }
    // Get all ungraded attempts for this assessment
    const { data: ungradedAttempts, error: attemptsError } = await supabase
      .from('student_assessment_attempts')
      .select('*')
      .eq('assessment_id', assessmentId)
      .eq('status', 'submitted')
      .is('deleted_at', null)
      .order('submitted_at', { ascending: true })
    if (attemptsError) {
      return NextResponse.json(
        { error: 'Failed to fetch grading queue' },
        { status: 500 },
      )
    }
    // Get all attempts (for counts)
    const { data: allAttempts } = await supabase
      .from('student_assessment_attempts')
      .select('*')
      .eq('assessment_id', assessmentId)
    // Get assessment details
    const { data: assessment } = await supabase
      .from('assessments')
      .select('*')
      .eq('id', assessmentId)
      .single()
    // Enrich attempts with student info
    const enrichedAttempts = await Promise.all(
      ungradedAttempts?.map(async attempt => {
        // Get student profile for age and Dreyfus stage
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', attempt.user_id)
          .single()
        // Get student answers to calculate progress
        const { data: answers } = await supabase
          .from('student_answers')
          .select('id, graded_at')
          .eq('attempt_id', attempt.id)
        const gradedAnswers = answers?.filter(a => a.graded_at !== null) || []
        return {
          attempt_id: attempt.id,
          student_name: profile?.display_name || 'Unknown Student',
          student_age_group: profile?.age_group || 'Unknown',
          student_dreyfus_stage: profile?.dreyfus_stage || 'beginner',
          submitted_at: attempt.submitted_at,
          total_questions: answers?.length || 0,
          graded_count: gradedAnswers.length,
        }
      }) || []
    )
    const gradedCount = allAttempts?.filter(a => a.status === 'graded').length || 0
    const pendingCount = ungradedAttempts?.length || 0
    return NextResponse.json({
      assessment_title: assessment?.title,
      pending_count: pendingCount,
      graded_count: gradedCount,
      total_count: allAttempts?.length || 0,
      queue: enrichedAttempts,
    })
  } catch (error) {
    console.error('Grading queue error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}
