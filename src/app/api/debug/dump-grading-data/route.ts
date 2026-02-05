
export const dynamic = 'force-dynamic'

import { createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
    const supabase = createAdminClient()

    // 1. Count Total Attempts
    const { count: totalAttempts, error: attemptsError } = await supabase
        .from('student_assessment_attempts')
        .select('*', { count: 'exact', head: true })

    // 2. Count Submitted Attempts
    const { count: submittedAttempts } = await supabase
        .from('student_assessment_attempts')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'submitted')

    // 3. Count Graded Attempts
    const { count: gradedAttempts } = await supabase
        .from('student_assessment_attempts')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'graded')

    // 4. Sample Data
    const { data: sample } = await supabase
        .from('student_assessment_attempts')
        .select(`
            id,
            status,
            user_id,
            assessment_id
        `)
        .limit(5)

    // 5. Check if 'teacher' role exists and has users
    const { data: teachers } = await supabase
        .from('profile_roles')
        .select('user_id, roles(name)')
        .eq('roles.name', 'teacher')

    return NextResponse.json({
        totalAttempts,
        submittedAttempts,
        gradedAttempts,
        attemptsError: attemptsError?.message,
        sample,
        teacherCount: teachers?.length || 0
    }, { status: 200 })
}
