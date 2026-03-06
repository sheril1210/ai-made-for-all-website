
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseKey)

async function checkAllQuestions() {
    const assessmentId = '63c6c17d-4dfc-47b2-9c73-1d33757286b2'
    console.log(`Checking ALL questions for assessment ${assessmentId}...`)

    const { data: questions, error } = await supabase
        .from('questions')
        .select('*')
        .eq('assessment_id', assessmentId)

    if (error) {
        console.error('Fetch error:', error)
    } else {
        console.log(`Found ${questions?.length} questions total.`)
        questions?.forEach(q => {
            console.log(`- [${q.question_type}] ${q.question_text} | Deleted: ${q.deleted_at} | ID: ${q.id}`)
        })
    }
}

checkAllQuestions()
