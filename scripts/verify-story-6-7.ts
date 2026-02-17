import dotenv from 'dotenv';
import path from 'path';

// Load env vars
const envPath = path.resolve(__dirname, '../.env');
const envLocalPath = path.resolve(__dirname, '../.env.local');
console.log('Loading env from:', envPath);
dotenv.config({ path: envPath });
dotenv.config({ path: envLocalPath });

console.log('NEXT_PUBLIC_SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL ? 'Set' : 'Missing');
console.log('SUPABASE_SERVICE_ROLE_KEY:', process.env.SUPABASE_SERVICE_ROLE_KEY ? 'Set' : 'Missing');

// import { createAdminClient } from '../src/lib/supabase/server';
// import { triggerCertificateGeneration } from '../src/lib/services/certificate-generation-service';

async function verifyStory6_7() {
    const { createAdminClient } = await import('../src/lib/supabase/server');
    const { triggerCertificateGeneration } = await import('../src/lib/services/certificate-generation-service');

    const supabase = createAdminClient();

    // 1. Setup a test student
    // We'll use a known test user or create one
    // 1. Setup a test student
    // We'll use a known test user or create one
    const testUserId = '77a890a2-73a5-4efd-bd09-45bf159ba52f'; // User from screenshot (manoj)
    const testCourseId = 'a6333cbc-a538-4f54-8f18-7ba87d61a8b8'; // Fundamentals of AI (Corrected)

    console.log('--- Verifying Story 6.7: Certificate Notification & Celebration ---');

    // 1.5 Simulate passed assessments
    console.log('Ensuring all assessments are passed...');
    // Get modules first
    const { data: modules, error: modError } = await supabase.from('modules').select('id').eq('course_id', testCourseId);
    if (modError) console.error('Error fetching modules:', modError);
    const moduleIds = modules?.map(m => m.id) || [];
    console.log(`Found ${moduleIds.length} modules.`);

    // Get assessments
    const { data: assessments, error: assessError } = await supabase
        .from('assessments')
        .select('id')
        .in('module_id', moduleIds)
        .eq('status', 'published')
        .is('deleted_at', null);

    if (assessError) console.error('Error fetching assessments:', assessError);

    if (assessments && assessments.length > 0) {
        console.log(`Found ${assessments.length} assessments. Marking as passed...`);
        for (const assessment of assessments) {
            // Check if already passed
            const { data: existing } = await supabase
                .from('student_assessment_attempts')
                .select('id')
                .eq('user_id', testUserId)
                .eq('assessment_id', assessment.id)
                .eq('passed', true)
                .single();

            if (!existing) {
                await supabase.from('student_assessment_attempts').insert({
                    user_id: testUserId,
                    assessment_id: assessment.id,
                    attempt_number: 1,
                    status: 'graded',
                    score: 100,
                    passed: true,
                    started_at: new Date().toISOString(),
                    submitted_at: new Date().toISOString(),
                });
                console.log(`Marked assessment ${assessment.id} as passed.`);
            }
        }
    } else {
        console.log('No assessments found for this course.');
    }

    // 1.8 Simulate module completion
    console.log('Ensuring all modules are completed...');
    if (modules && modules.length > 0) {
        for (const module of modules) {
            const { data: existingProgress } = await supabase
                .from('module_progress')
                .select('id')
                .eq('user_id', testUserId)
                .eq('module_id', module.id)
                .single();

            if (existingProgress) {
                await supabase.from('module_progress').update({
                    status: 'completed',
                    progress_percentage: 100,
                    completed_at: new Date().toISOString(),
                    supplementary_viewed: true,
                    updated_at: new Date().toISOString()
                }).eq('id', existingProgress.id);
            } else {
                await supabase.from('module_progress').insert({
                    user_id: testUserId,
                    module_id: module.id,
                    course_id: testCourseId,
                    status: 'completed',
                    progress_percentage: 100,
                    completed_at: new Date().toISOString(),
                    supplementary_viewed: true,
                    started_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                });
            }
        }
        console.log(`Marked ${modules.length} modules as completed.`);
    }

    // 1.9 Delete existing certificate TO FORCE GENERATION
    console.log('Deleting existing certificate to ensure distinct new notification...');
    const { error: deleteError } = await supabase
        .from('certificates')
        .delete()
        .eq('user_id', testUserId)
        .eq('course_id', testCourseId);

    if (deleteError) console.error('Error deleting certificate:', deleteError);
    else console.log('Existing certificate deleted (if any).');

    // 2. Trigger certificate generation
    console.log('Triggering certificate generation...');
    const result = await triggerCertificateGeneration(
        testUserId,
        testCourseId,
        new Date().toISOString()
    );

    if (!result.success) {
        console.error('Failed to trigger certificate generation:', result.error);
        if (result.assessmentsPending) {
            console.log('Note: This user may need to pass assessments first.');
        }
        return;
    }

    console.log('Certificate generated successfully:', result.certificateId);

    // 3. Verify Student Notification
    console.log('Checking student notifications...');
    const { data: notifications, error: notifError } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', testUserId)
        .eq('notification_type', 'certificate_earned')
        .order('created_at', { ascending: false })
        .limit(1);

    if (notifError || !notifications || notifications.length === 0) {
        console.error('Student notification not found!');
    } else {
        console.log('Student notification found:', notifications[0].title);
    }

    // 4. Verify Parent Notification (if link exists)
    console.log('Checking parent notifications...');
    const { data: parentLinks } = await supabase
        .from('parent_child_links')
        .select('parent_id')
        .eq('child_id', testUserId)
        .eq('status', 'active');

    if (parentLinks && parentLinks.length > 0) {
        const parentId = parentLinks[0].parent_id;
        const { data: parentNotifs } = await supabase
            .from('notifications')
            .select('*')
            .eq('user_id', parentId)
            .eq('notification_type', 'certificate_earned')
            .order('created_at', { ascending: false })
            .limit(1);

        if (parentNotifs && parentNotifs.length > 0) {
            console.log('Parent notification found:', parentNotifs[0].title);
        } else {
            console.log('Parent notification NOT found (check if student is < 18).');
        }
    } else {
        console.log('No parent link found for this test user.');
    }

    // 5. Verify Certificate Record for celebration_shown_at
    console.log('Checking certificate record...');
    const { data: certificate } = await supabase
        .from('certificates')
        .select('celebration_shown_at')
        .eq('id', result.certificateId)
        .single();

    if (certificate) {
        console.log('Certificate celebration_shown_at should be NULL:', certificate.celebration_shown_at === null);
    }

    console.log('--- Verification Complete ---');
}

// Note: This script needs to be run in a Node environment with Supabase env vars set.
verifyStory6_7().catch(console.error);
