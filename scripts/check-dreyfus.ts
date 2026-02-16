
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Load env vars
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase credentials in .env.local');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkDreyfus() {
    console.log('--- Checking Dreyfus Stage Requirements ---');
    const { data: requirements, error: reqError } = await supabase
        .from('dreyfus_stage_requirements')
        .select('*')
        .order('required_courses', { ascending: true });

    if (reqError) {
        console.error('Error fetching requirements:', reqError);
    } else {
        // console.table(requirements);
        const proficientReq = requirements.find(r => r.stage === 'proficient');
        console.log('Proficient Requirements:', proficientReq);
        const expertReq = requirements.find(r => r.stage === 'expert');
        console.log('Expert Requirements:', expertReq);
    }

    console.log('\n--- Checking User Progression ---');
    // Find a user who is in 'proficient' stage
    const { data: progressions, error: progError } = await supabase
        .from('dreyfus_progression')
        .select('*')
        .eq('current_stage', 'proficient')
        .limit(5);

    if (progError) {
        console.error('Error fetching progressions:', progError);
    } else {
        if (progressions.length === 0) {
            console.log("No users found in 'proficient' stage. Checking any user to see structure.");
            const { data: anyUser } = await supabase.from('dreyfus_progression').select('*').limit(1);
            console.log(anyUser);
        } else {
            console.log(`Found ${progressions.length} proficient users.`);
            progressions.forEach(p => {
                console.log(`User ${p.user_id}:`);
                console.log(`  Current Stage: ${p.current_stage}`);
                console.log(`  Proficient Courses Completed: ${p.proficient_courses_completed}`);
                console.log(`  Proficient Assessments Passed: ${p.proficient_assessments_passed}`);
                console.log(`  Total Assessments Passed: ${p.total_assessments_passed}`);
            });
        }
    }
}

checkDreyfus();
