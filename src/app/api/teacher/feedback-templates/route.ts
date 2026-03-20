export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * API: Teacher Feedback Templates (CRUD)
 * Story 5.9: Teacher Bulk Feedback & Grading Efficiency
 */
import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
)
// GET: Fetch all feedback templates for current teacher
export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    // Extract user_id from token (would be from session in production)
    // For now, get from header assumption
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'User ID not found' }, { status: 400 })
    }
    const { data: templates, error } = await supabase
      .from('teacher_feedback_templates')
      .select('*')
      .eq('teacher_id', userId)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch templates' },
        { status: 500 },
      )
    }
    return NextResponse.json(templates)
  } catch (error) {
    console.error('Feedback templates fetch error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}
// POST: Create new feedback template
export async function POST(request: NextRequest) {
  try {
    const { templateName, templateText } = await request.json()
    if (!templateName || !templateText) {
      return NextResponse.json(
        { error: 'templateName and templateText required' },
        { status: 400 },
      )
    }
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'User ID not found' }, { status: 400 })
    }
    const { data: template, error } = await supabase
      .from('teacher_feedback_templates')
      .insert({
        teacher_id: userId,
        template_name: templateName,
        template_text: templateText,
      })
      .select()
      .single()
    if (error) {
      return NextResponse.json(
        { error: 'Failed to create template' },
        { status: 500 },
      )
    }
    return NextResponse.json(template, { status: 201 })
  } catch (error) {
    console.error('Create template error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}
