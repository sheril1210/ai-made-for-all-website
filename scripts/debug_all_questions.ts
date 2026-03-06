
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

async function checkAllQuestions() {
    const { data: qs, error: qError } = await supabase
        .from('qa_questions')
        .select('id, title, course_id, status')
        .is('deleted_at', null)

    if (qError) {
        console.error('Questions Error:', qError)
        return
    }

    console.log('ALL QUESTIONS:')
    qs?.forEach(q => {
        console.log(`- ID: ${q.id} | Title: "${q.title}" | Course: ${q.course_id}`)
    })
}

checkAllQuestions()
