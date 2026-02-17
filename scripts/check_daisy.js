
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

const supabase = createClient(supabaseUrl, supabaseKey);

async function findDaisy() {
    console.log("Searching for user 'daisy'...");
    const { data: profile, error } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .or('full_name.ilike.%daisy%,email.ilike.%daisy%')
        .single();

    if (error) {
        console.error("Error finding daisy:", error.message);
        // Fallback: list first few users
        const { data: users } = await supabase.from('profiles').select('id, full_name').limit(10);
        console.log("Recent users:", users);
        return;
    }

    const userId = profile.id;
    console.log(`Found Daisy: ${profile.full_name} (${userId})`);

    console.log("\n--- STAGE REQUIREMENTS ---");
    const { data: reqs } = await supabase.from('dreyfus_stage_requirements').select('*').order('stage');
    console.log(JSON.stringify(reqs, null, 2));

    console.log("\n--- DAISY'S PROGRESSION ---");
    const { data: progression } = await supabase.from('dreyfus_progression').select('*').eq('user_id', userId).single();
    console.log(JSON.stringify(progression, null, 2));

    console.log("\n--- DAISY'S RECENT COMPLETED ENROLLMENTS ---");
    const { data: enrolls } = await supabase
        .from('enrollments')
        .select('course_id, courses(title, dreyfus_stage)')
        .eq('user_id', userId)
        .eq('status', 'completed');
    console.log(JSON.stringify(enrolls, null, 2));

    console.log("\n--- DAISY'S PASSED ASSESSMENTS ---");
    const { data: attempts } = await supabase
        .from('student_assessment_attempts')
        .select(`
            assessment_id,
            assessments(
                title,
                modules(
                    courses(title, dreyfus_stage)
                )
            )
        `)
        .eq('user_id', userId)
        .eq('passed', true);
    console.log(JSON.stringify(attempts, null, 2));
}

findDaisy();
