
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function findExactUser(email: string) {
    const normalized = email.toLowerCase().trim();
    console.log(`Searching for EXACT email in auth.users: ${normalized}`);

    const { data: { users }, error } = await supabase.auth.admin.listUsers();
    
    if (error) {
        console.error('Error listing users:', error);
        return;
    }

    const user = users.find(u => u.email?.toLowerCase() === normalized);

    if (user) {
        console.log('EXACT USER FOUND:', {
            id: user.id,
            email: user.email,
            confirmed_at: user.confirmed_at
        });
    } else {
        console.log('EXACT USER NOT FOUND in auth.users.');
        // Show all users that start with 'i' or 's'
        console.log('Users starting with i or s:');
        const startWithIS = users.filter(u => u.email?.startsWith('i') || u.email?.startsWith('s')).map(u => u.email);
        console.log(startWithIS);
    }
}

async function run() {
    await findExactUser('i.sheril1210@gmail.com');
}

run().catch(console.error);
