
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load env vars
const env = {};
const envFiles = ['.env.local', '.env'];
for (const f of envFiles) {
    const p = path.resolve(process.cwd(), f);
    if (fs.existsSync(p)) {
        const lines = fs.readFileSync(p, 'utf8').split('\n');
        lines.forEach(line => {
            const [key, ...rest] = line.split('=');
            if (key && rest.length > 0) {
                const k = key.trim();
                if (!env[k]) {
                    env[k] = rest.join('=').trim().replace(/^"|"$/g, '');
                }
            }
        });
    }
}

// Mock the Supabase client used in the service
// We need to point to the actual service logic but use our credentials.
// Since we can't easily import from src/lib/services/dreyfus-service because of ES modules/Typescript,
// I'll just COPY the getProgressionMetrics logic here to see if it has a bug I'm missing.

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function testMetrics() {
    const userId = '72174037-b738-45d5-9fd9-9fd3ad8a2fe2'; // Daisy
    console.log("Testing metrics for Daisy...");

    // 1. getUserDreyfusProgression mock
    const { data: progression } = await supabase.from('dreyfus_progression').select('*').eq('user_id', userId).single();
    console.log("Progression:", JSON.stringify(progression, null, 2));

    // 2. getStageRequirements mock
    const { data: currentRequirements } = await supabase.from('dreyfus_stage_requirements').select('*').eq('stage', progression.current_stage).single();
    console.log("Requirements:", JSON.stringify(currentRequirements, null, 2));

    // 3. Logic from getProgressionMetrics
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
    }

    console.log(`Calculated: coursesCompleted=${coursesCompleted}, assessmentsPassed=${assessmentsPassed}`);

    const coursesNeeded = currentRequirements.required_courses;
    const assessmentsNeeded = currentRequirements.required_assessments;
    console.log(`Needed: coursesNeeded=${coursesNeeded}, assessmentsNeeded=${assessmentsNeeded}`);
}

testMetrics();
