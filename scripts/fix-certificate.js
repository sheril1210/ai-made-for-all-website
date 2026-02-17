const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(url, key);

async function fix() {
    const userId = '85068bc4-f06a-4eae-a848-5fff68780388';
    const courseId = 'a6333cbc-a538-4f54-8f18-7ba87d61a8b8';

    console.log('Checking for existing certificate...');
    const { data: existing } = await supabase
        .from('certificates')
        .select('*')
        .eq('user_id', userId)
        .eq('course_id', courseId)
        .single();

    if (existing) {
        console.log('Certificate already exists:', existing.id);
        return;
    }

    console.log('Fetching course data...');
    const { data: course } = await supabase.from('courses').select('title, dreyfus_stage').eq('id', courseId).single();
    const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', userId).single();

    if (!course || !profile) {
        console.error('Course or profile not found');
        return;
    }

    const certNum = `AIFA-2026-${Math.random().toString(16).substring(2, 10).toUpperCase()}`;
    const verificationUrl = `/verify/${certNum}`;

    // For the sake of unblocking the user, we'll use a placeholder PDF URL for now 
    // until the background job is fully configured in Supabase dashboard.
    const pdfUrl = `https://${process.env.NEXT_PUBLIC_SUPABASE_URL.split('//')[1]}/storage/v1/object/public/certificates/${userId}/${certNum}.pdf`;

    console.log('Creating certificate record...');
    const { data: cert, error } = await supabase.from('certificates').insert({
        certificate_number: certNum,
        user_id: userId,
        course_id: courseId,
        full_name: profile.full_name || 'Student',
        course_title: course.title,
        dreyfus_stage: course.dreyfus_stage,
        completion_date: new Date().toISOString(),
        pdf_url: pdfUrl,
        verification_url: verificationUrl
    }).select().single();

    if (error) {
        console.error('Error creating certificate:', error);
    } else {
        console.log('✅ Certificate created successfully:', cert.id);
    }
}

fix().catch(console.error);
