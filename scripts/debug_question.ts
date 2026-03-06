
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

async function checkQuestion() {
    const qId = 'a5d11a1a-e0a5-4b9f-8116-8226ae80a239'

    const { data: q, error: qError } = await supabase
        .from('qa_questions')
        .select('*, user:profiles(full_name)')
        .eq('id', qId)
        .single()

    if (qError) {
        console.error('Question Error:', qError)
        return
    }

    console.log('Question Data:', JSON.stringify(q, null, 2))

    if (q) {
        const { data: c, error: cError } = await supabase
            .from('courses')
            .select('id, title, slug')
            .eq('id', q.course_id)
            .single()

        if (cError) {
            console.error('Course Error:', cError)
        } else {
            console.log('Course Data:', JSON.stringify(c, null, 2))
        }
    }
}

checkQuestion()
