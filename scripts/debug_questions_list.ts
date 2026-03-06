
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

async function checkQuestions() {
    const courseId = 'd8c9a896-d44a-4d7a-85d8-3a8352b9b2e8'

    const { data: qs, error: qError } = await supabase
        .from('qa_questions')
        .select('id, title, status')
        .eq('course_id', courseId)

    if (qError) {
        console.error('Questions Error:', qError)
        return
    }

    console.log(`Questions for Course ${courseId}:`)
    qs?.forEach(q => {
        console.log(`- ID: ${q.id} | Title: "${q.title}" | Status: ${q.status}`)
    })
}

checkQuestions()
