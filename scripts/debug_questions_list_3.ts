
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

async function checkQuestions() {
    const courseId = 'a6333cbc-a538-4f54-8f18-7ba87d61a8b8'

    const { data: qs, error: qError } = await supabase
        .from('qa_questions')
        .select('id, title, status')
        .eq('course_id', courseId)

    if (qError) {
        console.error('Questions Error:', qError)
        return
    }

    console.log('MARKER_START')
    qs?.forEach(q => {
        console.log(`QUESTION: ${q.id} | ${q.title} | ${q.status}`)
    })
    console.log('MARKER_END')
}

checkQuestions()
