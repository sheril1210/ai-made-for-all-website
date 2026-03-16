
import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';

const url = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';
const supabase = createClient(url, key);

async function extractData() {
    let output = '';

    // Get admin user
    const { data: roles } = await supabase.from('roles').select('*');
    const adminRole = roles?.find((r: any) => r.name === 'admin');
    
    if (adminRole) {
        const { data: profileRoles } = await supabase
            .from('profile_roles')
            .select('user_id')
            .eq('role_id', adminRole.id)
            .is('deleted_at', null);

        output += `Admin role ID: ${adminRole.id}\n`;
        output += `Admin user IDs: ${JSON.stringify(profileRoles?.map((pr: any) => pr.user_id))}\n\n`;
    }

    // List all courses
    const { data: courses } = await supabase
        .from('courses')
        .select('id, title, slug, created_by, status')
        .is('deleted_at', null);

    output += 'Courses:\n';
    (courses || []).forEach(c => {
        output += `- ${c.title} (Slug: ${c.slug}), Created By: ${c.created_by}, Status: ${c.status}, ID: ${c.id}\n`;
    });

    fs.writeFileSync('scripts/extracted_data.txt', output);
    console.log('Data extracted to scripts/extracted_data.txt');
}

extractData();
