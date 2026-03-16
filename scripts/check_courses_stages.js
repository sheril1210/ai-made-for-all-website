
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function checkCourses() {
    const { data, error } = await supabase
        .from('courses')
        .select('id, title, dreyfus_stage, status');
    
    if (error) {
        fs.writeFileSync('scripts/courses_check.json', JSON.stringify({ error: error }, null, 2));
    } else {
        fs.writeFileSync('scripts/courses_check.json', JSON.stringify({ data: data }, null, 2));
    }
}

checkCourses();
