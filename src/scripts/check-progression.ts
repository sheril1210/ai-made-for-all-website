
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing environment variables');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkProgression() {
    console.log('--- Stage Requirements ---');
    const { data: reqs, error: reqsError } = await supabase
        .from('dreyfus_stage_requirements')
        .select('*')
        .order('stage');

    if (reqsError) {
        console.error('Error fetching reqs:', reqsError);
    } else {
        console.table(reqs.map(r => ({
            stage: r.stage,
            required_courses: r.required_courses,
            required_assessments: r.required_assessments,
            next_stage: r.next_stage
        })));
    }

    console.log('\n--- Recent Progression Records ---');
    const { data: progs, error: progsError } = await supabase
        .from('dreyfus_progression')
        .select('*')
        .order('updated_at', { ascending: false })
        .limit(5);

    if (progsError) {
        console.error('Error fetching progs:', progsError);
    } else {
        console.table(progs.map(p => ({
            user_id: p.user_id,
            current_stage: p.current_stage,
            beginner_c: p.beginner_courses_completed,
            intermediate_c: p.intermediate_courses_completed,
            beginner_a: p.beginner_assessments_passed,
            intermediate_a: p.intermediate_assessments_passed,
            total_a: p.total_assessments_passed,
            updated_at: p.updated_at
        })));
    }
}

checkProgression();
