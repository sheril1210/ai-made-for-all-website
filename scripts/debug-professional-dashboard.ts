
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Load env vars
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function debug() {
    console.log('--- Debugging Professional Dashboard Data ---');

    // 1. Find a user with completed courses
    console.log('Finding a professional user...');
    const { data: enrollments, error: enrollError } = await supabase
        .from('enrollments')
        .select(`
            user_id,
            status,
            courses (
                title,
                slug
            )
        `)
        .eq('status', 'completed')
        .limit(5);

    if (enrollError) {
        console.error('Error finding enrollments:', enrollError);
        return;
    }

    if (!enrollments || enrollments.length === 0) {
        console.log('No completed enrollments found.');
        return;
    }

    const testUser = enrollments[0];
    const userId = testUser.user_id;
    console.log(`Using Test User ID: ${userId} (Completed: ${testUser.courses?.title})`);

    // 2. Debug Skill Progress Query
    console.log('\n--- Debugging Skill Progress Query ---');
    const { data: skillEnrollments, error: skillError } = await supabase
        .from('enrollments')
        .select(`
            id,
            progress_percentage,
            status,
            courses (
                id,
                title,
                tags,
                course_metadata
            )
        `)
        .eq('user_id', userId)
        .in('status', ['active', 'completed'])
        .is('deleted_at', null);

    if (skillError) {
        console.error('Skill Progress Error:', skillError);
    } else {
        console.log('Skill Enrollments Count:', skillEnrollments?.length);
        skillEnrollments?.forEach((e: any) => {
            console.log(`Course: ${e.courses?.title}`);
            console.log(`Status: ${e.status}`);
            console.log(`Tags:`, e.courses?.tags);
            console.log(`Metadata Skills:`, e.courses?.course_metadata?.skills);
            console.log(`Full Course Object Type:`, typeof e.courses);
            console.log(`Is Array?`, Array.isArray(e.courses));
        });
    }

    // 3. Debug Recommendations Query
    console.log('\n--- Debugging Recommendations Query ---');
    const { data: courses, error: coursesError } = await supabase
        .from('courses')
        .select('id, title, slug, description, tags, course_metadata, dreyfus_stage, status')
        .eq('status', 'published')
        .is('deleted_at', null);

    if (coursesError) {
        console.error('Courses Query Error:', coursesError);
    } else {
        console.log('Total Published Courses:', courses?.length);
        courses?.slice(0, 5).forEach(c => {
            console.log(`- ${c.title} | Stage: ${c.dreyfus_stage} | Slug: ${c.slug}`);
        });
    }
}

debug();
