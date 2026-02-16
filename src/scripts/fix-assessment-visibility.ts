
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

async function fixVisibility() {
    console.log('--- FIXING ASSESSMENT VISIBILITY ---');

    // Target: "File Upload"
    const targetId = 'd2bbea6f-0bab-4523-81bb-d87fd74cc57e';

    // 1. Check current status
    const { data: current, error: checkError } = await supabase
        .from('assessments')
        .select('id, title, status, deleted_at')
        .eq('id', targetId)
        .single();

    if (checkError) {
        console.error('Error finding assessment:', checkError);
        return;
    }

    console.log(`Found: ${current.title} (Status: ${current.status}, Deleted: ${current.deleted_at})`);

    // 2. Update to published
    const { data: updated, error: updateError } = await supabase
        .from('assessments')
        .update({
            status: 'published',
            deleted_at: null,
            title: 'Module 1 Project: AI in the Real World' // Rename to be descriptive
        })
        .eq('id', targetId)
        .select()
        .single();

    if (updateError) {
        console.error('Update Failed:', updateError);
    } else {
        console.log(`SUCCESS: Updated [${updated.id}] to '${updated.title}'`);
        console.log(`New Status: ${updated.status}`);
        console.log(`New DeletedAt: ${updated.deleted_at}`);
    }
}

fixVisibility();
