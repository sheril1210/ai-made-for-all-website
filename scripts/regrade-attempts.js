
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

const normalize = (val) => String(val || '').trim().toLowerCase();

async function regradeAnswers() {
    console.log('Starting re-grading process...');

    // 1. Fetch ungraded MCQ answers (is_correct IS NULL)
    // We join with questions to ensure it's MCQ
    const { data: answers, error: answersError } = await supabase
        .from('student_answers')
        .select(`
            id,
            attempt_id,
            question_id,
            answer_metadata,
            is_correct,
            points_awarded,
            questions (
                id,
                question_type,
                question_metadata,
                points
            )
        `)
        .is('is_correct', null)
        .not('questions', 'is', null);

    if (answersError) {
        console.error('Error fetching answers:', answersError);
        return;
    }

    // Filter strictly for MCQ in code as well (though query joined, we want to be safe)
    // Note: Supabase join returns array if not 1:1, but question_id is FK so it's object or null.
    // However, inner join filter in Supabase JS is tricky.
    // We'll filter in JS.

    const mcqAnswers = answers.filter(a => a.questions && a.questions.question_type === 'mcq');

    console.log(`Found ${mcqAnswers.length} potential ungraded MCQ answers.`);

    let updatedCount = 0;
    const distinctAttemptIds = new Set();

    for (const answer of mcqAnswers) {
        const question = answer.questions;
        const metadata = question.question_metadata;
        const correctAnswer = metadata?.correctAnswer;

        // Handle different structure of answer_metadata
        let selectedOption = answer.answer_metadata;
        if (typeof selectedOption === 'object' && selectedOption !== null && selectedOption.selectedOption) {
            selectedOption = selectedOption.selectedOption;
        }

        console.log(`Checking Answer ID ${answer.id}: Selected '${selectedOption}' vs Correct '${correctAnswer}'`);

        let isCorrect = false;
        let points = 0;

        if (correctAnswer && normalize(selectedOption) === normalize(correctAnswer)) {
            isCorrect = true;
            points = question.points || 1;
        } else if (correctAnswer && selectedOption === correctAnswer) {
            isCorrect = true;
            points = question.points || 1;
        }

        // Only update if we have a determination (true or false). 
        // We assume initialized as false in a fresh grading, so we set it now.

        const { error: updateError } = await supabase
            .from('student_answers')
            .update({
                is_correct: isCorrect,
                points_awarded: points,
                graded_at: new Date().toISOString()
            })
            .eq('id', answer.id);

        if (updateError) {
            console.error(`Failed to update answer ${answer.id}:`, updateError);
        } else {
            console.log(`-> Updated: is_correct=${isCorrect}, points=${points}`);
            updatedCount++;
            distinctAttemptIds.add(answer.attempt_id);
        }
    }

    console.log(`Updated ${updatedCount} answers.`);

    // 2. Recalculate Attempt Scores
    console.log(`Recalculating scores for ${distinctAttemptIds.size} attempts...`);

    for (const attemptId of distinctAttemptIds) {
        // Fetch all answers for attempt to sum score
        const { data: attemptAnswers, error: fetchError } = await supabase
            .from('student_answers')
            .select('points_awarded')
            .eq('attempt_id', attemptId);

        if (fetchError) continue;

        const totalScore = attemptAnswers.reduce((sum, a) => sum + (a.points_awarded || 0), 0);

        // Fetch total possible points
        // Get assessment ID from attempt to get questions
        const { data: attempt } = await supabase.from('student_assessment_attempts').select('assessment_id').eq('id', attemptId).single();

        if (!attempt) continue;

        const { data: questions } = await supabase.from('questions').select('points').eq('assessment_id', attempt.assessment_id);
        const totalPossible = questions?.reduce((sum, q) => sum + (q.points || 0), 0) || 0;

        const scorePercentage = totalPossible > 0 ? Math.round((totalScore / totalPossible) * 100) : 0;

        // Get passing score
        const { data: assessment } = await supabase.from('assessments').select('passing_score').eq('id', attempt.assessment_id).single();
        const passed = scorePercentage >= (assessment?.passing_score || 0);

        // Update Attempt
        await supabase
            .from('student_assessment_attempts')
            .update({
                score: scorePercentage,
                passed: passed,
                status: 'graded' // Ensure status is graded
            })
            .eq('id', attemptId);

        console.log(`-> Attempt ${attemptId}: Score=${scorePercentage}%, Passed=${passed}`);
    }

    console.log('Re-grading complete.');
}

regradeAnswers();
