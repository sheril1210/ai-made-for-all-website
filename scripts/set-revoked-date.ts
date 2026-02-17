
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
    const certNum = 'AIFA-2026-E69D69C8';
    console.log(`Setting revoked_at for: ${certNum}`);

    const { data, error } = await supabase
        .from('certificates')
        .update({
            is_revoked: true,
            revoked_at: new Date().toISOString()
        })
        .eq('certificate_number', certNum)
        .select()
        .single();

    if (error) {
        console.error('Error updating certificate:', error);
        return;
    }

    console.log('Updated Certificate:', {
        number: data.certificate_number,
        is_revoked: data.is_revoked,
        revoked_at: data.revoked_at
    });
}

main();
