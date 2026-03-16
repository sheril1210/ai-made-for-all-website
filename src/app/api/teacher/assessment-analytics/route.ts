/**
 * API: Assessment Analytics for Teachers
 * Story 5.11: Assessment Analytics Dashboard for Teachers
 */

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

import { createSessionClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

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

    const supabase = createSessionClient()

    // Get all assessments for the course
    const { data: modules, error: modError } = await supabase
      .from('modules')
      .select('id')
      .eq('course_id', courseId)

    if (modError) throw modError

    const moduleIds = modules?.map(m => m.id) || []

    if (moduleIds.length === 0) {
        return NextResponse.json({
            overallPerformance: {
              assessmentBreakdown: [],
              averagePassRate: 0,
              totalAssessmentsTaken: 0,
              pendingGradingCount: 0,
            },
            studentPerformance: [],
            strugglingStudents: [],
          })
    }

    // Fetch assessments
    let assessmentsQuery = supabase
      .from('assessments')
      .select('id, title')
      .in('module_id', moduleIds)
      .is('deleted_at', null)

    if (assessmentId) {
      assessmentsQuery = assessmentsQuery.eq('id', assessmentId)
    }

    const { data: assessments, error: assError } = await assessmentsQuery
    if (assError) throw assError

    if (!assessments || assessments.length === 0) {
        return NextResponse.json({
            overallPerformance: {
              assessmentBreakdown: [],
              averagePassRate: 0,
              totalAssessmentsTaken: 0,
              pendingGradingCount: 0,
            },
            studentPerformance: [],
            strugglingStudents: [],
          })
    }

    const assessmentIds = assessments.map(a => a.id)

    // For each assessment, calculate analytics
    const analyticsData = await Promise.all(
      assessments.map(async (assessment: any) => {
        // Get attempts for this assessment
        const { data: attempts, error: attError } = await supabase
          .from('student_assessment_attempts')
          .select('*')
          .eq('assessment_id', assessment.id)
          .is('deleted_at', null)

        if (attError) console.error(`Error fetching attempts for ${assessment.id}:`, attError)

        // Calculate stats
        const relevantAttempts = attempts || []
        const gradedAttempts = relevantAttempts.filter(a => a.score !== null)
        
        const totalAttempts = relevantAttempts.length
        const passedCount = relevantAttempts.filter(a => a.passed === true).length
        
        const avgScore = gradedAttempts.length
          ? Math.round(
            gradedAttempts.reduce((sum, a) => sum + (a.score || 0), 0) / gradedAttempts.length
          )
          : 0
          
        const passRate =
          totalAttempts > 0
            ? Math.round((passedCount / totalAttempts) * 100)
            : 0

        // Get question metrics
        const { data: questions } = await supabase
          .from('questions')
          .select('id, question_text, question_type, points')
          .eq('assessment_id', assessment.id)
          .is('deleted_at', null)

        const questionAnalytics = await Promise.all(
          questions?.map(async q => {
            const { data: answers, error: ansError } = await supabase
              .from('student_answers')
              .select('id, is_correct, points_awarded')
              .eq('question_id', q.id)
              .is('deleted_at', null)

            if (ansError) console.error(`Error fetching answers for question ${q.id}:`, ansError)

            const relevantAnswers = answers || []
            const correctCount = relevantAnswers.filter(a => a.is_correct === true).length
            const answersCount = relevantAnswers.length
            
            const avgQuestionScore = answersCount
              ? Math.round(
                relevantAnswers.reduce((sum, a) => sum + (a.points_awarded || 0), 0) / answersCount
              )
              : 0

            return {
              question_id: q.id,
              questionText: q.question_text,
              questionType: q.question_type,
              points: q.points,
              averageScore: avgQuestionScore,
              successRate: answersCount > 0
                ? Math.round((correctCount / answersCount) * 100)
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
      })
    )

    // Calculate aggregated student performance with profiles
    const { data: allAttempts, error: allAttError } = await supabase
      .from('student_assessment_attempts')
      .select(`
        user_id, 
        score, 
        passed,
        profiles!inner (
          full_name
        )
      `)
      .in('assessment_id', assessmentIds)
      .is('deleted_at', null)

    if (allAttError) throw allAttError

    const userStatsMap: Record<string, { name: string, totalScore: number, count: number, failed: number, gradedCount: number }> = {}
    
    allAttempts?.forEach((a: any) => {
        if (!userStatsMap[a.user_id]) {
            userStatsMap[a.user_id] = { 
              name: a.profiles?.full_name || 'Unknown Student',
              totalScore: 0, 
              count: 0, 
              failed: 0, 
              gradedCount: 0 
            }
        }
        userStatsMap[a.user_id].count += 1
        if (a.score !== null) {
            userStatsMap[a.user_id].totalScore += a.score
            userStatsMap[a.user_id].gradedCount += 1
        }
        if (a.passed === false) userStatsMap[a.user_id].failed += 1
    })

    const studentPerformance = Object.entries(userStatsMap).map(([userId, stats]) => ({
        user_id: userId,
        student_name: stats.name,
        averageScore: stats.gradedCount > 0 ? Math.round(stats.totalScore / stats.gradedCount) : 0,
        assessmentsCompleted: stats.count,
        failedAttempts: stats.failed,
    }))

    const sortedStudents = studentPerformance.sort((a, b) => b.averageScore - a.averageScore)
    const strugglingStudents = sortedStudents.filter(s => s.averageScore < 70)
    const overallTotalAttempts = analyticsData.reduce((sum, a) => sum + a.attemptCount, 0)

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
        pendingGradingCount: 0,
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
