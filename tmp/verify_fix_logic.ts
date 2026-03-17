
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';
const teacherId = 'd073abd7-3a03-4937-a6da-4813fc19fab9'; // vimalprince

async function verifyLogic() {
    const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    console.log('--- VERIFYING LOGIC FOR vimalprince ---');

    // 1. Identify all courses relevant to this teacher
    const [ 
      { data: createdCourses }, 
      { data: classSharedCourses }, 
      { data: systemCourses },
      { data: adminCreatedCourses }
    ] = await Promise.all([
      // Courses teacher created
      supabaseAdmin.from('courses').select('id').eq('created_by', teacherId).is('deleted_at', null),
      
      // Courses shared with any of the teacher's classes
      supabaseAdmin.from('teacher_classes')
        .select('teacher_shared_courses(course_id)')
        .eq('teacher_id', teacherId)
        .is('deleted_at', null),
      
      // Truly system courses (no creator)
      supabaseAdmin.from('courses').select('id').is('created_by', null).is('deleted_at', null),
      
      // Courses created by ANY admin
      supabaseAdmin.from('courses')
        .select('id, profiles!inner(profile_roles!inner(roles!inner(name)))')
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

    console.log('Relevant Course IDs Count:', relevantCourseIds.length);

    // 2. Get pending grading count
    let pendingGradingCount = 0;
    if (relevantCourseIds.length > 0) {
      const { data: allSubmitted } = await supabaseAdmin
        .from('student_assessment_attempts')
        .select('id, assessments!inner(modules!inner(course_id))')
        .eq('status', 'submitted')
        .is('deleted_at', null);

      if (allSubmitted) {
        const filtered = allSubmitted.filter(a => {
            const assessment = Array.isArray(a.assessments) ? a.assessments[0] : a.assessments;
            const module = Array.isArray(assessment?.modules) ? assessment.modules[0] : assessment?.modules;
            const courseId = module?.course_id;
            const included = relevantCourseIds.includes(courseId);
            if (included) {
                console.log(`- Included Submission ${a.id}: Course ${courseId}`);
            }
            return included;
        });
        pendingGradingCount = filtered.length;
      }
    }

    console.log('\nFINAL PENDING GRADING COUNT:', pendingGradingCount);
}

verifyLogic();
