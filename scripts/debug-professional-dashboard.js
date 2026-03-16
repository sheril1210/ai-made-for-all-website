
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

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
    const results = {
        finding_user: null,
        skill_progress: null,
        recommendations: null
    };

    // 1. Find a user with completed courses
    console.log('Finding a professional user...');
    const { data: enrollments, error: enrollError } = await supabase
        .from('enrollments')
        .select(`
            user_id,
            status,
            courses (
                id,
                title,
                slug
            )
        `)
        .eq('status', 'completed')
        .limit(5);

    if (enrollError) {
        results.finding_user = { error: enrollError };
    } else {
        results.finding_user = { data: enrollments };
    }

    if (enrollments && enrollments.length > 0) {
        const userId = enrollments[0].user_id;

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

        results.skill_progress = skillError ? { error: skillError } : { data: skillEnrollments };

        if (!skillError && skillEnrollments) {
            // Also check aggregates
            const { data: aggregates, error: aggError } = await supabase
                .from('real_time_aggregates')
                .select('*')
                .eq('user_id', userId);
            results.aggregates = aggError ? { error: aggError } : { data: aggregates };
        }
    }

    // 3. Debug Recommendations Query
    console.log('\n--- Debugging Recommendations Query ---');
    const { data: courses, error: coursesError } = await supabase
        .from('courses')
        .select('id, title, slug, description, tags, course_metadata, dreyfus_stage, status')
        .eq('status', 'published')
        .is('deleted_at', null);

    results.recommendations = coursesError ? { error: coursesError } : { data: courses };

    fs.writeFileSync('scripts/debug_output.json', JSON.stringify(results, null, 2));
    console.log('Results written to scripts/debug_output.json');
}

debug();
