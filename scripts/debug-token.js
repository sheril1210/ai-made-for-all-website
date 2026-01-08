const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase environment variables');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkToken() {
    const token = '2cbcb6bd-4f4a-4043-807d-ee669048654e';

    console.log('Checking token:', token);

    const { data: consentRecord, error: findError } = await supabase
        .from('parental_consents')
        .select(`
      id,
      student_id,
      parent_email,
      consent_given_at,
      token_expires_at,
      consent_token,
      profiles!parental_consents_student_id_fkey (
        full_name,
        email
      )
    `)
        .eq('consent_token', token)
        .maybeSingle();

    if (findError) {
        console.error('Error finding consent:', findError);
        return;
    }

    if (!consentRecord) {
        console.log('❌ No consent record found with this token');
        return;
    }

    console.log('✅ Consent record found:');
    console.log(JSON.stringify(consentRecord, null, 2));

    // Check expiry
    const now = new Date();
    const expiresAt = new Date(consentRecord.token_expires_at);
    console.log('\nToken expiry check:');
    console.log('Current time:', now.toISOString());
    console.log('Expires at:', consentRecord.token_expires_at);
    console.log('Is expired?', now > expiresAt);
    console.log('Already granted?', !!consentRecord.consent_given_at);
}

checkToken();
