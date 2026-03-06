
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'
import * as fs from 'fs'

dotenv.config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseKey)

async function debug() {
    let output = ''
    const log = (msg: string) => {
        console.log(msg)
        output += msg + '\n'
    }

    log('--- Debugging Assessment Visibility v5 ---')
    const { data: courses } = await supabase.from('courses').select('id, title').eq('title', 'Fundamentals of AI')
    const course = courses?.[0]
    if (!course) {
        log('Course not found')
        return
    }

    log(`Course Found: ${course.title} (${course.id})`)

    const { data: modules } = await supabase
        .from('modules')
        .select('id, title, sequence')
        .eq('course_id', course.id)
        .order('sequence', { ascending: true })

    for (const m of modules || []) {
        log(`\nMODULE: ${m.title} (Sequence: ${m.sequence}) ID: ${m.id}`)
        const { data: assessments } = await supabase
            .from('assessments')
            .select('id, title, status, deleted_at')
            .eq('module_id', m.id)

        if (!assessments || assessments.length === 0) {
            log('  No assessments found')
        } else {
            assessments.forEach(a => {
                log(`  - [${a.status}] "${a.title}" (Deleted: ${a.deleted_at}) ID: ${a.id}`)
            })
        }
    }

    fs.writeFileSync('debug_output.txt', output)
    console.log('Output written to debug_output.txt')
}

debug()
