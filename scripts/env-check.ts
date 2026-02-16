
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

// global fetch for verification step
// const fetch = global.fetch; 

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
    const certNum = 'AIFA-2026-E69D69C8';
    console.log(`Updating course title for: ${certNum}`);

    const timestamp = Date.now();
    const { error } = await supabase
        .from('certificates')
        .update({ course_title: 'ENV CHECK ' + timestamp })
        .eq('certificate_number', certNum);

    if (error) {
        console.error('Update Error:', error);
        return;
    }
    console.log('Update success.');

    // Now fetch via API
    console.log('Fetching via API...');
    try {
        const res = await fetch("http://localhost:3000/api/certificates/verify?number=" + certNum);
        const json = await res.json();
        console.log('API Response:', JSON.stringify(json, null, 2));

        const apiTitle = json.certificate?.courseTitle;
        console.log('API Title:', apiTitle);

        if (apiTitle && apiTitle.includes(timestamp.toString())) {
            console.log('MATCH: API matches DB update.');
        } else {
            console.log('MISMATCH: API does NOT match DB update.');
        }
    } catch (e) {
        console.error('API Fetch Error:', e);
    }
}

main();
