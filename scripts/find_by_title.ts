
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

async function findQuestionByTitle() {
    const { data: qs, error: qError } = await supabase
        .from('qa_questions')
        .select('id, title, course_id')
        .ilike('title', '%Deep Learning%')

    if (qError) {
        console.error('Error:', qError)
        return
    }

    console.log('--- MATCHING QUESTIONS START ---')
    qs?.forEach(q => {
        console.log(`ID: ${q.id} | TITLE: "${q.title}" | COURSE: ${q.course_id}`)
    })
    console.log('--- MATCHING QUESTIONS END ---')
}

findQuestionByTitle()
