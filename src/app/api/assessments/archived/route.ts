export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * API: Get Archived Assessments
 * Story 5.12: Assessment Soft Delete & Archive Pattern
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
    const courseId = searchParams.get('courseId')
    if (!courseId) {
      return NextResponse.json(
        { error: 'courseId required' },
        { status: 400 },
      )
    }
    // Get all modules for this course
    const { data: modules } = await supabase
      .from('modules')
      .select('id')
      .eq('course_id', courseId)
    const moduleIds = modules?.map(m => m.id) || []
    // Get all archived assessments for course
    const { data: archivedAssessments, error } = await supabase
      .from('assessments')
      .select('*')
      .in('module_id', moduleIds)
      .not('deleted_at', 'is', null)
      .order('deleted_at', { ascending: false })
    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch archived assessments' },
        { status: 500 },
      )
    }
    // For each archived assessment, get student attempts and grades
    const assessmentsWithData = await Promise.all(
      archivedAssessments?.map(async assessment => {
        const { data: attempts } = await supabase
          .from('student_assessment_attempts')
          .select('*')
          .eq('assessment_id', assessment.id)
          .is('deleted_at', null)
        const passedCount = attempts?.filter(a => a.passed === true).length || 0
        const totalAttempts = attempts?.length || 0
        return {
          ...assessment,
          studentAttempts: totalAttempts,
          studentsPassed: passedCount,
          avgScore: attempts?.length
            ? Math.round(
                attempts.reduce((sum, a) => sum + (a.score || 0), 0) / totalAttempts
              )
            : 0,
        }
      }) || []
    )
    return NextResponse.json({
      archivedAssessments: assessmentsWithData,
      count: assessmentsWithData.length,
    })
  } catch (error) {
    console.error('Fetch archived assessments error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}
