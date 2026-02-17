
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI";

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function run() {
    console.log('Searching for Daisy...');
    const { data: profile, error: pError } = await supabase
        .from('profiles')
        .select('id, full_name')
        .ilike('full_name', '%daisy%')
        .single();

    if (pError || !profile) {
        console.error('Daisy not found:', pError);
        return;
    }

    console.log(`Found: ${profile.full_name} (${profile.id})`);

    const { data: progression, error: prError } = await supabase
        .from('dreyfus_progression')
        .select('*')
        .eq('user_id', profile.id)
        .single();

    if (prError) {
        console.error('Progression not found:', prError);
    } else {
        console.log('--- Final Progression State ---');
        console.log('Current Stage:', progression.current_stage);
        console.log('Beginner Courses:', progression.beginner_courses_completed);
        console.log('Beginner Assessments:', progression.beginner_assessments_passed);
        console.log('Intermediate Courses:', progression.intermediate_courses_completed);
        console.log('Intermediate Assessments:', progression.intermediate_assessments_passed);
        console.log('Total Assessments:', progression.total_assessments_passed);
        console.log('-------------------------------');
    }
}

run();
