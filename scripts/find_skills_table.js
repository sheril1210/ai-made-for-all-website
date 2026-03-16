
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function findSkillTables() {
    const guesses = ['skills', 'course_skills', 'user_skills', 'professional_skills'];
    for (const table of guesses) {
        const { data, error } = await supabase.from(table).select('*').limit(1);
        if (!error) {
            console.log(`Table "${table}" EXISTS`);
        } else {
            console.log(`Table "${table}" status: ${error.code} (${error.message})`);
        }
    }
}

findSkillTables();
