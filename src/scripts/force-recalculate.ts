
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI";

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function run() {
    console.log('Fetching profiles...');
    const { data: profiles, error: pError } = await supabase
        .from('profiles')
        .select('id, full_name');

    if (pError) {
        console.error('Error fetching profiles:', pError);
        return;
    }

    console.log(`Recalculating for ${profiles?.length} profiles...`);
    for (const profile of profiles || []) {
        console.log(`Recalculating for ${profile.full_name} (${profile.id})...`);
        const { error: rError } = await supabase.rpc('recalculate_dreyfus_progress', {
            p_user_id: profile.id
        });

        if (rError) {
            console.error(`Error for ${profile.full_name}:`, rError.message);
        } else {
            console.log(`Success for ${profile.full_name}`);
        }
    }

    console.log('Search for Daisy specifically to verify...');
    const { data: daisyProg } = await supabase
        .from('dreyfus_progression')
        .select('*')
        .ilike('profiles(full_name)', '%daisy%')
        .single();

    if (daisyProg) {
        console.log('Daisy Progression after fix:', daisyProg);
    }
}

run();
