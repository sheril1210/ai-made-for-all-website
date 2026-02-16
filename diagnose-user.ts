
import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

// Helper to load env vars
function loadEnv(filename: string) {
    const envPath = path.resolve(process.cwd(), filename);
    if (fs.existsSync(envPath)) {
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
            }
        });
    }
}

loadEnv('.env');
loadEnv('.env.local');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function diagnose() {
    const userId = '85068bc4-f06a-4eae-a848-5fff68780388';
    console.log(`--- Diagnostics for User ${userId} ---`);

    // 1. Get enrollments
    const { data: enrollments } = await supabase
        .from('enrollments')
        .select('*, courses(title, slug)')
        .eq('user_id', userId);

    console.log('\n--- Enrollments ---');
    enrollments?.forEach(e => {
        const course: any = e.courses;
        console.log(`${course.title} [${course.slug}]: Progress ${e.progress_percentage}%, Status ${e.status}, Completed At: ${e.completed_at}`);
    });

    // 2. Get attempts
    console.log('\n--- Assessment Attempts ---');
    const { data: attempts } = await supabase
        .from('student_assessment_attempts')
        .select('*, assessments(title, module_id)')
        .eq('user_id', userId)
        .order('submitted_at', { ascending: false });

    attempts?.forEach(a => {
        const assessment: any = a.assessments;
        console.log(`${a.submitted_at}: ${assessment.title} (ID: ${a.assessment_id}, Mod: ${assessment.module_id}) - Passed: ${a.passed}, Status: ${a.status}`);
    });

    // 3. Get all modules and assessments for "Unsupervised Learning Fundamentals"
    const courseId = '2f10e7f7-7d71-4915-bd00-3265ff0f8afc';
    console.log(`\n--- Course Structure for Unsupervised Learning Fundamentals (${courseId}) ---`);
    const { data: modules } = await supabase.from('modules').select('*').eq('course_id', courseId).is('deleted_at', null);
    for (const mod of modules || []) {
        console.log(`Module: ${mod.title} (${mod.id})`);
        const { data: assessments } = await supabase.from('assessments').select('*').eq('module_id', mod.id).is('deleted_at', null);
        assessments?.forEach(a => console.log(`  Assessment: ${a.title} (${a.id}) [${a.status}]`));
    }

    // 4. Certificates
    console.log('\n--- Certificates ---');
    const { data: certs } = await supabase.from('certificates').select('*').eq('user_id', userId);
    certs?.forEach(c => console.log(`${c.issued_date}: ${c.course_title} (Cert #${c.certificate_number})`));
}

diagnose().catch(console.error);
