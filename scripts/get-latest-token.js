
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

async function getLastToken() {
    const { data, error } = await supabase
        .from('parental_consents')
        .select('consent_token')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

    if (error) {
        console.error('Error fetching token:', error);
        return;
    }

    if (data) {
        console.log(`LATEST_TOKEN: ${data.consent_token}`);
    } else {
        console.log('No tokens found');
    }
}

getLastToken();
