
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import path from 'path'

// Load env vars from .env and .env.local
dotenv.config({ path: path.join(process.cwd(), '.env') })
dotenv.config({ path: path.join(process.cwd(), '.env.local') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase credentials')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function repairEnrollments() {
    console.log('Starting enrollment repair...')

    // 1. Get all enrollments marked as completed
    const { data: enrollments, error } = await supabase
        .from('enrollments')
        .select('id, user_id, course_id, status')
        .eq('status', 'completed')
        .is('deleted_at', null)

    if (error) {
        console.error('Error fetching enrollments:', error)
        return
    }

    console.log(`Found ${enrollments.length} completed enrollments to check.`)

    for (const enrollment of enrollments) {
        // 2. Count total modules
        const { count: totalModules, error: modulesError } = await supabase
            .from('modules')
            .select('*', { count: 'exact', head: true })
            .eq('course_id', enrollment.course_id)
            .is('deleted_at', null)

        if (modulesError) {
            console.error(`Error fetching modules for course ${enrollment.course_id}:`, modulesError)
            continue
        }

        // 3. Count completed modules for user
        const { count: completedModules, error: progressError } = await supabase
            .from('module_progress')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', enrollment.user_id)
            .eq('course_id', enrollment.course_id)
            .eq('status', 'completed')
            .is('deleted_at', null)

        if (progressError) {
            console.error(`Error fetching progress for enrollment ${enrollment.id}:`, progressError)
            continue
        }

        const total = totalModules || 0
        const completed = completedModules || 0

        console.log(`Enrollment ${enrollment.id} (User ${enrollment.user_id}): ${completed}/${total} Modules`)

        if (total > 0 && completed < total) {
            console.log(`--> [FIX] Reverting enrollment ${enrollment.id} to ACTIVE (Premature completion detected)`)

            // Calculate correct percentage
            const correctPercent = Math.round((completed / total) * 100)

            // Reset to active
            const { error: updateError } = await supabase
                .from('enrollments')
                .update({
                    status: 'active',
                    completed_at: null,
                    progress_percentage: correctPercent
                })
                .eq('id', enrollment.id)

            if (updateError) console.error('Failed to update:', updateError)
            else console.log('--> [SUCCESS] Fixed.')
        }
    }

    console.log('Repair complete.')
}

repairEnrollments()
