
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseKey)

async function restoreQuestions() {
    const assessmentId = 'c9b40fd9-a5b1-4637-8688-33cf7f4ba6d9'
    console.log(`Restoring questions for assessment ${assessmentId}...`)

    const { data: questions, error } = await supabase
        .from('questions')
        .update({ deleted_at: null })
        .eq('assessment_id', assessmentId)
        .select()

    if (error) {
        console.error('Update error:', error)
    } else {
        console.log(`Successfully restored ${questions?.length} questions.`)
    }
}

restoreQuestions()
