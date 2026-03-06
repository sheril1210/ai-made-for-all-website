
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseKey)

async function audit() {
    console.log('--- Final Assessment Audit ---')
    const { data: courses } = await supabase.from('courses').select('id, title').eq('title', 'Fundamentals of AI')
    const course = courses?.[0]
    if (!course) return console.log('Course not found')

    // Check ALL assessments in the course (via modules)
    const { data: modules } = await supabase.from('modules').select('id, title').eq('course_id', course.id)
    const moduleIds = modules?.map(m => m.id) || []

    const { data: assessments } = await supabase
        .from('assessments')
        .select('*')
        .in('module_id', moduleIds)

    console.log(`Found ${assessments?.length} assessments total for course "${course.title}"`)

    assessments?.forEach(a => {
        const m = modules?.find(mod => mod.id === a.module_id)
        console.log(`- [${a.status}] "${a.title}" | Module: ${m?.title} | Deleted: ${a.deleted_at} | ID: ${a.id}`)
    })

    // Check if there are assessments with modules NOT belonging to this course but with similar names?
    // Unlikely.

    // Check for "Understanding Machine Learning" misspelled in modules
    const { data: allModules } = await supabase.from('modules').select('id, title, course_id')
    const MLModules = allModules?.filter(m => m.title.toLowerCase().includes('machine learning'))
    console.log('\nModules with "Machine Learning" in title:')
    MLModules?.forEach(m => {
        console.log(`- ${m.title} (Course ID: ${m.course_id})`)
    })
}

audit()
