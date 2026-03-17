
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';
const teacherId = 'd073abd7-3a03-4937-a6da-4813fc19fab9'; // vimalprince

async function checkRoles() {
    const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    const { data: roles } = await supabaseAdmin
        .from('profile_roles')
        .select('*, roles(name)')
        .eq('user_id', teacherId);
    
    console.log('Roles for Vimal:', JSON.stringify(roles, null, 2));
}

checkRoles();
