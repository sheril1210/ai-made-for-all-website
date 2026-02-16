
import { createClient } from '@supabase/supabase-js';

const url = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';
const supabase = createClient(url, key);

async function checkUsers() {
    const ids = ['77a890a2-73a5-4efd-bd09-45bf159ba52f', 'e67efe08-1d22-4298-957e-18e8081c8f4a'];

    // Check profiles first (easiest)
    const { data: profiles, error } = await supabase
        .from('profiles')
        .select('*')
        .in('id', ids);

    console.log('Profiles:');
    profiles?.forEach(p => console.log(`${p.id}: ${p.full_name} (${p.email || 'no email in profile'})`));

    // Check Auth Users (using admin api)
    const { data: { users }, error: uError } = await supabase.auth.admin.listUsers();

    console.log('Auth Users matching IDs:');
    users.filter(u => ids.includes(u.id)).forEach(u => {
        console.log(`${u.id}: ${u.email}`);
    });

    // Check specific notifications for 77a890a2 again to be absolutely sure about "Assessment Graded"
    const { count } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', '77a890a2-73a5-4efd-bd09-45bf159ba52f')
        .ilike('title', '%Assessment Graded%');

    console.log(`Assessment notifications for 77a890a2: ${count}`);
}

checkUsers();
