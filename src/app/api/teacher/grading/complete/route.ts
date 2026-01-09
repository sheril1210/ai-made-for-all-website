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

    return NextResponse.json(completedAttempt, { status: 200 })
  } catch (error) {
    console.error('Grading completion error:', error)
    return NextResponse.json(
      { error: 'Failed to complete grading' },
      { status: 500 }
    )
  }
}
