
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import path from 'path'

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
)

async function debugAssessment(assessmentId: string) {
    console.log(`\n--- Debugging Assessment: ${assessmentId} ---\n`)

    // 1. Get Questions to verify Hint Metadata
    const { data: questions } = await supabase
        .from('questions')
        .select('id, question_text, question_metadata')
        .eq('assessment_id', assessmentId)
        .is('deleted_at', null)

    console.log(`Questions found: ${questions?.length}`)
    questions?.forEach(q => {
        console.log(`  [${q.id.substring(0, 8)}] "${q.question_text.substring(0, 30)}..."`)
        console.log(`     Data: JSON.stringify(q.question_metadata)`) // Debug raw
        const meta = q.question_metadata as any
        console.log(`     Hint: "${meta?.hint || 'MISSING'}"`)
    })

    // 2. Find Latest Attempt (across all users, just to find the one in screenshot)
    // Screenshot URL was .../attempt/58c932b-69e1-435a-9452-18de137adf6e...
    // Let's try to search by approximate ID or just list recent ones

    const { data: attempts } = await supabase
        .from('student_assessment_attempts')
        .select('*')
        .eq('assessment_id', assessmentId)
        .order('created_at', { ascending: false })
        .limit(3)

    console.log(`\nRecent Attempts:`)
    for (const attempt of (attempts || [])) {
        console.log(`\nAttempt [${attempt.id}] (Status: ${attempt.status}, Num: ${attempt.attempt_number})`)

        if (attempt.attempt_number > 1) {
            // Check Previous Attempt
            const { data: prevAttempt } = await supabase
                .from('student_assessment_attempts')
                .select('*')
                .eq('user_id', attempt.user_id)
                .eq('assessment_id', assessmentId)
                .eq('attempt_number', attempt.attempt_number - 1)
                .single()

            if (prevAttempt) {
                console.log(`  Previous Attempt [${prevAttempt.id}] Status: ${prevAttempt.status}`)

                // Check Answers
                const { data: answers } = await supabase.from('student_answers').select('*').eq('attempt_id', prevAttempt.id)
                console.log(`  Previous Answers:`)
                answers?.forEach(a => {
                    console.log(`    Q: ${a.question_id.substring(0, 8)} | Score: ${a.points_awarded} | IsCorrect: ${a.is_correct}`)
                })

                // Verify Logic
                const hintsShouldShow = answers?.filter(a => a.is_correct === false).length
                console.log(`  => Hints should show for ${hintsShouldShow} questions`)
            } else {
                console.log(`  Previous Attempt NOT FOUND`)
            }
        } else {
            console.log(`  (This is Attempt 1, no hints expected)`)
        }
    }
}

const ASSESSMENT_ID = '19c99cf1-af3a-4e78-9d75-3f64047f347d' // From screenshot URL
debugAssessment(ASSESSMENT_ID)
