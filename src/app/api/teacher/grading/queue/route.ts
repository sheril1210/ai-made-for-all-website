export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * GET /api/teacher/grading/queue
 * Story 5.6: Get grading queue for teacher
 */
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createServerClient } from '@/lib/supabase/server'
import { assessmentService } from '@/lib/services/assessment-service'
export async function GET(request: NextRequest) {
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
        { error: 'Only teachers can access grading queue' },
        { status: 403 }
      )
    }
    // Get query parameters
    const { searchParams } = new URL(request.url)
    const courseFilter = searchParams.get('course') || undefined
    const statusFilter = searchParams.get('status') || undefined
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '20', 10)
    // Get grading queue
    const { queue, total } = await assessmentService.getGradingQueue(
      user.id,
      courseFilter,
      statusFilter,
      page,
      limit
    )
    return NextResponse.json({
      queue,
      total,
      page,
      limit,
      hasMore: page * limit < total,
    })
  } catch (error) {
    console.error('Grading queue error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch grading queue' },
      { status: 500 }
    )
  }
}
