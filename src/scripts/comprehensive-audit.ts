
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseKey)

async function audit() {
    console.log('--- Comprehensive Course Audit ---')

    // 1. All Courses
    const { data: courses } = await supabase.from('courses').select('id, title, slug')
    console.log('COURSES:')
    courses?.forEach(c => console.log(`- [${c.slug}] ${c.title} (${c.id})`))

    // 2. Modules for the relevant courses
    const targetSlugs = ['fundamentals-of-ai', 'machine-learning-basics'] // Likely candidates
    for (const slug of targetSlugs) {
        const course = courses?.find(c => c.slug === slug)
        if (!course) continue

        console.log(`\nCOURSE: ${course.title} (${course.id})`)
        const { data: modules } = await supabase
            .from('modules')
            .select('id, title, sequence')
            .eq('course_id', course.id)
            .order('sequence')

        for (const m of modules || []) {
            console.log(`  MODULE: ${m.title} (${m.id})`)
            const { data: assessments } = await supabase
                .from('assessments')
                .select('id, title, status, deleted_at')
                .eq('module_id', m.id)

            if (!assessments || assessments.length === 0) {
                console.log('    No assessments')
            } else {
                assessments.forEach(a => {
                    console.log(`    - [${a.status}] "${a.title}" (Deleted: ${a.deleted_at})`)
                })
            }
        }
    }
}

audit()
