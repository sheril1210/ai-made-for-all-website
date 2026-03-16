
import { createClient } from '@supabase/supabase-js';

const url = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';
const supabase = createClient(url, key);

async function check() {
    console.log('--- ADMIN PROFILES ---');
    const { data: roles } = await supabase.from('profile_roles').select('profile_id, roles(name)').eq('roles.name', 'admin');
    const adminIds = roles?.map(r => r.profile_id) || [];
    
    const { data: profiles } = await supabase.from('profiles').select('id, email, full_name').in('id', adminIds);
    console.log(profiles);

    console.log('\n--- ALL COURSES (INCLUDING DELETED) ---');
    const { data: courses } = await supabase.from('courses').select('id, title, slug, created_by, deleted_at, status');
    console.log(JSON.stringify(courses, null, 2));

    console.log('\n--- ACTIVE ENROLLMENTS FOR ADMIN USER ---');
    const adminUserId = 'd2642c93-1b04-4556-aa8d-726419afcbde';
    const { data: enrollments } = await supabase.from('enrollments').select('course_id, status').eq('user_id', adminUserId);
    console.log(enrollments);
}

check();
