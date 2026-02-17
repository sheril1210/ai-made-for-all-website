const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

/**
 * Migration Script: Fix absolute Verification URLs in Database
 * Converts legacy hardcoded production URLs to relative paths
 */
async function migrate() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !key) {
        console.error('Missing Supabase environment variables');
        process.exit(1);
    }

    const supabase = createClient(url, key);

    console.log('🔄 Fetching certificates with absolute URLs...');

    // Find all certificates where verification_url starts with http
    const { data: certificates, error: fetchError } = await supabase
        .from('certificates')
        .select('id, verification_url')
        .ilike('verification_url', 'http%');

    if (fetchError) {
        console.error('Error fetching certificates:', fetchError);
        return;
    }

    if (!certificates || certificates.length === 0) {
        console.log('✅ No absolute URLs found. System is clean.');
        return;
    }

    console.log(`🔍 Found ${certificates.length} certificates to fix.`);

    let fixedCount = 0;
    for (const cert of certificates) {
        try {
            const urlObj = new URL(cert.verification_url);
            // We only want the path part (e.g., /verify/AIFA-...)
            const relativeUrl = urlObj.pathname;

            console.log(`  Updating ${cert.id}: ${cert.verification_url} -> ${relativeUrl}`);

            const { error: updateError } = await supabase
                .from('certificates')
                .update({ verification_url: relativeUrl })
                .eq('id', cert.id);

            if (updateError) {
                console.error(`  ❌ Failed to update ${cert.id}:`, updateError.message);
            } else {
                fixedCount++;
            }
        } catch (e) {
            console.error(`  ❌ Invalid URL for ${cert.id}: ${cert.verification_url}`);
        }
    }

    console.log(`\n🎉 Finished! Fixed ${fixedCount}/${certificates.length} certificates.`);
}

migrate().catch(console.error);
