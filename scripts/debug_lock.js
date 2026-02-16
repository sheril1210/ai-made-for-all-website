
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

async function check() {
    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );

    console.log('--- USER PROGRESSION ---');
    const { data: progression, error: pError } = await supabase.from('dreyfus_progression').select('*');
    if (pError) console.error('Progression Error:', pError.message);
    else console.table(progression);

    console.log('--- STAGE REQUIREMENTS ---');
    const { data: reqs, error: rError } = await supabase.from('dreyfus_stage_requirements').select('*').order('stage');
    if (rError) console.error('Requirements Error:', rError.message);
    else console.table(reqs);

    console.log('--- ENROLLMENTS ---');
    const { data: enrollments, error: eError } = await supabase.from('enrollments').select('*, courses(title, dreyfus_stage)');
    if (eError) console.error('Enrollments Error:', eError.message);
    else console.table(enrollments?.map(e => ({
        course: e.courses.title,
        stage: e.courses.dreyfus_stage,
        status: e.status,
        progress: e.progress_percentage
    })));

    console.log('--- ASSESSMENT ATTEMPTS ---');
    const { data: attempts, error: aError } = await supabase.from('student_assessment_attempts').select('*, assessments(title)');
    if (aError) console.error('Attempts Error:', aError.message);
    else console.table(attempts?.map(a => ({
        assessment: a.assessments.title,
        passed: a.passed,
        status: a.status
    })));
}

check().catch(console.error);
