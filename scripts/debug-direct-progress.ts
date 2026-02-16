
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

async function checkDirectProgress() {
    const userId = '637ec748-dfa7-45f7-8154-8f0aa969249e'; // manoj
    console.log(`Checking progress for user ID: ${userId}`);

    // 1. Check Module Progress
    const { data: progress, error: progError } = await supabase
        .from('module_progress')
        .select('module_id, status, progress_percentage, modules(title, course_id)')
        .eq('user_id', userId);

    if (progError) {
        console.error('Error fetching module_progress:', progError);
    } else {
        console.log(`Found ${progress?.length} module progress records.`);
        progress?.forEach(p => {
            console.log(`- Module: ${(p.modules as any)?.title} (Course: ${(p.modules as any)?.course_id})`);
            console.log(`  Status: ${p.status}, Progress: ${p.progress_percentage}%`);
        });
    }

    // 2. Check Assessment Attempts
    const { data: attempts, error: attError } = await supabase
        .from('student_assessment_attempts')
        .select('assessment_id, passed, score, assessments(title, module_id)')
        .eq('user_id', userId);

    if (attError) {
        console.error('Error fetching assessment attempts:', attError);
    } else {
        console.log(`Found ${attempts?.length} assessment attempts.`);
        attempts?.forEach(a => {
            console.log(`- Assessment: ${(a.assessments as any)?.title}`);
            console.log(`  Passed: ${a.passed}, Score: ${a.score}`);
        });
    }
}

checkDirectProgress().catch(console.error);
