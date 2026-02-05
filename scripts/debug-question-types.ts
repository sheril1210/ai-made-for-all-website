
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import path from 'path'

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
)

async function debugQuestionTypes(assessmentId: string) {
    console.log(`\n--- Debugging Question Types for: ${assessmentId} ---\n`)

    const { data: questions, error } = await supabase
        .from('questions')
        .select('id, question_text, question_type, sequence')
        .eq('assessment_id', assessmentId)
        .is('deleted_at', null)
        .order('sequence', { ascending: true })

    if (error) {
        console.error('Error fetching questions:', error)
        return
    }

    questions?.forEach(q => {
        console.log(`[${q.sequence}] Type: "${q.question_type}" | Text: "${q.question_text.substring(0, 30)}..."`)
    })

    // Simulate server action logic
    let hasManualGrading = false
    questions?.forEach(q => {
        if (q.question_type === 'short_answer' || q.question_type === 'file_upload') {
            hasManualGrading = true
            console.log(`   -> Found MANUAL type: ${q.question_type}`)
        }
    })

    console.log(`\nCalculated hasManualGrading: ${hasManualGrading}`)
}

const ASSESSMENT_ID = '19c99cf1-af3a-4e78-9d75-3f64047f347d'
debugQuestionTypes(ASSESSMENT_ID)
