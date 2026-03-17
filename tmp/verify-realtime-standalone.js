const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load env vars manually
const env = {};
const envFiles = ['.env.local', '.env'];
for (const f of envFiles) {
    const p = path.resolve(process.cwd(), f);
    if (fs.existsSync(p)) {
        const lines = fs.readFileSync(p, 'utf8').split('\n');
        lines.forEach(line => {
            const [key, ...rest] = line.split('=');
            if (key && rest.length > 0) {
                const k = key.trim();
                if (!env[k]) {
                    env[k] = rest.join('=').trim().replace(/^"|"$/g, '');
                }
            }
        });
    }
}

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function verifyRealtime() {
    const userId = 'edfa592c-0e55-458f-a679-5b0648188c9c'; // Test user
    const courseId = '47209930-911e-4cb2-850f-e608107954fb'; // Introduction to AI

    console.log('--- Real-time Verification Script (Standalone) ---');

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
            verification_url: 'https://example.com/verify/TEST-123',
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
