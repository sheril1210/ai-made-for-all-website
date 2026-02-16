
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

const envPath = path.resolve(__dirname, '../.env');
const envLocalPath = path.resolve(__dirname, '../.env.local');
dotenv.config({ path: envPath });
dotenv.config({ path: envLocalPath });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function fixCourseName() {
    console.log('--- Searching for Incorrect Course Name ---');
    const badName = 'ENV CHECK 1771265258273';

    // 1. Find the certificate
    const { data: certs, error: certError } = await supabase
        .from('certificates')
        .select('*')
        .ilike('course_title', '%ENV CHECK%');

    if (certError) {
        console.error('Error finding cert:', certError);
        return;
    }

    if (!certs || certs.length === 0) {
        console.log('No certificates found with that name.');
        return;
    }

    const cert = certs[0];
    console.log(`Found Certificate: ${cert.certificate_number} for User: ${cert.user_id}`);
    console.log(`Current Title: ${cert.course_title}`);

    // Update to "Environmental Compliance Basics"
    const newTitle = "Environmental Compliance Basics";

    console.log(`\nUpdating course title to: "${newTitle}"`);

    const { error: updateCertError } = await supabase
        .from('certificates')
        .update({ course_title: newTitle })
        .eq('id', cert.id);

    if (updateCertError) console.error('Failed to update certificate:', updateCertError);
    else console.log('Certificate updated successfully.');

    // Also try to update the course if it exists with the weird name
    if (cert.course_id) {
        const { error: updateCourseError } = await supabase
            .from('courses')
            .update({ title: newTitle })
            .eq('id', cert.course_id)
            .ilike('title', '%ENV CHECK%'); // Safety check

        if (updateCourseError) console.error('Failed to update course:', updateCourseError);
        else console.log('Course record updated successfully (if matched).');
    }
}

fixCourseName().catch(console.error);
