
process.env.SUPABASE_SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU0Njc0NTIsImV4cCI6MjA4MTA0MzQ1Mn0.E7YlHlHlHlHlHlHlHlHlHlHlHlHlHlHlHlHlHlHlHlH';

import { createAdminClient } from '../src/lib/supabase/server';

const teacherId = 'd073abd7-3a03-4937-a6da-4813fc19fab9'; // vimalprince

async function debugDashboardFull() {
    console.log('--- DEEP DEBUGGING PENDING GRADING ---');
    const supabaseAdmin = createAdminClient();

    // 1. Get teacher's relevant courses
    const [ 
      { data: createdCourses }, 
      { data: classSharedCourses }, 
      { data: systemCourses },
      { data: adminCreatedCourses }
    ] = await Promise.all([
      supabaseAdmin.from('courses').select('id, title').eq('created_by', teacherId).is('deleted_at', null),
      supabaseAdmin.from('teacher_classes')
        .select('teacher_shared_courses(course_id)')
        .eq('teacher_id', teacherId)
        .is('deleted_at', null),
      supabaseAdmin.from('courses').select('id, title').is('created_by', null).is('deleted_at', null),
      supabaseAdmin.from('courses')
        .select('id, title, profiles!inner(profile_roles!inner(roles!inner(name)))')
        .eq('profiles.profile_roles.roles.name', 'admin')
        .is('deleted_at', null)
    ]);

    const classSharedCourseIds = (classSharedCourses || [])
      .flatMap(c => (c.teacher_shared_courses as any[] || []).map(sc => sc.course_id));

    const relevantCourseIds = Array.from(new Set([
      ...(createdCourses || []).map(c => c.id),
      ...classSharedCourseIds,
      ...(systemCourses || []).map(c => c.id),
      ...(adminCreatedCourses || []).map(c => c.id)
    ]));

    console.log('Teacher Relevant Course IDs Count:', relevantCourseIds.length);

    // 2. Get ALL submitted attempts and their associated course_id
    const { data: allSubmitted } = await supabaseAdmin
        .from('student_assessment_attempts')
        .select('id, user_id, status, assessment_id, assessments(title, modules(course_id))')
        .eq('status', 'submitted')
        .is('deleted_at', null);

    console.log('Total pending submissions in system:', allSubmitted?.length || 0);

    if (allSubmitted) {
        allSubmitted.forEach(a => {
            const assessment: any = a.assessments;
            const courseId = assessment?.modules?.course_id || (Array.isArray(assessment?.modules) ? assessment.modules[0]?.course_id : null);
            const isRelevant = relevantCourseIds.includes(courseId);
            
            console.log(`Submission ${a.id}:`);
            console.log(`  Student: ${a.user_id}`);
            console.log(`  Assessment: ${assessment?.title}`);
            console.log(`  Course ID: ${courseId}`);
            console.log(`  Is Relevant to Teacher: ${isRelevant}`);
        });
    }

    // 3. Get student IDs in teacher's classes
    const { data: classStudentsData } = await supabaseAdmin
      .from('teacher_classes')
      .select('teacher_class_students(student_id)')
      .eq('teacher_id', teacherId);

    const studentIds = Array.from(new Set(
      (classStudentsData || [])
        .flatMap(cs => (cs.teacher_class_students as any[] || []).map(s => s.student_id))
    ));

    console.log('\nTeacher Class Students Count:', studentIds.length);
    if (allSubmitted && studentIds.length > 0) {
        const intersection = allSubmitted.filter(a => studentIds.includes(a.user_id));
        console.log('Submissions from students in teacher classes:', intersection.length);
    }
}

debugDashboardFull();
