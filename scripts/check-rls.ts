
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

const envPath = path.resolve(__dirname, '../.env');
const envLocalPath = path.resolve(__dirname, '../.env.local');
dotenv.config({ path: envPath });
dotenv.config({ path: envLocalPath });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) process.exit(1);

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkRLS() {
    console.log('--- Checking RLS Policies ---');
    const { data, error } = await supabase
        .from('pg_policies')
        .select('*')
        .eq('tablename', 'notifications');

    if (error) {
        console.error('Error fetching policies:', error);
        // Try raw SQL if RPC/table access fails (pg_policies is a system catalog, strict view might block it)
        return;
    }

    console.log(`Found ${data?.length} policies for 'notifications':`);
    data?.forEach(p => {
        console.log(`- ${p.policyname} (${p.cmd}): ${p.qual} (Roles: ${p.roles})`);
    });
}

checkRLS().catch(console.error);
