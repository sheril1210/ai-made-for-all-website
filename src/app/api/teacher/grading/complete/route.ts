export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * POST /api/teacher/grading/complete
 * Story 5.6: Complete grading for an attempt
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
    // Verify user is teacher
    const { data: role, error: roleError } = await supabase
      .from('profile_roles')
      .select('role_id')
      .eq('user_id', user.id)
      .in('roles(name)', ['teacher', 'admin'])
      .single()
    if (roleError || !role) {
      return NextResponse.json(
        { error: 'Only teachers can grade' },
        { status: 403 }
      )
    }
    const { attemptId } = await request.json()
    if (!attemptId) {
      return NextResponse.json(
        { error: 'attemptId is required' },
        { status: 400 }
      )
    }
    // Complete grading
    const completedAttempt = await assessmentService.completeGrading(attemptId)
    // Trigger Certificate Generation if passed
    if (completedAttempt.passed) {
      try {
        // Fetch course_id through assessment -> module
        const { data: details, error: detailsError } = await supabase
          .from('student_assessment_attempts')
          .select(`
            user_id,
            assessment_id
          `)
          .eq('id', attemptId)
          .single()
        if (details && !detailsError) {
          // Get module_id
          const { data: assessment } = await supabase
            .from('assessments')
            .select('module_id')
            .eq('id', details.assessment_id)
            .single()
          if (assessment) {
            // Get course_id
            const { data: module } = await supabase
              .from('modules')
              .select('course_id')
              .eq('id', assessment.module_id)
              .single()
            if (module) {
              // Fetch enrollment for completion date
              const { data: enrollment } = await supabase
                .from('enrollments')
                .select('completed_at')
                .eq('user_id', details.user_id)
                .eq('course_id', module.course_id)
                .single()
              const { triggerCertificateGeneration } = await import('@/lib/services/certificate-generation-service')
              console.log(`[Grading] Triggering certificate for User ${details.user_id} Course ${module.course_id}`)
              const certResult = await triggerCertificateGeneration(
                details.user_id,
                module.course_id,
                enrollment?.completed_at || new Date().toISOString()
              )
              if (certResult.success) {
                console.log(`[Grading] Certificate generated successfully: ${certResult.certificateId || 'OK'}`)
              } else {
                console.warn(`[Grading] Certificate trigger returned false: ${JSON.stringify(certResult.error)}`)
              }
            }
          }
        }
      } catch (certError) {
        console.error('Failed to trigger certificate after grading:', certError)
      }
    }
    return NextResponse.json(completedAttempt, { status: 200 })
  } catch (error) {
    console.error('Grading completion error:', error)
    return NextResponse.json(
      { error: 'Failed to complete grading' },
      { status: 500 }
    )
  }
}
