
import { createAdminClient } from '../lib/supabase/server';

async function diagnose() {
    const teacherId = 'a4f341ce-d68a-4761-be46-3472ae895cda'; // Vimal's ID from verify-vimal.ts
    const supabaseAdmin = createAdminClient();

    console.log('--- DIAGNOSTICS FOR TEACHER:', teacherId, '---');

    // 1. Check classes
    const { data: classes, error: classError } = await supabaseAdmin
        .from('teacher_classes')
        .select('*')
        .eq('teacher_id', teacherId)
        .is('deleted_at', null);
    
    console.log('\n[1] Classes for Teacher:', classes?.length || 0);
    console.log(JSON.stringify(classes, null, 2));

    // 2. Check relevant courses
    const [ { data: createdCourses }, { data: sharedCourses }, { data: systemCourses } ] = await Promise.all([
      supabaseAdmin.from('courses').select('id, title').eq('created_by', teacherId).is('deleted_at', null),
      supabaseAdmin.from('teacher_shared_courses').select('course_id').eq('shared_by', teacherId).is('deleted_at', null),
      supabaseAdmin.from('courses').select('id, title').is('created_by', null).is('deleted_at', null)
    ]);

    const relevantCourseIds = Array.from(new Set([
      ...(createdCourses || []).map(c => c.id),
      ...(sharedCourses || []).map(s => s.course_id),
      ...(systemCourses || []).map(c => c.id)
    ]));

    console.log('\n[2] Relevant Course IDs Count:', relevantCourseIds.length);
    console.log('Relevant Course IDs:', relevantCourseIds);
    console.log('Created Courses:', createdCourses?.map(c => `${c.title} (${c.id})`));
    console.log('Shared Courses:', sharedCourses);
    console.log('System Courses:', systemCourses?.map(c => `${c.title} (${c.id})`));

    // 3. Check ALL submitted assessments
    const { data: allSubmitted, error: submitError } = await supabaseAdmin
        .from('student_assessment_attempts')
        .select('id, status, assessment_id, assessments!inner(title, module_id, modules!inner(id, title, course_id))')
        .eq('status', 'submitted')
        .is('deleted_at', null);

    if (submitError) console.error('Error fetching submissions:', submitError);

    console.log('\n[3] Total Submitted Assessments in System:', allSubmitted?.length || 0);
    if (allSubmitted && allSubmitted.length > 0) {
        console.log('First submission sample structure:');
        console.log(JSON.stringify(allSubmitted[0], null, 2));
        
        const filtered = allSubmitted.filter(a => {
            const assessment = Array.isArray(a.assessments) ? a.assessments[0] : a.assessments;
            const foundModule = Array.isArray(assessment?.modules) ? assessment.modules[0] : assessment?.modules;
            const courseId = foundModule?.course_id;
            const isIncluded = relevantCourseIds.includes(courseId);
            console.log(`Checking submission ${a.id}: Course ${courseId} -> Included? ${isIncluded}`);
            return isIncluded;
        });
        console.log('Filtered Count:', filtered.length);
    } else {
        // Let's check if there are ANY attempts at all
        const { count: anyAttempts } = await supabaseAdmin
            .from('student_assessment_attempts')
            .select('*', { count: 'exact', head: true });
        console.log('Total attempts in table (any status):', anyAttempts);
        
        const { data: recentAttempts } = await supabaseAdmin
            .from('student_assessment_attempts')
            .select('id, status, submitted_at, assessment_id')
            .order('created_at', { ascending: false })
            .limit(5);
        console.log('Recent attempts:', JSON.stringify(recentAttempts, null, 2));
    }

    // 4. Check teacher_shared_courses table schema/data
    const { data: shareData } = await supabaseAdmin
        .from('teacher_shared_courses')
        .select('*')
        .limit(5);
    console.log('\n[4] teacher_shared_courses sample:', JSON.stringify(shareData, null, 2));
}

diagnose();
