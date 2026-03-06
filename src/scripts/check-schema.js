
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkProfilesSchema() {
    console.log('Checking profiles table schema...');

    // Fetch one row to see columns
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .limit(1);

    if (error) {
        console.error('Error fetching profile:', error);
    } else if (data && data.length > 0) {
        console.log('Profile columns:', Object.keys(data[0]));
    } else {
        console.log('No profiles found to check columns.');
    }

    console.log('\nChecking qa_questions table schema...');
    const { data: qData, error: qError } = await supabase
        .from('qa_questions')
        .select('*')
        .limit(1);

    if (qError) {
        console.error('Error fetching question:', qError);
    } else if (qData && qData.length > 0) {
        console.log('Question columns:', Object.keys(qData[0]));
    }
}

checkProfilesSchema();
