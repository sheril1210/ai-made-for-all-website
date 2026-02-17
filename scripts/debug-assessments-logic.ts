
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { checkCourseAssessmentsPassed } from '@/lib/db/assessments';

const envPath = path.resolve(__dirname, '../.env');
const envLocalPath = path.resolve(__dirname, '../.env.local');
dotenv.config({ path: envPath });
dotenv.config({ path: envLocalPath });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) process.exit(1);

// We need to mock the client passed to the function or use the global one if it supports it.
// The function takes a client.
const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
    const userId = '77a890a2-73a5-4efd-bd09-45bf159ba52f';
    const courseId = '429724f9-48e2-4b26-80b5-0f393afb3f1a';

    console.log(`Checking assessments for ${userId} in course ${courseId}...`);

    const result = await checkCourseAssessmentsPassed(courseId, userId, supabase);
    console.log('Result:', result);

    // Manual verification check
    const { data: attempts } = await supabase
        .from('student_assessment_attempts')
        .select('*')
        .eq('user_id', userId);
    console.log('Attempts in DB:', attempts?.length);
    attempts?.forEach(a => console.log(`- Assessment: ${a.assessment_id}, Passed: ${a.passed}, Status: ${a.status}`));

    const { data: assessments } = await supabase
        .from('assessments')
        .select('*')
    // .eq('course_id', courseId) // Assessments don't have course_id directly usually, linked via module
    // We need to find modules first

    const { data: modules } = await supabase.from('modules').select('id').eq('course_id', courseId);
    const modIds = modules?.map(m => m.id) || [];

    const { data: courseAssessments } = await supabase
        .from('assessments')
        .select('*')
        .in('module_id', modIds);

    console.log('Assessments in Course:', courseAssessments?.length);
    courseAssessments?.forEach(a => console.log(`- ID: ${a.id}, Status: ${a.status}, Deleted: ${a.deleted_at}`));

}

check().catch(console.error);
