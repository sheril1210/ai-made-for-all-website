export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * API: Grade Student Answer
 * Story 5.9: Teacher Bulk Feedback & Grading Efficiency (includes template saving)
 * Story 5.10: Assessment Result Notifications
 */
import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
)
export async function POST(request: NextRequest) {
  try {
    const {
      answerId,
      pointsAwarded,
      feedback,
      saveAsTemplate,
      templateName,
    } = await request.json()
    if (!answerId || pointsAwarded === undefined) {
      return NextResponse.json(
        { error: 'answerId and pointsAwarded required' },
        { status: 400 },
      )
    }
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'User ID not found' }, { status: 400 })
    }
    // Get the answer with its attempt and assessment info
    const { data: answer, error: answerError } = await supabase
      .from('student_answers')
      .select('*, student_assessment_attempts(user_id, assessment_id, id), questions(points)')
      .eq('id', answerId)
      .single()
    if (answerError || !answer) {
      return NextResponse.json(
        { error: 'Answer not found' },
        { status: 404 },
      )
    }
    // Update answer with grading
    const { data: updatedAnswer, error: updateError } = await supabase
      .from('student_answers')
      .update({
        points_awarded: pointsAwarded,
        feedback,
        graded_by: userId,
        graded_at: new Date().toISOString(),
        is_correct: pointsAwarded === answer.questions.points,
      })
      .eq('id', answerId)
      .select()
      .single()
    if (updateError) {
      return NextResponse.json(
        { error: 'Failed to grade answer' },
        { status: 500 },
      )
    }
    // Save feedback as template if requested
    if (saveAsTemplate && templateName && feedback) {
      await supabase.from('teacher_feedback_templates').insert({
        teacher_id: userId,
        template_name: templateName,
        template_text: feedback,
      })
    }
    // Check if all answers for the attempt are graded
    const attemptId = answer.student_assessment_attempts.id
    const { data: allAnswers } = await supabase
      .from('student_answers')
      .select('id')
      .eq('attempt_id', attemptId)
      .is('graded_at', null)
    // If all answers graded, update attempt status and create notification
    if (!allAnswers || allAnswers.length === 0) {
      // Get all answers for score calculation
      const { data: gradedAnswers } = await supabase
        .from('student_answers')
        .select('points_awarded')
        .eq('attempt_id', attemptId)
      const totalPoints = gradedAnswers?.reduce((sum, a) => sum + (a.points_awarded || 0), 0) || 0
      // Get assessment info for passing score
      const { data: assessment } = await supabase
        .from('assessments')
        .select('passing_score, title')
        .eq('id', answer.student_assessment_attempts.assessment_id)
        .single()
      // Update attempt status
      const { data: questions } = await supabase
        .from('questions')
        .select('points')
        .eq('assessment_id', answer.student_assessment_attempts.assessment_id)
      const maxPoints = questions?.reduce((sum, q) => sum + q.points, 0) || 100
      const percentage = Math.round((totalPoints / maxPoints) * 100)
      const passed = percentage >= (assessment?.passing_score || 70)
      await supabase
        .from('student_assessment_attempts')
        .update({
          status: 'graded',
          score: percentage,
          passed,
        })
        .eq('id', attemptId)
      // Create assessment graded notification (Story 5.10)
      const notificationMessage = `Your score: ${percentage}% - ${passed ? 'Passed' : 'Failed'}`
      await supabase.from('notifications').insert({
        user_id: answer.student_assessment_attempts.user_id,
        notification_type: 'assessment_result',
        title: `Assessment Graded: ${assessment?.title}`,
        body: notificationMessage,
        link_url: `/assessments/${answer.student_assessment_attempts.assessment_id}/results?attemptId=${attemptId}`,
      })
    }
    return NextResponse.json(updatedAnswer)
  } catch (error) {
    console.error('Grade answer error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}
