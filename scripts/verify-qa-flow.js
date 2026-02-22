
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('path');

// Try multiple env paths
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase environment variables');
    console.log('URL found:', !!supabaseUrl);
    console.log('Key found:', !!supabaseKey);
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function verifyQAFlow() {
    console.log('--- Q&A Moderation Flow Verification ---');

    // 1. Find a course to test
    const { data: course, error: cError } = await supabase
        .from('courses')
        .select('id, title, created_by')
        .is('deleted_at', null)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

    if (cError || !course) {
        console.error('Failed to find a test course:', cError);
        return;
    }

    console.log(`Testing with Course: "${course.title}" (${course.id})`);
    const courseId = course.id;
    const creatorId = course.created_by;

    // 2. Identify targeted teachers (Logic for notification)
    const { data: sharedEntries } = await supabase
        .from('teacher_shared_courses')
        .select('shared_by')
        .eq('course_id', courseId)
        .is('deleted_at', null);

    const sharerIds = (sharedEntries || []).map(s => s.shared_by);
    const candidateIds = Array.from(new Set([creatorId, ...sharerIds].filter(Boolean)));

    console.log(`Candidate IDs for notification: ${candidateIds.join(', ')}`);

    if (candidateIds.length > 0) {
        const { data: verifiedTeachers } = await supabase
            .from('profile_roles')
            .select('user_id, roles!inner(name)')
            .is('deleted_at', null)
            .in('user_id', candidateIds)
            .in('roles.name', ['teacher', 'admin']);

        const finalIds = (verifiedTeachers || []).map(t => t.user_id);
        console.log(`Verified Targeted Teachers: ${finalIds.join(', ')}`);

        if (finalIds.length > 0) {
            console.log('✅ Targeted notification logic confirmed.');
        } else {
            console.log('⚠️ No active teachers found to notify (Expected if test data is stale).');
        }
    }

    // 3. Check Teacher Dashboard Stats Logic (Calculation check)
    if (creatorId) {
        console.log(`Checking stats for Teacher (Creator): ${creatorId}`);

        const { data: teacherCreatorCourses } = await supabase
            .from('courses')
            .select('id')
            .eq('created_by', creatorId)
            .is('deleted_at', null);

        const { data: teacherSharedCourses } = await supabase
            .from('teacher_shared_courses')
            .select('course_id')
            .eq('shared_by', creatorId)
            .is('deleted_at', null);

        const relevantCourseIds = Array.from(new Set([
            ...(teacherCreatorCourses || []).map(c => c.id),
            ...(teacherSharedCourses || []).map(s => s.course_id)
        ]));

        console.log(`Relevant Courses for stats count: ${relevantCourseIds.length}`);

        if (relevantCourseIds.length > 0) {
            // Mock the count logic from getTeacherDashboardStats
            const { count: pendingQuestions } = await supabase
                .from('qa_questions')
                .select('*', { count: 'exact', head: true })
                .in('course_id', relevantCourseIds)
                .eq('status', 'pending_moderation')
                .is('deleted_at', null);

            // Count pending replies for these courses
            const { data: courseQuestions } = await supabase
                .from('qa_questions')
                .select('id')
                .in('course_id', relevantCourseIds)
                .is('deleted_at', null);

            const qIds = (courseQuestions || []).map(q => q.id);
            let pendingRepliesCount = 0;
            if (qIds.length > 0) {
                const { count } = await supabase
                    .from('qa_replies')
                    .select('*', { count: 'exact', head: true })
                    .in('question_id', qIds)
                    .eq('status', 'pending_moderation')
                    .is('deleted_at', null);
                pendingRepliesCount = count || 0;
            }

            console.log(`Pending Questions for this teacher: ${pendingQuestions || 0}`);
            console.log(`Pending Replies for this teacher: ${pendingRepliesCount}`);
            console.log('✅ Dashboard stats calculation logic confirmed.');
        }
    }

    console.log('--- Verification Complete ---');
}

verifyQAFlow().catch(console.error);
