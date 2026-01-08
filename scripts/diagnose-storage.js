const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

// Load .env
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let output = '';
function log(msg) {
    console.log(msg);
    output += msg + '\n';
}

const adminClient = createClient(url, serviceKey);
const anonClient = createClient(url, anonKey);

async function runDiagnostics() {
    log('--- Supabase Storage Diagnostics ---');
    log(`Timestamp: ${new Date().toISOString()}`);
    log(`URL: ${url}`);
    log(`Service Key (partial): ${serviceKey?.substring(0, 10)}...`);
    log(`Anon Key (partial): ${anonKey?.substring(0, 10)}...`);

    try {
        log('\n[Admin] Listing Buckets:');
        const { data: buckets, error: bError } = await adminClient.storage.listBuckets();
        if (bError) {
            log(`Error: ${bError.message}`);
        } else {
            log(`Buckets found: ${buckets.length}`);
            buckets.forEach(b => {
                log(`- Name: "${b.name}", Public: ${b.public}, Allowed MIME: ${JSON.stringify(b.allowed_mime_types)}`);
            });
        }

        log('\n[Anon] Listing Buckets:');
        const { data: qBuckets, error: qError } = await anonClient.storage.listBuckets();
        if (qError) {
            log(`Error (expected if RLS on): ${qError.message}`);
        } else {
            log(`Buckets visible to Anon: ${qBuckets.map(b => b.name).join(', ')}`);
        }

        log('\n[Admin] Checking "avatars" bucket specifically:');
        const avatars = buckets?.find(b => b.name === 'avatars');
        if (avatars) {
            log('Bucket "avatars" exists.');

            log('\n[Admin] Attempting to list objects in "avatars":');
            const { data: objects, error: oError } = await adminClient.storage.from('avatars').list();
            if (oError) {
                log(`Error listing objects: ${oError.message}`);
            } else {
                log(`Objects count: ${objects.length}`);
            }
        } else {
            log('Bucket "avatars" DOES NOT EXIST.');
        }

    } catch (err) {
        log(`Unexpected Error: ${err.message}`);
    }

    fs.writeFileSync(path.resolve(__dirname, 'diag_results.txt'), output);
    log('\nResults written to diag_results.txt');
}

runDiagnostics();
