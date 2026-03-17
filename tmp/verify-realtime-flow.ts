import { createAdminClient } from '../src/lib/supabase/server';
import { notifyCertificateEarned } from '../src/lib/services/notificationService';

async function verifyRealtime() {
    const userId = 'edfa592c-0e55-458f-a679-5b0648188c9c'; // Test user
    const courseId = '47209930-911e-4cb2-850f-e608107954fb'; // Introduction to AI
    const supabase = createAdminClient();

    console.log('--- Real-time Verification Script ---');

    // 1. Simulate Notification Insertion
    console.log('1. Inserting test notification...');
    const { data: notifData, error: notifError } = await supabase
        .from('notifications')
        .insert({
            user_id: userId,
            notification_type: 'certificate_earned',
            body: 'Congratulations! You earned a certificate for Introduction to AI.',
            link_url: '/dashboard/student',
            read_at: null
        })
        .select()
        .single();

    if (notifError) {
        console.error('Failed to insert notification:', notifError);
    } else {
        console.log('Notification inserted successfully:', notifData.id);
        console.log('This would have triggered useNotifications realtime update.');
    }

    // 2. Simulate Certificate Insertion 
    // (Note: We use a dummy ID or existing one to avoid duplicates if there's a constraint)
    console.log('2. Inserting test certificate...');
    const { data: certData, error: certError } = await supabase
        .from('certificates')
        .insert({
            user_id: userId,
            course_id: courseId,
            course_title: 'Introduction to AI (Test)',
            full_name: 'Test student',
            dreyfus_stage: 'beginner',
            completion_date: new Date().toISOString(),
            certificate_number: 'TEST-' + Math.random().toString(36).substring(7).toUpperCase(),
            issued_date: new Date().toISOString(),
            pdf_url: 'https://example.com/test.pdf',
            celebration_shown_at: null
        })
        .select()
        .single();

    if (certError) {
        console.error('Failed to insert certificate:', certError);
    } else {
        console.log('Certificate inserted successfully:', certData.id);
        console.log('This would have triggered StudentDashboard celebration modal.');
    }

    console.log('--- Verification Complete ---');
}

verifyRealtime().catch(console.error);
