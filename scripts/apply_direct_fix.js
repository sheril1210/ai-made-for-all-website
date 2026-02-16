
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
                env[k] = rest.join('=').trim().replace(/^"|"$/g, '');
            }
        });
    }
}

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function applyFix() {
    console.log("1. Correcting Stage Requirements...");
    // Use upsert with onConflict if supported, or just update individual rows
    const stages = [
        { stage: 'beginner', required_courses: 1, required_assessments: 2, next_stage: 'intermediate' },
        { stage: 'intermediate', required_courses: 2, required_assessments: 4, next_stage: 'competent' },
        { stage: 'competent', required_courses: 2, required_assessments: 6, next_stage: 'proficient' },
        { stage: 'proficient', required_courses: 3, required_assessments: 8, next_stage: 'expert' },
        { stage: 'expert', required_courses: 4, required_assessments: 10, next_stage: null }
    ];

    for (const s of stages) {
        const { error } = await supabase
            .from('dreyfus_stage_requirements')
            .upsert(s, { onConflict: 'stage' });
        if (error) console.error(`Error updating stage ${s.stage}:`, error.message);
    }

    console.log("2. Manually recalculating counts for Daisy...");
    const daisyId = '72174037-b738-45d5-9fd9-9fd3ad8a2fe2';

    // Courses
    const { data: courses } = await supabase.from('enrollments').select('courses(dreyfus_stage)').eq('user_id', daisyId).eq('status', 'completed');
    const courseCounts = courses.reduce((acc, curr) => {
        const stage = curr.courses?.dreyfus_stage;
        if (stage) acc[stage] = (acc[stage] || 0) + 1;
        return acc;
    }, { beginner: 0, intermediate: 0, competent: 0, proficient: 0, expert: 0 });

    // Assessments
    const { data: assesses } = await supabase.from('student_assessment_attempts')
        .select(`assessment_id, assessments(modules(courses(dreyfus_stage)))`)
        .eq('user_id', daisyId).eq('passed', true);

    const assessCounts = assesses.reduce((acc, curr) => {
        const stage = curr.assessments?.modules?.courses?.dreyfus_stage;
        if (stage) acc[stage] = (acc[stage] || 0) + 1;
        return acc;
    }, { beginner: 0, intermediate: 0, competent: 0, proficient: 0, expert: 0 });

    console.log("New Counts:", { courses: courseCounts, assessments: assessCounts });

    const { error: updateError } = await supabase.from('dreyfus_progression').update({
        beginner_courses_completed: courseCounts.beginner,
        intermediate_courses_completed: courseCounts.intermediate,
        competent_courses_completed: courseCounts.competent,
        proficient_courses_completed: courseCounts.proficient,
        expert_courses_completed: courseCounts.expert,
        beginner_assessments_passed: assessCounts.beginner,
        intermediate_assessments_passed: assessCounts.intermediate,
        competent_assessments_passed: assessCounts.competent,
        proficient_assessments_passed: assessCounts.proficient,
        expert_assessments_passed: assessCounts.expert,
        total_assessments_passed: Object.values(assessCounts).reduce((a, b) => a + b, 0),
        updated_at: new Date().toISOString()
    }).eq('user_id', daisyId);

    if (updateError) console.error("Error updating Daisy:", updateError.message);
    else console.log("Daisy's progression updated successfully.");
}

applyFix();
