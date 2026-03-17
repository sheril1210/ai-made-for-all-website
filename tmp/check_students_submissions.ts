
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';
const teacherId = 'd073abd7-3a03-4937-a6da-4813fc19fab9'; // vimalprince

async function checkStudents() {
    const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    // 1. Get all students in Vimal's classes
    const { data: classes } = await supabaseAdmin
        .from('teacher_classes')
        .select('id, class_name')
        .eq('teacher_id', teacherId)
        .is('deleted_at', null);

    if (!classes) return;
    const classIds = classes.map(c => c.id);

    const { data: students } = await supabaseAdmin
        .from('teacher_class_students')
        .select('student_id, profiles(full_name)')
        .in('class_id', classIds)
        .is('deleted_at', null);
    
    console.log('Students in Vimal\'s classes:', JSON.stringify(students, null, 2));
    const studentIds = (students || []).map(s => s.student_id);

    // 2. Check submissions from THESE students
    const { data: submissions } = await supabaseAdmin
        .from('student_assessment_attempts')
        .select(`
            id, 
            user_id,
            status, 
            submitted_at,
            assessments (
                title, 
                modules (
                    course_id,
                    courses (title)
                )
            )
        `)
        .in('user_id', studentIds)
        .eq('status', 'submitted')
        .is('deleted_at', null);
    
    console.log('\nSubmissions from Vimal\'s students:', JSON.stringify(submissions, null, 2));

    // 3. Check teacher_shared_courses entries more carefully
    const { data: shared } = await supabaseAdmin
        .from('teacher_shared_courses')
        .select('*')
        .in('class_id', classIds)
        .is('deleted_at', null);
    console.log('\nShared courses for Vimal\'s classes (raw):', shared);
}

checkStudents();
