
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

async function verifyCertificateLogic(certificateNumber: string) {
    try {
        const { data, error } = await supabase
            .from('certificates')
            .select('*')
            .eq('certificate_number', certificateNumber)
            .is('deleted_at', null)
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return { status: 'invalid', message: 'Not found' };
            }
            throw error;
        }

        if (data.is_revoked) {
            return { status: 'revoked', certificate: data };
        }

        return { status: 'valid', certificate: data };
    } catch (error) {
        console.error('Error:', error);
        return { status: 'error', error };
    }
}

async function main() {
    const certNum = 'AIFA-2026-E69D69C8'; // Using known valid cert
    console.log(`Verifying valid certificate: ${certNum}`);

    const result = await verifyCertificateLogic(certNum);
    console.log('Result Status:', result.status);

    if (result.status === 'valid') {
        console.log('✅ SUCCESS: Certificate verified as valid.');
    } else {
        console.error('❌ FAILURE: Certificate should be valid - ' + JSON.stringify(result));
    }

    console.log('\nVerifying invalid certificate...');
    const invalidResult = await verifyCertificateLogic('AIFA-0000-INVALID');
    console.log('Result Status:', invalidResult.status);

    if (invalidResult.status === 'invalid') {
        console.log('✅ SUCCESS: Invalid certificate handled correctly.');
    } else {
        console.error('❌ FAILURE: Invalid certificate returned: ' + JSON.stringify(invalidResult));
    }
}

main();
