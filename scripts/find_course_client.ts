
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Load env vars
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function findCourse() {
    console.log('--- Finding Course ---');
    const { data, error } = await supabase
        .from('courses')
        .select('id, title')
        .ilike('title', '%Fundamentals%');

    if (error) {
        console.error('Error fetching courses:', error);
    } else {
        console.log(`Found ${data.length} courses:`);
        const fs = require('fs');
        data.forEach(c => {
            console.log(`${c.title}: ${c.id}`);
            if (c.title.includes('Fundamentals of AI')) {
                fs.writeFileSync('scripts/course_id.txt', c.id);
            }
        });
    }
}

findCourse();
