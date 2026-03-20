export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * POST /api/assessments/upload
 * Story 5.4: Upload file for assessment submission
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
    const formData = await request.formData()
    const file = formData.get('file') as File
    const attemptId = formData.get('attemptId') as string
    const questionId = formData.get('questionId') as string
    const oldFilePath = formData.get('oldFilePath') as string | null
    if (!file || !attemptId || !questionId) {
      return NextResponse.json(
        { error: 'file, attemptId, and questionId are required' },
        { status: 400 }
      )
    }
    // Validate file type and size
    const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
    const ALLOWED_TYPES = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/png',
      'image/jpeg',
    ]
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'File too large (max 10MB)' },
        { status: 400 }
      )
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: 'File type not allowed' },
        { status: 400 }
      )
    }
    // Verify user owns this attempt
    const { data: attempt, error: attemptError } = await supabase
      .from('student_assessment_attempts')
      .select('id, user_id, status')
      .eq('id', attemptId)
      .single()
    if (attemptError || !attempt) {
      return NextResponse.json(
        { error: 'Attempt not found' },
        { status: 404 }
      )
    }
    if (attempt.user_id !== user.id) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      )
    }
    if (attempt.status !== 'in_progress') {
      return NextResponse.json(
        { error: 'Assessment has been submitted' },
        { status: 400 }
      )
    }
    // Upload file
    const filePath = await assessmentService.uploadAssessmentFile(
      user.id,
      attemptId,
      questionId,
      file
    )
    // Delete old file if provided
    if (oldFilePath) {
      await assessmentService.deleteAssessmentFile(oldFilePath)
    }
    // Update answer with file path
    const answer = await assessmentService.saveAnswer(attemptId, questionId, {
      answer_file_url: filePath,
    })
    return NextResponse.json({
      success: true,
      filePath,
      answer,
    })
  } catch (error) {
    console.error('File upload error:', error)
    return NextResponse.json(
      { error: 'Failed to upload file' },
      { status: 500 }
    )
  }
}
