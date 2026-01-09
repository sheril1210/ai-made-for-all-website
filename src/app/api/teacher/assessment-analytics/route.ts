/**
 * API: Assessment Analytics for Teachers
 * Story 5.11: Assessment Analytics Dashboard for Teachers
 */

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
)

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const courseId = searchParams.get('courseId')
    const assessmentId = searchParams.get('assessmentId')

    if (!courseId) {
      return NextResponse.json(
        { error: 'courseId required' },
        { status: 400 },
      )
    }

    // Get all assessments for the course
    const { data: modules } = await supabase
      .from('modules')
      .select('id')
      .eq('course_id', courseId)

    const moduleIds = modules?.map(m => m.id) || []

    // Fetch assessments with analytics
    let assessmentsQuery = supabase
      .from('assessments')
      .select('*')
      .in('module_id', moduleIds)
      .is('deleted_at', null)

    if (assessmentId) {
      assessmentsQuery = assessmentsQuery.eq('id', assessmentId)
    }

    const { data: assessments } = await assessmentsQuery

    // For each assessment, calculate analytics
    const analyticsData = await Promise.all(
      assessments?.map(async (assessment: any) => {
        // Get all attempts for this assessment
        const { data: attempts } = await supabase
          .from('student_assessment_attempts')
          .select('*')
          .eq('assessment_id', assessment.id)
          .is('deleted_at', null)

        // Calculate overall stats
        const passedCount = attempts?.filter(a => a.passed === true).length || 0
        const totalAttempts = attempts?.length || 0
        const avgScore = attempts?.length
          ? Math.round(
            attempts.reduce((sum, a) => sum + (a.score || 0), 0) / totalAttempts
          )
          : 0
        const passRate =
          totalAttempts > 0
            ? Math.round((passedCount / totalAttempts) * 100)
            : 0

        // Get question analytics
        const { data: questions } = await supabase
          .from('questions')
          .select('*')
          .eq('assessment_id', assessment.id)
          .is('deleted_at', null)

        const questionAnalytics = await Promise.all(
          questions?.map(async q => {
            const { data: answers } = await supabase
              .from('student_answers')
              .select('*')
              .eq('question_id', q.id)

            const correctCount = answers?.filter(a => a.is_correct === true).length || 0
            const avgQuestionScore = answers?.length
              ? Math.round(
                answers.reduce((sum, a) => sum + (a.points_awarded || 0), 0) / answers.length
              )
              : 0

            return {
              question_id: q.id,
              questionText: q.question_text,
              questionType: q.question_type,
              points: q.points,
              averageScore: avgQuestionScore,
              successRate:
                (answers?.length ?? 0) > 0
                  ? Math.round((correctCount / answers!.length) * 100)
                  : 0,
            }
          }) || []
        )

        return {
          assessment_id: assessment.id,
          title: assessment.title,
          averageScore: avgScore,
          passRate,
          attemptCount: totalAttempts,
          questionAnalytics: questionAnalytics.sort(
            (a, b) => a.successRate - b.successRate
          ),
        }
      }) || []
    )

    // Get student performance across all assessments
    const { data: allStudentsData } = await supabase
      .from('student_assessment_attempts')
      .select('user_id')
      .in('assessment_id', assessments?.map((a: any) => a.id) || [])
      .is('deleted_at', null)

    // Get unique students
    const uniqueUserIds = Array.from(new Set(allStudentsData?.map((s: any) => s.user_id) || []));
    const allStudents = uniqueUserIds.map(id => ({ user_id: id }));

    const studentPerformance = await Promise.all(
      allStudents.map(async (student: { user_id: any }) => {
        const { data: studentAttempts } = await supabase
          .from('student_assessment_attempts')
          .select('*')
          .eq('user_id', student.user_id)
          .in('assessment_id', assessments?.map((a: any) => a.id) || [])

        const avgScore = studentAttempts?.length
          ? Math.round(
            studentAttempts.reduce((sum: number, a: any) => sum + (a.score || 0), 0) /
            studentAttempts.length
          )
          : 0

        const failedCount = studentAttempts?.filter((a: any) => a.passed === false).length || 0

        return {
          user_id: student.user_id,
          averageScore: avgScore,
          assessmentsCompleted: studentAttempts?.length || 0,
          failedAttempts: failedCount,
        }
      }) || []
    )

    // Sort by average score (descending)
    const sortedStudents = studentPerformance.sort((a: any, b: any) => b.averageScore - a.averageScore)

    // Get struggling students (< 70%)
    const strugglingStudents = sortedStudents.filter((s: any) => s.averageScore < 70)

    const overallTotalAttempts = analyticsData.reduce((sum, a) => sum + a.attemptCount, 0);

    return NextResponse.json({
      overallPerformance: {
        assessmentBreakdown: analyticsData,
        averagePassRate: analyticsData.length
          ? Math.round(
            analyticsData.reduce((sum, a) => sum + a.passRate, 0) /
            analyticsData.length
          )
          : 0,
        totalAssessmentsTaken: overallTotalAttempts,
        pendingGradingCount: 0, // Would calculate from ungraded answers
      },
      studentPerformance: sortedStudents,
      strugglingStudents,
    })
  } catch (error) {
    console.error('Assessment analytics error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}
