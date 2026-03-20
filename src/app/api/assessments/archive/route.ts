export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * API: Assessment Soft Delete & Archive Pattern
 * Story 5.12: Assessment Soft Delete & Archive Pattern
 */
import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
)
// Soft delete assessment
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const assessmentId = searchParams.get('assessmentId')
    if (!assessmentId) {
      return NextResponse.json(
        { error: 'assessmentId required' },
        { status: 400 },
      )
    }
    // Soft delete the assessment
    const { data: deletedAssessment, error: deleteError } = await supabase
      .from('assessments')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', assessmentId)
      .select()
      .single()
    if (deleteError) {
      return NextResponse.json(
        { error: 'Failed to archive assessment' },
        { status: 500 },
      )
    }
    return NextResponse.json({
      message: 'Assessment archived successfully',
      deletedAssessment,
    })
  } catch (error) {
    console.error('Archive assessment error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}
// Restore assessment
export async function PATCH(request: NextRequest) {
  try {
    const { assessmentId } = await request.json()
    if (!assessmentId) {
      return NextResponse.json(
        { error: 'assessmentId required' },
        { status: 400 },
      )
    }
    // Restore the assessment
    const { data: restoredAssessment, error: restoreError } = await supabase
      .from('assessments')
      .update({ deleted_at: null })
      .eq('id', assessmentId)
      .select()
      .single()
    if (restoreError) {
      return NextResponse.json(
        { error: 'Failed to restore assessment' },
        { status: 500 },
      )
    }
    return NextResponse.json({
      message: 'Assessment restored successfully',
      restoredAssessment,
    })
  } catch (error) {
    console.error('Restore assessment error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}
