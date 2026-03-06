
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY! // Use service role to bypass RLS

const supabase = createClient(supabaseUrl, supabaseKey)

async function debug() {
    console.log('--- Debugging Assessment Visibility ---')

    // 1. Find Course
    const { data: course, error: courseError } = await supabase
        .from('courses')
        .select('id, title, slug')
        .eq('title', 'Fundamentals of AI')
        .single()

    if (courseError) {
        console.error('Course fetch error:', courseError)
        return
    }

    console.log('Course Found:', course)

    // 2. Find Modules
    const { data: modules, error: modulesError } = await supabase
        .from('modules')
        .select('id, title, sequence')
        .eq('course_id', course.id)
        .order('sequence', { ascending: true })

    if (modulesError) {
        console.error('Modules fetch error:', modulesError)
        return
    }

    console.log('Modules Found:', modules.map(m => ({ id: m.id, title: m.title, sequence: m.sequence })))

    // 3. Find Assessments
    const moduleIds = modules.map(m => m.id)
    const { data: assessments, error: assessmentsError } = await supabase
        .from('assessments')
        .select('*')
        .in('module_id', moduleIds)

    if (assessmentsError) {
        console.error('Assessments fetch error:', assessmentsError)
        return
    }

    console.log('Assessments Found:', assessments.map(a => ({
        id: a.id,
        module_id: a.module_id,
        title: a.title,
        status: a.status,
        deleted_at: a.deleted_at
    })))

    // Check for each module if it has a published assessment
    modules.forEach(m => {
        const moduleAssessments = assessments.filter(a => a.module_id === m.id)
        console.log(`\nModule: ${m.title} (ID: ${m.id})`)
        console.log(`- Total Assessments: ${moduleAssessments.length}`)
        moduleAssessments.forEach(a => {
            console.log(`  - [${a.status}] ${a.title} (Deleted: ${a.deleted_at})`)
        })
    })
}

debug()
