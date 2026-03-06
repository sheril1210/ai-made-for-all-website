
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseKey)

async function checkArchivedQuestions() {
    const assessmentId = 'c9b40fd9-a5b1-4637-8688-33cf7f4ba6d9'
    console.log(`Checking questions for archived assessment ${assessmentId}...`)

    const { data: questions, error } = await supabase
        .from('questions')
        .select('*')
        .eq('assessment_id', assessmentId)

    if (error) {
        console.error('Fetch error:', error)
    } else {
        console.log(`Found ${questions?.length} questions.`)
        questions?.forEach(q => {
            console.log(`- [${q.question_type}] ${q.question_text} | Deleted: ${q.deleted_at} | ID: ${q.id}`)
        })
    }
}

checkArchivedQuestions()
