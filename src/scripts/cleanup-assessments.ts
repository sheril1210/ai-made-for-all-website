
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseKey)

async function cleanup() {
    const emptyAssessmentId = '63c6c17d-4dfc-47b2-9c73-1d33757286b2' // "short answer " (The one the user is trying to start)
    const originalAssessmentId = 'c9b40fd9-a5b1-4637-8688-33cf7f4ba6d9' // "module 2 short answer" (Has questions)

    console.log('--- Data Cleanup Starting ---')

    // 1. Move questions from original to the one the user has already opened
    // This allows their current "Attempt" to find questions.
    const { data: questionsMoved, error: moveError } = await supabase
        .from('questions')
        .update({
            assessment_id: emptyAssessmentId,
            deleted_at: null
        })
        .eq('assessment_id', originalAssessmentId)
        .select()

    if (moveError) {
        console.error('Error moving questions:', moveError)
    } else {
        console.log(`Moved ${questionsMoved?.length} questions to ${emptyAssessmentId}`)
    }

    // 2. Rename the empty assessment to something cleaner
    const { error: renameError } = await supabase
        .from('assessments')
        .update({ title: 'Understanding Machine Learning Quiz' })
        .eq('id', emptyAssessmentId)

    if (renameError) console.error('Error renaming:', renameError)

    // 3. Make sure it's published
    await supabase.from('assessments').update({ status: 'published', deleted_at: null }).eq('id', emptyAssessmentId)

    // 4. Also restore the other archived MCQ assessment in that module just in case
    const mcqId = '26933286-1c36-4563-b7e7-6f26fd01e126'
    await supabase.from('assessments').update({ status: 'published', deleted_at: null }).eq('id', mcqId)
    await supabase.from('questions').update({ deleted_at: null }).eq('assessment_id', mcqId)

    console.log('--- Data Cleanup Complete ---')
}

cleanup()
