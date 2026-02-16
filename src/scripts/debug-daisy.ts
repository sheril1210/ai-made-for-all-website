
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

async function run() {
    console.log('Searching for Daisy...');
    const { data: profile, error: pError } = await supabase
        .from('profiles')
        .select('*')
        .ilike('full_name', '%daisy%')
        .limit(1)
        .single();

    if (pError || !profile) {
        console.error('Daisy not found:', pError);
        return;
    }

    console.log('Profile found:', profile.id, profile.full_name, profile.email);

    const { data: progression, error: prError } = await supabase
        .from('dreyfus_progression')
        .select('*')
        .eq('user_id', profile.id)
        .single();

    if (prError) {
        console.error('Progression not found:', prError);
    } else {
        console.log('Progression:', progression);
    }

    const { data: reqs, error: rError } = await supabase
        .from('dreyfus_stage_requirements')
        .select('*')
        .order('stage');

    console.log('Requirements:');
    console.table(reqs);

    const { data: attempts, error: aError } = await supabase
        .from('student_assessment_attempts')
        .select('id, assessment_id, passed, created_at')
        .eq('user_id', profile.id)
        .eq('passed', true);

    console.log('Passed Assessments:', attempts?.length);
    if (attempts) {
        console.table(attempts);
    }
}

run();
