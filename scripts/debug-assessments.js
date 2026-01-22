
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase environment variables');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkAssessments() {
    const courseSlug = 'fundamentals-of-ai';
    console.log(`Checking assessments for course: ${courseSlug}`);

    // 1. Get Course ID
    const { data: course, error: courseError } = await supabase
        .from('courses')
        .select('id, title')
        .eq('slug', courseSlug)
        .single();

    if (courseError || !course) {
        console.error('Course not found:', courseError);
        return;
    }

    console.log(`Found Course: ${course.title} (${course.id})`);

    // 2. Get Assessments
    const { data: assessments, error: assessError } = await supabase
        .from('assessments')
        .select('*')
        .eq('course_id', course.id);

    if (assessError) {
        console.error('Error fetching assessments:', assessError);
        return;
    }

    console.log(`Found ${assessments.length} assessments:`);
    assessments.forEach(a => {
        console.log(`- [${a.status}] ${a.title} (ID: ${a.id})`);
    });

    if (assessments.length === 0) {
        console.log('No assessments found for this course. This explains why the button is missing.');
    }
}

checkAssessments();
