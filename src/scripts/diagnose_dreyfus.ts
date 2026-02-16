
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import path from 'path'

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function diagnose() {
    console.log('--- Diagnosing Dreyfus System ---')

    // 1. Check Stage Requirements
    console.log('\n1. Checking Stage Requirements (dreyfus_stage_requirements):')
    const { data: reqs, error: reqError } = await supabase
        .from('dreyfus_stage_requirements')
        .select('*')
        .order('stage')

    if (reqError) console.error('Error:', reqError)
    else console.table(reqs)

    // 2. Check User Progressions (Limit 5)
    console.log('\n2. Checking User Progressions (dreyfus_progression):')
    const { data: progs, error: progError } = await supabase
        .from('dreyfus_progression')
        .select('*')
        .limit(5)

    if (progError) console.error('Error:', progError)
    else {
        progs.forEach(p => {
            console.log(`User ${p.user_id}: Stage=${p.current_stage}`)
            console.log(`  Courses: Beg=${p.beginner_courses_completed}, Int=${p.intermediate_courses_completed}, Comp=${p.competent_courses_completed}`)
            console.log(`  Assess:  Beg=${p.beginner_assessments_passed}, Int=${p.intermediate_assessments_passed}, Comp=${p.competent_assessments_passed}`)
            console.log(`  Total Assess: ${p.total_assessments_passed}`)
        })
    }

    // 3. Check for specific user 'daisy' (if identifiable, usually need to query profiles)
    const { data: profiles, error: profileError } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .ilike('full_name', '%daisy%')

    if (profileError) console.error('Profile Error:', profileError)
    if (profiles && profiles.length > 0) {
        console.log(`\nFound Profile for 'daisy':`, profiles[0])
        const userId = profiles[0].id

        // Get detailed assessment counts for this user
        console.log(`\nDetailed Assessment Counts for ${userId}:`)

        // Competent Courses
        const { count: compCourses } = await supabase
            .from('enrollments')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', userId)
            .eq('status', 'completed');
        // Can't join easily in simple query, but this gives total. 
        // Better to trust the progression table for now, or write RPC call if needed.

    }

}

diagnose()
