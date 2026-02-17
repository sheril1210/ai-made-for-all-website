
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

async function forcePass() {
    const userId = '77a890a2-73a5-4efd-bd09-45bf159ba52f';
    const courseId = '429724f9-48e2-4b26-80b5-0f393afb3f1a';

    console.log(`Force passing for ${userId}...`);

    // 1. Get modules
    const { data: modules } = await supabase.from('modules').select('id').eq('course_id', courseId);
    if (!modules) return;

    // 2. Get assessments
    const { data: assessments } = await supabase
        .from('assessments')
        .select('id')
        .in('module_id', modules.map(m => m.id))
        .eq('status', 'published')
        .is('deleted_at', null);

    if (!assessments) {
        console.log('No assessments.');
        return;
    }

    // 3. Clear attempts
    await supabase.from('student_assessment_attempts')
        .delete()
        .eq('user_id', userId)
        .in('assessment_id', assessments.map(a => a.id));

    // 4. Pass assessments
    for (const a of assessments) {
        const { error: insertError } = await supabase.from('student_assessment_attempts').insert({
            user_id: userId,
            assessment_id: a.id,
            attempt_number: 1,
            status: 'graded',
            score: 100,
            passed: true,
            started_at: new Date().toISOString(),
            submitted_at: new Date().toISOString(),
        });
        if (insertError) console.error(`Error passing assessment ${a.id}:`, insertError);
        else console.log(`Passed assessment ${a.id}`);
    }
    console.log(`Passed ${assessments.length} assessments.`);

    // 5. Complete modules
    for (const mod of modules) {
        const { data: existing } = await supabase
            .from('module_progress')
            .select('id')
            .eq('user_id', userId)
            .eq('module_id', mod.id)
            .single();

        if (existing) {
            await supabase.from('module_progress').update({
                status: 'completed',
                progress_percentage: 100,
                completed_at: new Date().toISOString(),
                supplementary_viewed: true,
                updated_at: new Date().toISOString()
            }).eq('id', existing.id);
        } else {
            await supabase.from('module_progress').insert({
                user_id: userId,
                module_id: mod.id,
                course_id: courseId, // Ensure course_id is included
                status: 'completed',
                progress_percentage: 100,
                completed_at: new Date().toISOString(),
                supplementary_viewed: true,
                updated_at: new Date().toISOString()
            });
        }
    }
    console.log(`Completed ${modules.length} modules.`);
}

forcePass().catch(console.error);
