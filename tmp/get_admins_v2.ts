
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';

async function getAdmins() {
    const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    const { data: adminRoles, error } = await supabaseAdmin
        .from('profile_roles')
        .select('user_id, roles!inner(name)')
        .eq('roles.name', 'admin')
        .is('deleted_at', null);
    
    if (error) {
        console.error('Error:', error);
        return;
    }

    console.log('Admin User IDs:', adminRoles?.map(r => r.user_id));
}

getAdmins();
