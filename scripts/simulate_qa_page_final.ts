
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY! // Use service role to see everything first
)

async function simulateRealPage() {
    const encodedSlug = 'fundamentals%20of%20ai'
    const decodedSlug = decodeURIComponent(encodedSlug)
    const questionId = 'a5d11a1a-e0a5-4b9f-8116-8226ae80a239'

    console.log(`Simulating for Decoded Slug: "${decodedSlug}" | ID: ${questionId}`)

    // Try robust search
    const { data: q, error: qError } = await supabase
        .from('qa_questions')
        .select('*')
        .eq('id', questionId)
        .single()

    if (qError || !q) {
        console.error('FAIL: Question not found even with service role', qError)
        return
    }
    console.log('SUCCESS: Question found', q.id, 'belongs to course', q.course_id)

    const { data: c, error: cError } = await supabase
        .from('courses')
        .select('*')
        .eq('id', q.course_id)
        .single()

    if (cError || !c) {
        console.error('FAIL: Course not found for ID', q.course_id, cError)
        return
    }
    console.log('SUCCESS: Course found', c.id, 'Slug', c.slug)
}

simulateRealPage()
