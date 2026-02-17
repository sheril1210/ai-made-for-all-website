
import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

// Helper to load env vars
function loadEnv(filename: string) {
    const envPath = path.resolve(process.cwd(), filename);
    if (fs.existsSync(envPath)) {
        console.log(`Loading ${filename}...`);
        const content = fs.readFileSync(envPath, 'utf8');
        content.split(/\r?\n/).forEach(line => {
            const match = line.match(/^\s*([\w_]+)\s*=\s*(.*)$/);
            if (match) {
                const key = match[1];
                let value = match[2].trim();
                if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
                    value = value.slice(1, -1);
                }
                process.env[key] = value;
                // console.log(`  Loaded ${key}`);
            }
        });
    } else {
        console.log(`${filename} not found.`);
    }
}

loadEnv('.env');
loadEnv('.env.local');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl) {
    console.error('ERROR: NEXT_PUBLIC_SUPABASE_URL is missing');
}
if (!supabaseServiceKey) {
    console.error('ERROR: SUPABASE_SERVICE_ROLE_KEY is missing');
}

if (!supabaseUrl || !supabaseServiceKey) {
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function diagnose() {
    console.log('--- Database Diagnostics ---\n');

    // 1. Get all courses
    const { data: courses, error: coursesError } = await supabase
        .from('courses')
        .select('id, title, slug');

    if (coursesError) {
        console.error('Error fetching courses:', coursesError);
        return;
    }

    console.log('--- Courses ---');
    courses.forEach(c => console.log(`${c.title} (${c.id}) [${c.slug}]`));

    // 2. Get assessments for each course
    for (const course of courses) {
        console.log(`\nAssessments for ${course.title}:`);

        // First try via module join or explicit check
        const { data: modules } = await supabase.from('modules').select('id, title').eq('course_id', course.id).is('deleted_at', null);

        if (!modules || modules.length === 0) {
            console.log('  (No active modules found)');
            continue;
        }

        for (const mod of modules) {
            const { data: assessments } = await supabase
                .from('assessments')
                .select('id, title, status')
                .eq('module_id', mod.id)
                .is('deleted_at', null);

            if (assessments && assessments.length > 0) {
                console.log(`  Module: ${mod.title}`);
                assessments.forEach(a => console.log(`    - ${a.title} (${a.id}) [${a.status}]`));
            }
        }
    }

    // 3. Get recent certificates
    console.log('\n--- Recent Certificates (Last 5) ---');
    const { data: certs } = await supabase
        .from('certificates')
        .select('id, user_id, course_title, issued_date, certificate_number')
        .order('issued_date', { ascending: false })
        .limit(5);

    if (certs && certs.length > 0) {
        certs.forEach(c => console.log(`${c.issued_date}: ${c.course_title} - Cert #${c.certificate_number} (User ${c.user_id})`));
    } else {
        console.log('  (No certificates found)');
    }

    // 4. Get recent assessment attempts
    console.log('\n--- Recent Assessment Attempts (Last 5) ---');
    const { data: attempts } = await supabase
        .from('student_assessment_attempts')
        .select('id, user_id, assessment_id, status, passed, score, submitted_at')
        .order('submitted_at', { ascending: false })
        .limit(5);

    if (attempts && attempts.length > 0) {
        for (const a of attempts) {
            const { data: assessment } = await supabase.from('assessments').select('title').eq('id', a.assessment_id).single();
            console.log(`${a.submitted_at}: ${assessment?.title || a.assessment_id} - Passed: ${a.passed}, Score: ${a.score}, Status: ${a.status} (User ${a.user_id})`);
        }
    } else {
        console.log('  (No attempts found)');
    }
}

diagnose().catch(console.error);
