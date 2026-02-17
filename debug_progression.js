
const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// Valid variable names
const VALID_KEYS = ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY'];

// Load env vars from .env.local
try {
    const envPath = path.resolve(process.cwd(), '.env.local');
    if (fs.existsSync(envPath)) {
        const envConfig = fs.readFileSync(envPath, 'utf8');
        envConfig.split('\n').forEach((line) => {
            const parts = line.split('=');
            if (parts.length >= 2) {
                const key = parts[0].trim();
                const val = parts.slice(1).join('=').trim().replace(/^"|"$/g, ''); // basic unquote
                if (VALID_KEYS.includes(key)) {
                    process.env[key] = val;
                }
            }
        });
    }
} catch (e) {
    console.error("Error loading .env.local", e);
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error("Missing Supabase credentials");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function runDebug() {
    console.log("Checking All Requirements...");
    // 1. Check Requirements
    const { data: reqs, error: reqError } = await supabase
        .from('dreyfus_stage_requirements')
        .select('*');

    if (reqError) {
        console.error("Error fetching requirements:", reqError);
    } else {
        console.log("All Requirements:", reqs);
        if (reqs.length === 0) {
            console.log("WARNING: dreyfus_stage_requirements table is EMPTY!");
        }
    }

    // 2. Check User Progress (Sample)
    const { data: users, error: userError } = await supabase
        .from('dreyfus_progression')
        .select('*')
        .limit(10);

    if (userError) {
        console.error("Error fetching progression:", userError);
    } else {
        console.log("User Progression Sample:");
        users.forEach(u => {
            console.log(`User ${u.user_id}: Stage=${u.current_stage}, BegCourses=${u.beginner_courses_completed}, BegAssessments=${u.beginner_assessments_passed}`);
        });
    }
}

runDebug();
