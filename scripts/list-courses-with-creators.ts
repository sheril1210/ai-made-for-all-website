
import { createClient } from '@supabase/supabase-js';

const url = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';
const supabase = createClient(url, key);

async function listCourses() {
    console.log('Listing all courses and their creators...');
    const { data: courses, error } = await supabase
        .from('courses')
        .select('id, title, slug, created_by, status')
        .is('deleted_at', null);

    if (error) {
        console.error('Error fetching courses:', error);
        return;
    }

    for (const course of courses) {
        console.log(`- Course: ${course.title} (Slug: ${course.slug})`);
        console.log(`  Created By: ${course.created_by}`);
        console.log(`  Status: ${course.status}`);
    }
}

listCourses();
