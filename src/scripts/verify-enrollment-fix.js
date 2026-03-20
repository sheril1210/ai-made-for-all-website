
import { createClient } from '@supabase/supabase-js';
import { createEnrollment, completeEnrollment, isUserEnrolledInCourse } from '../lib/db/enrollments';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });


const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function verify() {
    const testUserId = 'eb67dad8-fae8-4bfa-854e-ddbd417e8969'; // infant1210@gmail.com
    const testCourseId = 'a6333cbc-a538-4f54-8f18-7ba87d61a8b8'; // Fundamentals of AI

    console.log('--- Verification Started ---');

    // 1. Ensure course exists
    const { data: course } = await supabase.from('courses').select('title').eq('id', testCourseId).single();
    console.log(`Testing with course: ${course.title}`);

    // 2. Set to completed
    console.log('Setting enrollment to completed...');
    const { data: enrollmentBefore } = await supabase
        .from('enrollments')
        .select('id')
        .eq('user_id', testUserId)
        .eq('course_id', testCourseId)
        .maybeSingle();

    if (enrollmentBefore) {
        await completeEnrollment(enrollmentBefore.id, supabase);
    } else {
        const { data: newE } = await createEnrollment({ user_id: testUserId, course_id: testCourseId }, supabase);
        await completeEnrollment(newE.id, supabase);
    }

    const { enrollment: e1 } = await isUserEnrolledInCourse(testUserId, testCourseId, supabase);
    console.log(`Status before re-enrollment: ${e1.status}, Progress: ${e1.progress_percentage}%`);

    // 3. Re-enroll
    console.log('Re-enrolling...');
    await createEnrollment({ user_id: testUserId, course_id: testCourseId }, supabase);

    // 4. Check result
    const { enrollment: e2 } = await isUserEnrolledInCourse(testUserId, testCourseId, supabase);
    console.log(`Status after re-enrollment: ${e2.status}, Progress: ${e2.progress_percentage}%`);

    if (e2.status === 'active' && e2.progress_percentage === 0) {
        console.log('✅ SUCCESS: Status reset to active and progress to 0.');
    } else {
        console.error('❌ FAILURE: Status or progress did not reset correctly.');
    }
}

verify();
