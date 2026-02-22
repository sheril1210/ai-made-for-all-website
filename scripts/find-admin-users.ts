
import { createClient } from '@supabase/supabase-js';

const url = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';
const supabase = createClient(url, key);

async function findAdmin() {
    console.log('Searching for admin users...');

    // Get roles to see which one is admin
    const { data: roles } = await supabase.from('roles').select('*');
    console.log('Roles:', roles);

    const adminRole = roles?.find((r: any) => r.name === 'admin');
    if (!adminRole) {
        console.error('Admin role not found');
        return;
    }

    // Get profile_roles
    const { data: profileRoles, error: prError } = await supabase
        .from('profile_roles')
        .select('user_id')
        .eq('role_id', adminRole.id)
        .is('deleted_at', null);

    if (prError) {
        console.error('Error profile_roles:', prError);
        return;
    }

    console.log('Admin user IDs:', profileRoles?.map((pr: any) => pr.user_id));

    for (const pr of profileRoles || []) {
        const { data: user, error: uError } = await supabase.auth.admin.getUserById(pr.user_id);
        if (user && user.user) {
            console.log(`- ID: ${user.user.id}, Email: ${user.user.email}`);
        } else {
            console.log(`- ID: ${pr.user_id}, Error:`, uError);
        }
    }
}

findAdmin();
