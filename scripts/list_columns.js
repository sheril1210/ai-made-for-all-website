
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function listColumns() {
    // Standard Supabase client doesn't support listing columns directly easily without RPC
    // But we can try to select one row and see the keys
    const { data, error } = await supabase.from('courses').select('*').limit(1);
    
    if (error) {
        console.error('Error:', error);
    } else if (data && data.length > 0) {
        console.log('Columns in "courses":', Object.keys(data[0]));
    } else {
        console.log('No data in "courses" table to inspect.');
    }
}

listColumns();
