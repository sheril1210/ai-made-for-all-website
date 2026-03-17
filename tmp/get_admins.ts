
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';

async function getAdmins() {
    const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    const { data: admins } = await supabaseAdmin
        .from('profile_roles')
        .select('user_id')
        .eq('roles.name', 'admin')
        .innerJoin('roles', 'role_id', 'id');
    
    // Wait, innerJoin isn't a method in the supabase-js client like that. 
    // It's part of the select string.
    
    const { data: adminRoles } = await supabaseAdmin
        .from('profile_roles')
        .select('user_id, roles!inner(name)')
        .eq('roles.name', 'admin')
        .is('deleted_at', null);
    
    console.log('Admin User IDs:', adminRoles?.map(r => r.user_id));
}

getAdmins();
