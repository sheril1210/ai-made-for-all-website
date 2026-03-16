
import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';

const url = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';
const supabase = createClient(url, key);

async function findUser() {
    const { data: enrollments } = await supabase.from('enrollments').select('user_id, status');
    console.log('Enrollments found:', enrollments?.length);

    const usersWithCompletions = enrollments?.filter(e => e.status === 'completed').map(e => e.user_id) || [];
    
    const { data: profiles } = await supabase.from('profiles').select('id, email, full_name').in('id', usersWithCompletions);
    
    fs.writeFileSync('scripts/users_with_completions.json', JSON.stringify({ enrollments, profiles }, null, 2));
    console.log('Saved users with completions.');
}

findUser();
