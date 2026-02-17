
const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const processEnv = {};
['.env', '.env.local'].forEach(file => {
    try {
        const envPath = path.resolve(process.cwd(), file);
        if (fs.existsSync(envPath)) {
            const envConfig = fs.readFileSync(envPath, 'utf8');
            envConfig.split('\n').forEach((line) => {
                const parts = line.split('=');
                if (parts.length >= 2) {
                    const key = parts[0].trim();
                    const val = parts.slice(1).join('=').trim().replace(/^"|"$/g, '');
                    processEnv[key] = val;
                }
            });
        }
    } catch (e) { }
});

const supabaseUrl = processEnv.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = processEnv.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function debug() {
    try {
        // 1. Get recent users at intermediate stage
        const { data: progressions } = await supabase
            .from('dreyfus_progression')
            .select('*')
            .eq('current_stage', 'intermediate')
            .order('updated_at', { ascending: false })
            .limit(3);

        if (!progressions || progressions.length === 0) {
            console.log('No intermediate users found.');
            return;
        }

        const reports = [];

        for (const prog of progressions) {
            const userId = prog.user_id;

            // Get enrollments
            const { data: enrollments } = await supabase
                .from('enrollments')
                .select('course_id, status, enrolled_at, completed_at')
                .eq('user_id', userId);

            // Get courses info
            const courseIds = enrollments.map(e => e.course_id);
            const { data: enrolledCourses } = await supabase
                .from('courses')
                .select('id, title, dreyfus_stage')
                .in('id', courseIds);

            // Get "Unsupervised Learning Fundamentals" info
            const { data: unsupervised } = await supabase
                .from('courses')
                .select('*')
                .eq('title', 'Unsupervised Learning Fundamentals')
                .single();

            // Get prerequisites for unsupervised
            const { data: prereqs } = await supabase
                .from('course_prerequisites')
                .select('prerequisite_course_id')
                .eq('course_id', unsupervised.id);

            reports.push({
                user: prog,
                enrollments: enrollments.map(e => {
                    const c = enrolledCourses.find(rc => rc.id === e.course_id);
                    return { ...e, course_title: c?.title, course_stage: c?.dreyfus_stage };
                }),
                unsupervised: unsupervised,
                prereqs: prereqs
            });
        }

        fs.writeFileSync('debug_data_v2.json', JSON.stringify(reports, null, 2));
        console.log('Deep dive data written to debug_data_v2.json');

    } catch (err) {
        console.error('Error:', err);
    }
}
debug();
