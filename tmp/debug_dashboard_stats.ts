
process.env.SUPABASE_SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU0Njc0NTIsImV4cCI6MjA4MTA0MzQ1Mn0.E7YlHlHlHlHlHlHlHlHlHlHlHlHlHlHlHlHlHlHlHlH';

import { createAdminClient } from '../src/lib/supabase/server';
import { getTeacherDashboardStats } from '../src/lib/actions/teacher-dashboard';

const teacherId = 'd073abd7-3a03-4937-a6da-4813fc19fab9'; // vimalprince

async function debugDashboard() {
    console.log('--- DEBUGGING TEACHER DASHBOARD STATS ---');
    const { data: stats, error } = await getTeacherDashboardStats(teacherId);
    
    if (error) {
        console.error('Error:', error);
        return;
    }

    console.log('Stats:', JSON.stringify(stats, null, 2));

    const supabaseAdmin = createAdminClient();

    // Debug studentIds calculation
    const { data: classStudentsData } = await supabaseAdmin
      .from('teacher_classes')
      .select('teacher_class_students(student_id)')
      .eq('teacher_id', teacherId)
      .is('deleted_at', null)
      .is('teacher_class_students.deleted_at', null);

    const studentIds = Array.from(new Set(
      (classStudentsData || [])
        .flatMap(cs => (cs.teacher_class_students as any[] || []).map(s => s.student_id))
    ));

    console.log('Student IDs found:', studentIds.length);
    console.log('Student IDs:', studentIds);

    // Check for ANY submitted attempts in the system
    const { data: allSubmitted, count: globalPending } = await supabaseAdmin
        .from('student_assessment_attempts')
        .select('id, user_id, status, assessment_id', { count: 'exact' })
        .eq('status', 'submitted')
        .is('deleted_at', null);
    
    console.log('Total pending submissions in system:', globalPending);
    if (allSubmitted && allSubmitted.length > 0) {
        console.log('Sample pending submissions:', allSubmitted.slice(0, 5));
    }

    // Check if there are submissions for studentIds
    if (studentIds.length > 0) {
        const { count: studentPending } = await supabaseAdmin
            .from('student_assessment_attempts')
            .select('*', { count: 'exact', head: true })
            .in('user_id', studentIds)
            .eq('status', 'submitted')
            .is('deleted_at', null);
        console.log('Pending submissions for these students:', studentPending);
    }
}

debugDashboard();
