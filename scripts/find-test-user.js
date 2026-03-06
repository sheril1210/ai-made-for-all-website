
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function findUsers() {
    console.log('Finding users with completed enrollments...');

    const { data: enrollments, error } = await supabase
        .from('enrollments')
        .select('user_id, course_id, status, courses(title, slug)')
        .eq('status', 'completed')
        .limit(10);

    if (error) {
        console.error('Error fetching enrollments:', error);
        return;
    }

    if (!enrollments || enrollments.length === 0) {
        console.log('No completed enrollments found.');
        return;
    }

    for (const en of enrollments) {
        // Check if assessments are passed
        const { data: assessments } = await supabase
            .from('assessments')
            .select('id')
            .eq('course_id', en.course_id) // Wait, assessments might be linked to modules
            .eq('status', 'published');

        // Let's use the simpler check: check if any assessments exist at all for the course via modules
        const { data: modules } = await supabase
            .from('modules')
            .select('id')
            .eq('course_id', en.course_id);

        const moduleIds = modules?.map(m => m.id) || [];
        const { data: assessmentsInModules } = await supabase
            .from('assessments')
            .select('id')
            .in('module_id', moduleIds)
            .eq('status', 'published');

        const totalAssessments = assessmentsInModules?.length || 0;

        const { data: passedAttempts } = await supabase
            .from('student_assessment_attempts')
            .select('assessment_id')
            .eq('user_id', en.user_id)
            .eq('passed', true)
            .in('assessment_id', assessmentsInModules?.map(a => a.id) || []);

        const passedCount = new Set(passedAttempts?.map(a => a.assessment_id) || []).size;

        console.log(`User: ${en.user_id}, Course: ${en.courses.slug}, Assessments: ${passedCount}/${totalAssessments}`);
    }
}

findUsers();
