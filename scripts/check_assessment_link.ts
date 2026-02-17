
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function check() {
    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    console.log('--- USER ASSESSMENT ATTEMPTS (Passed) ---');
    const { data: attempts } = await supabase
        .from('student_assessment_attempts')
        .select('user_id, assessment_id, passed, assessments(module_id)')
        .eq('passed', true);
    console.table(attempts?.map(a => ({
        user_id: a.user_id,
        assessment_id: a.assessment_id,
        module_id: (a.assessments as any)?.module_id
    })));

    console.log('--- MODULE PROGRESS FOR THOSE MODULES ---');
    if (attempts && attempts.length > 0) {
        const moduleIds = attempts.map(a => (a.assessments as any)?.module_id).filter(Boolean);
        const { data: progress } = await supabase
            .from('module_progress')
            .select('user_id, module_id, status')
            .in('module_id', moduleIds);
        console.table(progress);
    }

    console.log('--- ENROLLMENTS FOR THOSE USERS ---');
    const userIds = attempts?.map(a => a.user_id).filter(Boolean);
    if (userIds && userIds.length > 0) {
        const { data: enrollments } = await supabase
            .from('enrollments')
            .select('user_id, course_id, status, progress_percentage')
            .in('user_id', userIds);
        console.table(enrollments);
    }
}

check();
