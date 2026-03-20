
import { createAdminClient } from '../lib/supabase/server';

async function diagnose() {
    const attemptId = '1a56d663-32df-4485-997f-8ebf80dd4528';
    const supabase = createAdminClient();

    console.log(`Checking attempt: ${attemptId}`);

    const { data: attempt, error } = await supabase
        .from('student_assessment_attempts')
        .select(`
            user_id, 
            assessment_id, 
            assessments (
                title, 
                passing_score,
                modules (
                    courses (
                        id,
                        slug
                    )
                )
            )
        `)
        .eq('id', attemptId)
        .single();

    if (error) {
        console.error('Error fetching attempt:', error);
        return;
    }

    console.log('Attempt data:', JSON.stringify(attempt, null, 2));

    const assessment = Array.isArray(attempt?.assessments) ? attempt.assessments[0] : attempt?.assessments;
    console.log('Resolved assessment:', JSON.stringify(assessment, null, 2));

    const foundModule = Array.isArray(assessment?.modules) ? assessment.modules[0] : assessment?.modules;
    console.log('Resolved module:', JSON.stringify(foundModule, null, 2));

    const course = Array.isArray(foundModule?.courses) ? foundModule.courses[0] : foundModule?.courses;
    console.log('Resolved course:', JSON.stringify(course, null, 2));
}

diagnose();
