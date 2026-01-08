const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const crypto = require('crypto');
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase environment variables');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function createFreshConsent() {
    // First, get a student ID
    const { data: students, error: studentError } = await supabase
        .from('students')
        .select('id')
        .limit(1);

    if (studentError || !students || students.length === 0) {
        console.error('No students found. Please create a student account first.');
        return;
    }

    const studentId = students[0].id;
    console.log('Using student ID:', studentId);

    // Generate new token
    const consentToken = crypto.randomUUID();
    const tokenExpiresAt = new Date();
    tokenExpiresAt.setDate(tokenExpiresAt.getDate() + 7); // 7 days expiry

    // Check if consent already exists for this student
    const { data: existing } = await supabase
        .from('parental_consents')
        .select('id')
        .eq('student_id', studentId)
        .maybeSingle();

    let result;
    if (existing) {
        // Update existing
        const { data, error } = await supabase
            .from('parental_consents')
            .update({
                parent_email: 'parent@example.com',
                consent_token: consentToken,
                token_expires_at: tokenExpiresAt.toISOString(),
                consent_given_at: null,
                parent_name: null
            })
            .eq('id', existing.id)
            .select()
            .single();

        if (error) {
            console.error('Error updating consent:', error);
            return;
        }
        result = data;
        console.log('✅ Updated existing consent record');
    } else {
        // Create new
        const { data, error } = await supabase
            .from('parental_consents')
            .insert({
                student_id: studentId,
                parent_email: 'parent@example.com',
                consent_token: consentToken,
                token_expires_at: tokenExpiresAt.toISOString(),
            })
            .select()
            .single();

        if (error) {
            console.error('Error creating consent:', error);
            return;
        }
        result = data;
        console.log('✅ Created new consent record');
    }

    console.log('\n🎉 SUCCESS! Use this URL:\n');
    console.log(`http://localhost:3000/parental-consent/verify?token=${consentToken}`);
    console.log('\nToken:', consentToken);
    console.log('Expires:', tokenExpiresAt.toISOString());
}

createFreshConsent();
