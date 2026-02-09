
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars');
    process.exit(1);
}

// Service role client for setup/teardown
const adminClient = createClient(supabaseUrl, supabaseKey);

async function main() {
    console.log('--- Starting Student Access Verification ---');

    // 1. Setup: Create Student
    const studentEmail = `student_test_${Date.now()}@example.com`;
    const studentPassword = 'Password123!';

    const { data: studentAuth, error: createError } = await adminClient.auth.admin.createUser({
        email: studentEmail,
        password: studentPassword,
        email_confirm: true
    });

    if (createError) {
        console.error('Error creating student:', createError);
        return;
    }
    const studentId = studentAuth.user.id;
    console.log(`Created Student: ${studentId}`);

    // Create a Profile for the student
    const { error: profileError } = await adminClient.from('profiles').upsert({ id: studentId, full_name: 'Test Student' });
    if (profileError) {
        console.error('Error creating profile:', profileError);
    }
    // Assign 'student' role in profile_roles
    const { data: roles } = await adminClient.from('roles').select('id').eq('name', 'student').single();
    if (roles) {
        await adminClient.from('profile_roles').insert({ user_id: studentId, role_id: roles.id });
    }

    // Get a module
    const { data: moduleData } = await adminClient.from('modules').select('id').limit(1).single();
    if (!moduleData) {
        console.error('No modules found');
        await adminClient.auth.admin.deleteUser(studentId);
        return;
    }

    // Create Standard Assessment (Active)
    const { data: assessment } = await adminClient.from('assessments').insert({
        module_id: moduleData.id,
        title: 'Access Test Assessment',
        assessment_type: 'mcq',
        passing_score: 50,
        status: 'published'
    }).select().single();
    console.log(`Created Assessment: ${assessment.id}`);

    // Create a Question
    await adminClient.from('questions').insert({
        assessment_id: assessment.id,
        sequence: 1,
        question_type: 'mcq',
        question_text: 'Test Question?',
        points: 10
    }).select().single();

    // Create Attempt
    const { error: attemptError } = await adminClient.from('student_assessment_attempts').insert({
        user_id: studentId,
        assessment_id: assessment.id,
        status: 'submitted',
        attempt_number: 1
    });

    if (attemptError) {
        console.error('Error creating attempt:', attemptError);
        await adminClient.from('assessments').delete().eq('id', assessment.id);
        await adminClient.auth.admin.deleteUser(studentId);
        return;
    }

    // Create Student Client
    const { data: signInData } = await adminClient.auth.signInWithPassword({
        email: studentEmail,
        password: studentPassword
    });
    const studentClient = createClient(supabaseUrl, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
        global: { headers: { Authorization: `Bearer ${signInData.session?.access_token}` } }
    });

    // TEST 1: Access ACTIVE assessment (Should succeed)
    const { data: activeAccess, error: activeError } = await studentClient
        .from('assessments')
        .select('id')
        .eq('id', assessment.id)
        .single();

    if (activeError || !activeAccess) {
        console.error('FAILURE: Student cannot access ACTIVE assessment.');
    } else {
        console.log('SUCCESS: Student can access ACTIVE assessment.');
    }

    // Create a PRE-ARCHIVED assessment to test access (bypassing update trigger issues)
    console.log('Creating pre-archived assessment...');
    const { data: archivedAssessment, error: insertAAError } = await adminClient.from('assessments').insert({
        module_id: moduleData.id,
        title: 'Archived Assessment Test',
        assessment_type: 'mcq',
        passing_score: 50,
        status: 'archived',
        deleted_at: new Date().toISOString()
    }).select().single();

    if (insertAAError) {
        console.error('Error inserting archived assessment:', insertAAError);
        // Cleanup attempt
        await adminClient.from('assessments').delete().eq('id', assessment.id);
        await adminClient.auth.admin.deleteUser(studentId);
        return;
    }

    console.log(`Created Pre-Archived Assessment: ${archivedAssessment.id}`);

    // Create a Question for it
    await adminClient.from('questions').insert({
        assessment_id: archivedAssessment.id,
        sequence: 1,
        question_type: 'mcq',
        question_text: 'Archived Question?',
        points: 10
    });

    // Create an Attempt for this archived assessment (Historical data)
    const { error: archivedAttemptError } = await adminClient.from('student_assessment_attempts').insert({
        user_id: studentId,
        assessment_id: archivedAssessment.id,
        status: 'submitted',
        attempt_number: 1
    });
    if (archivedAttemptError) {
        console.error('Error creating attempt for archived assessment:', archivedAttemptError);
    }

    // TEST 2: Access ARCHIVED assessment
    const { data: archivedAccess, error: archivedError } = await studentClient
        .from('assessments')
        .select('id')
        .eq('id', archivedAssessment.id)
        .single();

    if (archivedError) {
        console.log('EXPECTED FAILURE (Current State): Student cannot access ARCHIVED assessment.', archivedError.message);
    } else if (!archivedAccess) {
        console.log('EXPECTED FAILURE (Current State): Student cannot access ARCHIVED assessment (No data returned).');
    } else {
        console.log('UNEXPECTED SUCCESS: Student CAN access ARCHIVED assessment already?');
    }

    // TEST 3: Access Questions of ARCHIVED assessment
    const { data: questionAccess, error: questionError } = await studentClient
        .from('questions')
        .select('id')
        .eq('assessment_id', archivedAssessment.id);

    if (questionError || !questionAccess || questionAccess.length === 0) {
        console.log('EXPECTED FAILURE (Current State): Student cannot access Questions of ARCHIVED assessment.');
    } else {
        console.log('UNEXPECTED SUCCESS: Student CAN access Questions of ARCHIVED assessment.');
    }

    // Cleanup
    console.log('Cleaning up...');
    try {
        await adminClient.from('assessments').delete().eq('id', assessment.id);
    } catch (e) { console.error('Error cleaning assessment', e); }
    try {
        await adminClient.from('assessments').delete().eq('id', archivedAssessment.id);
    } catch (e) { console.error('Error cleaning archived assessment', e); }

    try {
        await adminClient.auth.admin.deleteUser(studentId);
    } catch (e) { console.error('Error cleaning student', e); }

    console.log('Done.');
}

main();
