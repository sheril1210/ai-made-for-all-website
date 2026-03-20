export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * POST /api/teacher/grading/answers
 * Story 5.6: Grade an answer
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
    const { answerId, pointsAwarded, feedback } = await request.json()
    if (!answerId || pointsAwarded === undefined) {
      return NextResponse.json(
        { error: 'answerId and pointsAwarded are required' },
        { status: 400 }
      )
    }
    // Grade answer
    const gradedAnswer = await assessmentService.gradeAnswer(
      answerId,
      pointsAwarded,
      feedback || '',
      user.id
    )
    return NextResponse.json(gradedAnswer, { status: 200 })
  } catch (error) {
    console.error('Answer grading error:', error)
    return NextResponse.json(
      { error: 'Failed to grade answer' },
      { status: 500 }
    )
  }
}
