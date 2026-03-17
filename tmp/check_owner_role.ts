
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';
const adminId = 'd2642c93-1b04-4556-aa8d-726419afcbde';

async function checkAdmin() {
    const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    const { data: roles } = await supabaseAdmin
        .from('profile_roles')
        .select('*, roles(name)')
        .eq('user_id', adminId);
    
    console.log('Roles for Owner:', JSON.stringify(roles, null, 2));

    const { data: profile } = await supabaseAdmin
        .from('profiles')
        .select('full_name, email')
        .eq('id', adminId)
        .single();
    console.log('Profile for Owner:', profile);
}

checkAdmin();
