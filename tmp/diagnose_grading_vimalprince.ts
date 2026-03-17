
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';
const teacherId = 'd073abd7-3a03-4937-a6da-4813fc19fab9'; // vimalprince

async function diagnose() {
    const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    console.log('--- DIAGNOSTICS FOR vimalprince (' + teacherId + ') ---');

    // 1. Relevant Courses
    const [ { data: created }, { data: shared }, { data: system } ] = await Promise.all([
      supabaseAdmin.from('courses').select('id, title').eq('created_by', teacherId).is('deleted_at', null),
      supabaseAdmin.from('teacher_shared_courses').select('id, course_id, shared_with, shared_by').or(`shared_by.eq.${teacherId},shared_with.eq.${teacherId}`).is('deleted_at', null),
      supabaseAdmin.from('courses').select('id, title').is('created_by', null).is('deleted_at', null)
    ]);

    const relevantCourseIds = Array.from(new Set([
      ...(created || []).map(c => c.id),
      ...(shared || []).map(s => s.course_id),
      ...(system || []).map(c => c.id)
    ]));

    console.log('\n[1] Relevant Course Count:', relevantCourseIds.length);
    console.log('Created:', created?.map(c => `${c.title} (${c.id})`));
    console.log('Shared entries:', JSON.stringify(shared, null, 2));
    console.log('System courses:', system?.map(c => `${c.title} (${c.id})`));

    // 2. Submissions
    console.log('\n[2] Fetching ALL submitted assessments in system...');
    const { data: allSubmitted } = await supabaseAdmin
        .from('student_assessment_attempts')
        .select(`
            id, 
            status, 
            assessment_id, 
            assessments (
                id,
                title, 
                module_id, 
                modules (
                    id, 
                    title, 
                    course_id
                )
            )
        `)
        .eq('status', 'submitted')
        .is('deleted_at', null);

    console.log('Total submitted assessments found:', allSubmitted?.length || 0);
    allSubmitted?.forEach((a: any) => {
        const assessment = Array.isArray(a.assessments) ? a.assessments[0] : a.assessments;
        const module = Array.isArray(assessment?.modules) ? assessment.modules[0] : assessment?.modules;
        const courseId = module?.course_id;
        const isIncluded = relevantCourseIds.includes(courseId);
        console.log(`- Attempt ${a.id}: Assessment "${assessment?.title}", Module Course ${courseId} -> Included? ${isIncluded}`);
    });

    // 3. Classes
    const { data: classes } = await supabaseAdmin
        .from('teacher_classes')
        .select('id, class_name')
        .eq('teacher_id', teacherId)
        .is('deleted_at', null);
    console.log('\n[3] Classes for teacher:', classes);
}

diagnose();
