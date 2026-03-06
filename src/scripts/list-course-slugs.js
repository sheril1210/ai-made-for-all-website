
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function listCourses() {
    const { data: courses, error } = await supabase.from('courses').select('id, title, slug, dreyfus_stage');
    if (error) {
        console.error('Error fetching courses:', error);
        return;
    }
    console.log('Courses:');
    courses.forEach(c => {
        console.log(`- ${c.title} (slug: ${c.slug}, stage: ${c.dreyfus_stage})`);
    });
}

listCourses();
