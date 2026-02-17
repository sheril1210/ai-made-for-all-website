
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function run() {
    console.log('Update Requirements...');
    const requirements = [
        { stage: 'beginner', required_courses: 1, required_assessments: 2, next_stage: 'intermediate' },
        { stage: 'intermediate', required_courses: 2, required_assessments: 4, next_stage: 'competent' },
        { stage: 'competent', required_courses: 2, required_assessments: 6, next_stage: 'proficient' },
        { stage: 'proficient', required_courses: 3, required_assessments: 8, next_stage: 'expert' },
        { stage: 'expert', required_courses: 4, required_assessments: 10, next_stage: null }
    ];

    for (const req of requirements) {
        const { error } = await supabase
            .from('dreyfus_stage_requirements')
            .upsert(req, { onConflict: 'stage' });

        if (error) {
            console.error(`Error updating ${req.stage}:`, error.message);
        } else {
            console.log(`Updated ${req.stage}`);
        }
    }
}

run();
