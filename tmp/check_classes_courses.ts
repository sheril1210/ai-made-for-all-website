
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';
const teacherId = 'd073abd7-3a03-4937-a6da-4813fc19fab9'; // vimalprince

async function checkClassesAndCourses() {
    const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    // 1. Get classes
    const { data: classes } = await supabaseAdmin
        .from('teacher_classes')
        .select('id, class_name')
        .eq('teacher_id', teacherId)
        .is('deleted_at', null);

    console.log('Classes:', classes);

    if (classes) {
        const classIds = classes.map(c => c.id);
        
        // 2. Get shared courses for these classes
        const { data: shared } = await supabaseAdmin
            .from('teacher_shared_courses')
            .select('*, courses(id, title)')
            .in('class_id', classIds)
            .is('deleted_at', null);
        
        console.log('\nShared Courses for these classes:', JSON.stringify(shared, null, 2));

        // 3. Get all courses to see why none are "system" or "created by"
        const { data: allCourses } = await supabaseAdmin
            .from('courses')
            .select('id, title, created_by, status')
            .is('deleted_at', null);
        
        console.log('\nAll Courses (first 10):', JSON.stringify(allCourses?.slice(0, 10), null, 2));
    }
}

checkClassesAndCourses();
