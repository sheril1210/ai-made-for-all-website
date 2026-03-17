
import { createClient } from '@supabase/supabase-js';

// Standalone diagnostic script
const SUPABASE_URL = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';
const teacherId = 'a4f341ce-d68a-4761-be46-3472ae895cda';

async function diagnose() {
    const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
        auth: { autoRefreshToken: false, persistSession: false }
    });

    console.log('--- STANDALONE DIAGNOSTICS ---');

    // 1. Check classes
    const { data: classes } = await supabaseAdmin
        .from('teacher_classes')
        .select('*')
        .eq('teacher_id', teacherId)
        .is('deleted_at', null);
    
    console.log('\n[1] Classes for Vimal:', classes?.length || 0);

    // 2. Relevant Courses
    const [ { data: created }, { data: shared }, { data: system } ] = await Promise.all([
      supabaseAdmin.from('courses').select('id, title').eq('created_by', teacherId).is('deleted_at', null),
      supabaseAdmin.from('teacher_shared_courses').select('id, course_id').eq('shared_by', teacherId).is('deleted_at', null),
      supabaseAdmin.from('courses').select('id, title').is('created_by', null).is('deleted_at', null)
    ]);

    const relevantCourseIds = Array.from(new Set([
      ...(created || []).map(c => c.id),
      ...(shared || []).map(s => s.course_id),
      ...(system || []).map(c => c.id)
    ]));

    console.log('\n[2] Relevant Course Count:', relevantCourseIds.length);
    console.log('Created:', created?.map(c => c.title));
    console.log('Shared entries count:', shared?.length || 0);
    console.log('System courses count:', system?.length || 0);

    // 3. Submissions
    console.log('\n[3] Fetching submitted assessments...');
    const { data: allSubmitted, error: submitError } = await supabaseAdmin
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

    if (submitError) {
        console.error('Error:', submitError);
    } else {
        console.log('Total submitted assessments found:', allSubmitted?.length || 0);
        allSubmitted?.forEach((a: any) => {
            const assessment = Array.isArray(a.assessments) ? a.assessments[0] : a.assessments;
            const module = Array.isArray(assessment?.modules) ? assessment.modules[0] : assessment?.modules;
            const courseId = module?.course_id;
            const isIncluded = relevantCourseIds.includes(courseId);
            console.log(`- Attempt ${a.id}: Assessment "${assessment?.title}", Module Course ${courseId} -> Included? ${isIncluded}`);
        });
    }

    // 4. Check teacher_shared_courses logic
    // Are we sure 'shared_by' is the right column? Or is it 'shared_with'?
    const { data: sharedToVimal } = await supabaseAdmin
        .from('teacher_shared_courses')
        .select('*')
        .or(`shared_by.eq.${teacherId},teacher_id.eq.${teacherId}`)
        .is('deleted_at', null);
    
    console.log('\n[4] Shared courses (any role for Vimal):', sharedToVimal?.length || 0);
    if (sharedToVimal && sharedToVimal.length > 0) {
        console.log('Shared entries:', JSON.stringify(sharedToVimal, null, 2));
    }
}

diagnose();
