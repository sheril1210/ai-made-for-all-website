
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase environment variables');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function debugLatestAttempt() {
    console.log('Fetching latest assessment attempt...');

    // 1. Get latest attempt
    const { data: attempts, error: attemptError } = await supabase
        .from('student_assessment_attempts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1);

    if (attemptError || !attempts || attempts.length === 0) {
        console.error('Error fetching attempt:', attemptError);
        return;
    }

    const attempt = attempts[0];
    console.log(`Latest Attempt ID: ${attempt.id}`);
    console.log(`Assessment ID: ${attempt.assessment_id}`);
    console.log(`User ID: ${attempt.user_id}`);
    console.log(`Score: ${attempt.score}`);
    console.log(`Passed: ${attempt.passed}`);

    // 2. Get Questions
    console.log('\nFetching Questions...');
    const { data: questions, error: questionsError } = await supabase
        .from('questions')
        .select('*')
        .eq('assessment_id', attempt.assessment_id);

    if (questionsError) {
        console.error('Error fetching questions:', questionsError);
        return;
    }

    // 3. Get Answers
    console.log('Fetching Answers...');
    const { data: answers, error: answersError } = await supabase
        .from('student_answers')
        .select('*')
        .eq('attempt_id', attempt.id);

    if (answersError) {
        console.error('Error fetching answers:', answersError);
        return;
    }

    // 4. Compare
    console.log('\n--- COMPARISON ANALYSIS ---');

    questions.forEach(q => {
        const answer = answers.find(a => a.question_id === q.id);
        console.log(`\nQuestion ID: ${q.id}`);
        console.log(`Type: ${q.question_type}`);
        console.log(`Text: ${q.question_text}`);

        if (q.question_type === 'mcq') {
            const metadata = q.question_metadata;
            console.log(`Correct Answer (Metadata):`, JSON.stringify(metadata?.correctAnswer));
            console.log(`Review Explanation:`, metadata?.explanation);
        }

        if (answer) {
            console.log(`Student Answer Metadata:`, JSON.stringify(answer.answer_metadata));
            console.log(`Student Answer Text:`, JSON.stringify(answer.answer_text));
            console.log(`Is Correct (DB): ${answer.is_correct}`);
        } else {
            console.log('NO ANSWER FOUND');
        }
    });

}

debugLatestAttempt();
