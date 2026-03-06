
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkSchema() {
    console.log('Checking certificates table schema...');
    const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .limit(1);

    if (error) {
        console.error('Error fetching certificates:', error);
        return;
    }

    if (data && data.length > 0) {
        console.log('Columns in certificates table:', Object.keys(data[0]));
        console.log('Sample data:', data[0]);
    } else {
        console.log('No certificates found to check columns.');
        // Try to get columns via RPC or assume it might be empty
        const { data: colData, error: colError } = await supabase.rpc('get_table_columns', { table_name: 'certificates' });
        if (colError) {
            console.error('Error fetching columns via RPC:', colError);
        } else {
            console.log('Columns via RPC:', colData);
        }
    }
}

checkSchema();
