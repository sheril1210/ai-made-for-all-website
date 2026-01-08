import { createAdminClient } from './src/lib/supabase/server';

async function debug() {
    const adminClient = createAdminClient();

    console.log('Checking profiles table...');
    const { data: columns, error: colError } = await adminClient
        .rpc('get_columns', { table_name: 'profiles' }); // Might not exist

    // Fallback: simple select
    const { data: users, error: userError } = await adminClient
        .from('profiles')
        .select('*')
        .limit(1);

    if (userError) {
        console.error('Error fetching users:', userError);
    } else {
        console.log('Successfully fetched sample user:', users?.[0]);
    }
}

debug();
