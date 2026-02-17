
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

const envPath = path.resolve(__dirname, '../.env');
const envLocalPath = path.resolve(__dirname, '../.env.local');
dotenv.config({ path: envPath });
dotenv.config({ path: envLocalPath });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) process.exit(1);

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkUserProgress() {
    const nameToSearch = 'manoj';
    const { data: users } = await supabase
        .from('profiles')
        .select('id, full_name')
        .ilike('full_name', `%${nameToSearch}%`);

    if (!users?.length) {
        console.log('User manoj not found.');
        return;
    }
    const user = users[0];
    console.log(`Checking progress for ${user.full_name} (${user.id})`);

    // 1. Get enrollments
    const { data: enrollments } = await supabase
        .from('enrollments')
        .select('course_id, courses(title)')
        .eq('user_id', user.id);

    if (!enrollments?.length) {
        console.log('No enrollments found.');
        return;
    }

    for (const enrollment of enrollments) {
        const courseId = enrollment.course_id;
        const courseTitle = (enrollment.courses as any)?.title;
        console.log(`\nCourse: ${courseTitle} (${courseId})`);

        // 2. Check modules
        const { data: modules } = await supabase.from('modules').select('id, title').eq('course_id', courseId);
        const moduleIds = modules?.map(m => m.id) || [];
        console.log(`- Total Modules: ${modules?.length}`);

        // 3. Check module progress
        const { data: progress } = await supabase
            .from('module_progress')
            .select('module_id, status, progress_percentage')
            .eq('user_id', user.id)
            .in('module_id', moduleIds);

        const completedModules = progress?.filter(p => p.status === 'completed' && p.progress_percentage === 100).length || 0;
        console.log(`- Completed Modules: ${completedModules}/${modules?.length}`);
        progress?.forEach(p => {
            const m = modules?.find(mod => mod.id === p.module_id);
            console.log(`  - ${m?.title}: ${p.status} (${p.progress_percentage}%)`);
        });

        // 4. Check assessments
        const { data: assessments } = await supabase
            .from('assessments')
            .select('id, title')
            .in('module_id', moduleIds);

        console.log(`- Total Assessments: ${assessments?.length}`);

        // 5. Check assessment attempts
        const { data: attempts } = await supabase
            .from('student_assessment_attempts')
            .select('assessment_id, passed, score')
            .eq('user_id', user.id)
            .in('assessment_id', assessments?.map(a => a.id) || []);

        const passedAssessments = attempts?.filter(a => a.passed).length || 0;
        console.log(`- Passed Assessments: ${passedAssessments}/${assessments?.length}`);
        attempts?.forEach(a => {
            const ast = assessments?.find(as => as.id === a.assessment_id);
            console.log(`  - ${ast?.title}: ${a.passed ? 'PASSED' : 'FAILED'} (Score: ${a.score})`);
        });
    }
}

checkUserProgress().catch(console.error);
