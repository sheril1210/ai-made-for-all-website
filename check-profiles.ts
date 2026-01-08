import { createAdminClient } from './src/lib/supabase/server';

async function check() {
    try {
        const adminClient = createAdminClient();

        console.log('Checking profiles count...');
        const { count, error } = await adminClient
            .from('profiles')
            .select('*', { count: 'exact', head: true });

        if (error) {
            console.error('Error fetching count:', error);
        } else {
            console.log('Profiles count:', count);
        }

        console.log('Checking first 5 profiles...');
        const { data: profiles, error: pError } = await adminClient
            .from('profiles')
            .select('id, full_name, email')
            .limit(5);

        if (pError) {
            console.error('Error fetching profiles:', pError);
        } else {
            console.log('Profiles sample:', profiles);
        }
    } catch (e) {
        console.error('Unexpected error:', e);
    }
}

check();
