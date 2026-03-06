
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

// We need a real user token to test RLS properly as a user.
// Since we don't have one easily, we'll try to check the effective policies or 
// use a service role to see what policies exist.

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function testUpdate() {
    console.log('Testing certificate update...');

    // 1. Find a certificate
    const { data: certs, error: fetchError } = await supabase
        .from('certificates')
        .select('*')
        .limit(1);

    if (fetchError || !certs || certs.length === 0) {
        console.error('No certificates found to test with.');
        return;
    }

    const cert = certs[0];
    console.log('Target Certificate ID:', cert.id);
    console.log('User ID:', cert.user_id);
    console.log('Current celebration_shown_at:', cert.celebration_shown_at);

    // 2. Try to update using service role (should work)
    const { error: serviceError } = await supabase
        .from('certificates')
        .update({ celebration_shown_at: new Date().toISOString() })
        .eq('id', cert.id);

    if (serviceError) {
        console.error('Service role update failed (unexpected!):', serviceError);
    } else {
        console.log('Service role update SUCCEEDED.');
    }

    // 3. Since we can't easily masquerade as the user without a token,
    // let's double check the policies in PG directly.
    const { data: policies, error: polError } = await supabase.rpc('get_policies_for_table', { p_table: 'certificates' });
    if (polError) {
        // Try direct query if get_policies_for_table doesn't exist
        const { data: directPol, error: directError } = await supabase
            .from('pg_policies')
            .select('*')
            .eq('tablename', 'certificates');

        if (directError) {
            console.error('Could not fetch policies:', directError);
        } else {
            console.log('Policies for certificates:', directPol);
        }
    } else {
        console.log('Policies for certificates:', policies);
    }
}

testUpdate();
