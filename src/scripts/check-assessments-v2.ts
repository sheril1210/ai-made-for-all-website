
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

// Manual env parsing
const envPathLocal = path.resolve(process.cwd(), '.env.local');
const envPathMain = path.resolve(process.cwd(), '.env');

let supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
let supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const readEnv = (filePath: string) => {
    if (fs.existsSync(filePath)) {
        const envConfig = fs.readFileSync(filePath, 'utf8');
        envConfig.split('\n').forEach(line => {
            const parts = line.split('=');
            if (parts.length >= 2) {
                const key = parts[0].trim();
                const value = parts.slice(1).join('=').trim().replace(/^["']|["']$/g, '');
                if (key === 'NEXT_PUBLIC_SUPABASE_URL' && !supabaseUrl) supabaseUrl = value;
                if (key === 'SUPABASE_SERVICE_ROLE_KEY' && !supabaseServiceKey) supabaseServiceKey = value;
            }
        });
    }
};

readEnv(envPathLocal);
readEnv(envPathMain);

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing environment variables.');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkModule() {
    console.log('--- MODULE VERIFICATION ---');
    const moduleId = 'a3f71dee-2244-4609-a545-a099d86c9f75';

    // Try to select even if deleted
    const { data: moduleData, error: modError } = await supabase
        .from('modules')
        .select('id, title, deleted_at, status, course_id') // Added course_id
        .eq('id', moduleId)
        .single();

    if (modError) {
        // Retry without status if column doesn't exist (common)
        console.log('Error fetching module (maybe status col missing?), retrying without status...');
        const { data: retryData, error: retryError } = await supabase
            .from('modules')
            .select('id, title, deleted_at, course_id') // Added course_id
            .eq('id', moduleId)
            .single();

        if (retryError) console.error('Final Module Error:', retryError);
        else {
            console.log(`Module [${retryData.id}] "${retryData.title}"`);
            console.log(`  Course ID: ${retryData.course_id}`);
            console.log(`  DeletedAt: ${retryData.deleted_at} (Expected: null)`);
        }
    } else {
        console.log(`Module [${moduleData.id}] "${moduleData.title}"`);
        console.log(`  Course ID: ${moduleData.course_id}`); // Check this!
        console.log(`  DeletedAt: ${moduleData.deleted_at} (Expected: null)`);
        console.log(`  Status: ${moduleData.status}`);
    }

    // Also check Course 
    const courseId = 'a6333cbc-a538-4f54-8f18-7ba87d61a8b8';
    const { data: course, error: cError } = await supabase
        .from('courses')
        .select('*')
        .eq('id', courseId)
        .single();

    if (cError) console.log('Course Error:', cError);
    else {
        console.log(`Course [${course.id}] "${course.title}"`);
        console.log(`  Status: ${course.status} (Expected: published)`);
        console.log(`  DeletedAt: ${course.deleted_at} (Expected: null)`);
    }
}


checkModule();
