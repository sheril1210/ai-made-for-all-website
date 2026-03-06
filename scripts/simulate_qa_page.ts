
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

async function simulatePage() {
    const slug = 'fundamentals of ai'
    const questionId = 'a5d11a1a-e0a5-4b9f-8116-8226ae80a239'

    console.log(`Simulating for slug: "${slug}" | questionId: "${questionId}"`)

    // 1. Fetch Course
    const { data: course, error: courseError } = await supabase
        .from('courses')
        .select('*')
        .eq('slug', slug)
        .is('deleted_at', null)
        .single()

    if (courseError || !course) {
        console.error('STEP 1 FAIL: Course not found', courseError)
        return
    }
    console.log('STEP 1 SUCCESS: Course found', course.id)

    // 2. Fetch Question
    const { data: question, error: qError } = await supabase
        .from('qa_questions')
        .select('*')
        .eq('id', questionId)
        .is('deleted_at', null)
        .single();

    if (qError || !question) {
        console.error('STEP 2 FAIL: Question not found', qError)
        return
    }
    console.log('STEP 2 SUCCESS: Question found', question.id)

    // 3. Check Consistency
    if (question.course_id !== course.id) {
        console.log(`STEP 3 NOTE: Question belongs to course ${question.course_id}, not ${course.id}`)
    } else {
        console.log('STEP 3 SUCCESS: Question belongs to course')
    }
}

simulatePage()
