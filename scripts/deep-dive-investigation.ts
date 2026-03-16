
import { createClient } from '@supabase/supabase-js';

const url = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';
const supabase = createClient(url, key);

const ADMIN_IDS = ["d2642c93-1b04-4556-aa8d-726419afcbde","c3783380-abc3-4da1-84c8-fd1b9de3be04","c7f6dccb-fdb6-4a0f-a1f3-6037d0ba2ebf"];

async function checkDetails() {
    console.log('Checking all courses including deleted ones...');
    const { data: allCourses } = await supabase
        .from('courses')
        .select('id, title, slug, created_by, status, deleted_at, description');
    
    console.log('--- All Courses ---');
    console.log(JSON.stringify(allCourses, null, 2));

    console.log('\nChecking assessment attempts for user d2642c93-1b04-4556-aa8d-726419afcbde...');
    const { data: attempts } = await supabase
        .from('student_assessment_attempts')
        .select('*')
        .eq('user_id', 'd2642c93-1b04-4556-aa8d-726419afcbde');
    console.log('Attempts:', attempts);

    console.log('\nChecking enrollments for user d2642c93-1b04-4556-aa8d-726419afcbde...');
    const { data: enrollments } = await supabase
        .from('enrollments')
        .select('course_id, status, progress_percentage, completion_date')
        .eq('user_id', 'd2642c93-1b04-4556-aa8d-726419afcbde');
    console.log('Enrollments:', enrollments);
}

checkDetails();
