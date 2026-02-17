
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load env vars
const env = {};
const envFiles = ['.env.local', '.env'];
for (const f of envFiles) {
    const p = path.resolve(process.cwd(), f);
    if (fs.existsSync(p)) {
        const lines = fs.readFileSync(p, 'utf8').split('\n');
        lines.forEach(line => {
            const [key, ...rest] = line.split('=');
            if (key && rest.length > 0) {
                const k = key.trim();
                if (!env[k]) {
                    env[k] = rest.join('=').trim().replace(/^"|"$/g, '');
                }
            }
        });
    }
}

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error("Missing credentials");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
    console.log("--- STAGE REQUIREMENTS ---");
    const { data: reqs, error: reqError } = await supabase
        .from('dreyfus_stage_requirements')
        .select('*')
        .order('stage');

    if (reqError) console.error(reqError);
    else console.table(reqs);

    console.log("\n--- USER PROGRESSION (Sample) ---");
    const { data: prog, error: progError } = await supabase
        .from('dreyfus_progression')
        .select('*')
        .limit(5);

    if (progError) console.error(progError);
    else console.table(prog);

    if (prog && prog.length > 0) {
        const userId = prog[0].user_id; // Check the first user
        console.log(`\n--- ACTUAL COUNTS FOR USER ${userId} ---`);

        // Courses
        const { data: courses, error: courseError } = await supabase
            .from('enrollments')
            .select('courses(dreyfus_stage)')
            .eq('user_id', userId)
            .eq('status', 'completed');

        if (courseError) console.error(courseError);
        else {
            const courseCounts = courses.reduce((acc, curr) => {
                const stage = curr.courses?.dreyfus_stage || 'unknown';
                acc[stage] = (acc[stage] || 0) + 1;
                return acc;
            }, {});
            console.log("Course completions by stage:", courseCounts);
        }

        // Assessments
        const { data: assesses, error: assessError } = await supabase
            .from('student_assessment_attempts')
            .select(`
                assessment_id,
                passed,
                assessments(
                    module_id,
                    modules(
                        course_id,
                        courses(dreyfus_stage)
                    )
                )
            `)
            .eq('user_id', userId)
            .eq('passed', true);

        if (assessError) console.error(assessError);
        else {
            const stageAssessCounts = assesses.reduce((acc, curr) => {
                const stage = curr.assessments?.modules?.courses?.dreyfus_stage || 'unknown';
                acc[stage] = (acc[stage] || 0) + 1;
                return acc;
            }, {});
            console.log("Assessment passes by stage:", stageAssessCounts);
        }
    }
}

check();
