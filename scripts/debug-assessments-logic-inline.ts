
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

const envPath = path.resolve(__dirname, '../.env');
const envLocalPath = path.resolve(__dirname, '../.env.local');
dotenv.config({ path: envPath });
dotenv.config({ path: envLocalPath });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) process.exit(1);

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkInline() {
    const userId = '77a890a2-73a5-4efd-bd09-45bf159ba52f';
    const courseId = '429724f9-48e2-4b26-80b5-0f393afb3f1a';

    console.log(`Checking assessments logic INLINE for ${userId}...`);

    // 1. Get modules
    const { data: modules } = await supabase.from('modules').select('id').eq('course_id', courseId).is('deleted_at', null);
    const moduleIds = modules?.map(m => m.id) || [];
    console.log(`Modules found: ${moduleIds.length}`);

    // 2. Get Assessments
    const { data: assessments } = await supabase
        .from('assessments')
        .select('*')
        .in('module_id', moduleIds)
        .eq('status', 'published') // This is the key filter!
        .is('deleted_at', null);

    console.log(`Published Assessments in Course: ${assessments?.length}`);
    assessments?.forEach(a => console.log(` - [${a.id}] ${a.title} (Status: ${a.status})`));

    if (!assessments || assessments.length === 0) {
        console.log('No assessments required.');
        return;
    }

    const assessmentIds = assessments.map(a => a.id);

    // 3. Get passed attempts
    const { data: passedAttempts } = await supabase
        .from('student_assessment_attempts')
        .select('*')
        .eq('user_id', userId)
        .in('assessment_id', assessmentIds)
        .eq('passed', true) // This matches the code
        .is('deleted_at', null);

    console.log(`Passed Attempts: ${passedAttempts?.length}`);
    passedAttempts?.forEach(a => console.log(` - Attempt [${a.id}] for assessment [${a.assessment_id}] (Score: ${a.score})`));

    const uniquePassed = new Set(passedAttempts?.map(a => a.assessment_id));
    console.log(`Unique Passed: ${uniquePassed.size} / ${assessments.length}`);

    if (uniquePassed.size === assessments.length) {
        console.log('SUCCESS: All assessments passed.');
    } else {
        console.log('FAILURE: Missing passed assessments.');
    }
}

checkInline().catch(console.error);
