
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

const envPath = path.resolve(__dirname, '../.env');
const envLocalPath = path.resolve(__dirname, '../.env.local');
dotenv.config({ path: envPath });
dotenv.config({ path: envLocalPath });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function fixUser() {
    const userId = '77a890a2-73a5-4efd-bd09-45bf159ba52f';
    const email = 'saranya@example.com';
    console.log(`Fixing user ${userId} (${email})...`);
    console.log(`URL: ${supabaseUrl?.substring(0, 20)}...`);

    // 1. Check connection/table with a select
    const { data: checkTable, error: tableError } = await supabase.from('notifications').select('id').limit(1);
    if (tableError) {
        console.error('Check Table Failed:', tableError);
        return;
    }
    console.log('Table accessible.');

    // 2. Check Auth User
    const { data: authUser, error: authError } = await supabase.auth.admin.getUserById(userId);
    if (authError || !authUser.user) {
        console.log('Auth user missing. Creating...');
        const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
            email: email,
            id: userId,
            password: 'Password123!',
            email_confirm: true
        });
        if (createError) {
            // If error is "user already exists", fine.
            console.error('Create User Error:', createError);
        } else {
            console.log('User created:', newUser.user?.id);
        }
    } else {
        console.log('Auth user exists.');
    }

    // 3. Force Pass Assessments (Copy from force-pass-robust)
    const courseId = '429724f9-48e2-4b26-80b5-0f393afb3f1a';
    const { data: modules } = await supabase.from('modules').select('id').eq('course_id', courseId).is('deleted_at', null);

    if (modules) {
        // Assessment attempts
        const { data: assessments } = await supabase.from('assessments').select('id').in('module_id', modules.map(m => m.id)).eq('status', 'published').is('deleted_at', null);

        if (assessments && assessments.length > 0) {
            // First delete existing attempts (if any, now that auth user exists?)
            await supabase.from('student_assessment_attempts').delete().eq('user_id', userId).in('assessment_id', assessments.map(a => a.id));

            for (const a of assessments) {
                const { error: insErr } = await supabase.from('student_assessment_attempts').insert({
                    user_id: userId,
                    assessment_id: a.id,
                    attempt_number: 1,
                    status: 'graded',
                    score: 100,
                    passed: true,
                    started_at: new Date().toISOString(),
                    submitted_at: new Date().toISOString(),
                });
                if (insErr) console.error(`Error passing ${a.id}:`, insErr);
                else console.log(`Passed ${a.id}`);
            }
        }
    }

    console.log('Fix complete. Now run verifiction.');
}

fixUser().catch(console.error);
