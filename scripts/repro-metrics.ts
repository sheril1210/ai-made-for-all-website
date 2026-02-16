
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Load env vars
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Mock the service functions since we can't easily import the module due to alias resolution in tsx without config
// We will copy the logic of getProgressionMetrics EXACTLY as it appears in dreyfus-service.ts

async function getUserDreyfusProgression(userId: string) {
    const { data } = await supabase.from('dreyfus_progression').select('*').eq('user_id', userId).single();
    return data;
}

async function getStageRequirements(stage: string) {
    const { data } = await supabase.from('dreyfus_stage_requirements').select('*').eq('stage', stage).single();
    return data;
}

async function getProgressionMetrics(userId: string) {
    const progression = await getUserDreyfusProgression(userId);
    if (!progression) return null;

    console.log('Progression:', progression);

    const currentRequirements = await getStageRequirements(progression.current_stage);
    console.log('Current Requirements:', currentRequirements);

    if (!currentRequirements) return null;

    if (!currentRequirements.next_stage) {
        console.log("No next stage (Expert)");
        // Expert logic override
        return { msg: "Expert" };
    }

    let coursesCompleted = 0;
    let assessmentsPassed = 0;

    switch (progression.current_stage) {
        case 'beginner':
            coursesCompleted = progression.beginner_courses_completed;
            assessmentsPassed = progression.beginner_assessments_passed;
            break;
        case 'intermediate':
            coursesCompleted = progression.intermediate_courses_completed;
            assessmentsPassed = progression.intermediate_assessments_passed;
            break;
        case 'competent':
            coursesCompleted = progression.competent_courses_completed;
            assessmentsPassed = progression.competent_assessments_passed;
            break;
        case 'proficient':
            coursesCompleted = progression.proficient_courses_completed;
            assessmentsPassed = progression.proficient_assessments_passed;
            break;
        case 'expert':
            // This case shouldn't be hit if next_stage is null for expert, but if it was:
            coursesCompleted = progression.expert_courses_completed;
            assessmentsPassed = progression.expert_assessments_passed;
            break;
    }

    console.log(`Stage: ${progression.current_stage}`);
    console.log(`Courses Completed Var: ${coursesCompleted}`);
    console.log(`Assessments Passed Var: ${assessmentsPassed}`);
    console.log(`Courses Needed: ${currentRequirements.required_courses}`);
    console.log(`Assessments Needed: ${currentRequirements.required_assessments}`);

    return {
        coursesCompleted,
        assessmentsPassed,
        coursesNeeded: currentRequirements.required_courses,
        assessmentsNeeded: currentRequirements.required_assessments
    };
}

// User ID from previous debug
const userId = '72174037-b738-45d5-9fd9-9fd3ad8a2fe2';

getProgressionMetrics(userId).then(res => console.log('Result:', res));
