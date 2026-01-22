
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Simple env loader
function loadEnv(filePath) {
    if (!fs.existsSync(filePath)) return {};
    const content = fs.readFileSync(filePath, 'utf8');
    const env = {};
    content.split('\n').forEach(line => {
        const match = line.match(/^([^=]+)=(.*)$/);
        if (match) {
            let value = match[2].trim();
            if (value.startsWith('"') && value.endsWith('"')) {
                value = value.slice(1, -1);
            }
            env[match[1].trim()] = value;
        }
    });
    return env;
}

const envLocal = loadEnv(path.resolve(process.cwd(), '.env.local'));
const env = loadEnv(path.resolve(process.cwd(), '.env'));

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || envLocal.NEXT_PUBLIC_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || envLocal.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase environment variables');
    console.log('Available keys:', Object.keys(envLocal).concat(Object.keys(env)));
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function debugPublication() {
    console.log('--- Debugging Assessment Publication ---');

    const { data: assessments, error: fetchError } = await supabase
        .from('assessments')
        .select(`
            id,
            title,
            status,
            module_id
            -- Removing join for now to minimize failure points
        `)
        .limit(5);

    if (fetchError) {
        console.error('Error fetching assessments:', fetchError);
        return;
    }

    if (!assessments || assessments.length === 0) {
        console.log('No assessments found in the database.');
        return;
    }

    // Sort to find a Draft one if possible, or just the first one
    const targetAssessment = assessments.find(a => a.status === 'draft') || assessments[0];

    console.log(`Targeting Assessment: "${targetAssessment.title}" (ID: ${targetAssessment.id})`);
    console.log(`Current Status: ${targetAssessment.status}`);

    if (targetAssessment.status === 'published') {
        console.log('It is already published. Attempting to set to DRAFT first...');
        await supabase.from('assessments').update({ status: 'draft' }).eq('id', targetAssessment.id);
        console.log('Set to DRAFT.');
    }

    // 2. Try to update status to 'published'
    console.log(`Attempting to set status to 'published'...`);
    const { data: updated, error: updateError } = await supabase
        .from('assessments')
        .update({ status: 'published', updated_at: new Date().toISOString() })
        .eq('id', targetAssessment.id)
        .select()
        .single();

    if (updateError) {
        console.error('UPDATE FAILED:', updateError);
    } else {
        console.log('UPDATE SUCCESSFUL!');
        console.log('New Status:', updated.status);
    }

    // 3. Re-fetch to confirm peristence from DB side
    const { data: refetched } = await supabase
        .from('assessments')
        .select('status')
        .eq('id', targetAssessment.id)
        .single();

    console.log('Re-fetched Status:', refetched.status);
}

debugPublication();
