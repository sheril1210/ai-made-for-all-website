
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function check() {
    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    console.log('--- COURSES ---');
    const { data: courses } = await supabase.from('courses').select('id, title, slug, dreyfus_stage, status');
    console.table(courses);

    console.log('--- PREREQUISITES ---');
    const { data: prereqs } = await supabase.from('course_prerequisites').select('*');
    console.table(prereqs);

    console.log('--- STAGE REQUIREMENTS ---');
    const { data: reqs } = await supabase.from('dreyfus_stage_requirements').select('*').order('stage');
    console.table(reqs);

    // Find a user who might be the one reporting the issue 
    // (Assuming there's only one or few active users in dev)
    const { data: progressions } = await supabase.from('dreyfus_progression').select('*');
    console.log('--- USER PROGRESSIONS ---');
    console.table(progressions);
}

check();
