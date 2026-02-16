
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load env vars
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
const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, anonKey);

async function checkAnon() {
    const daisyId = '72174037-b738-45d5-9fd9-9fd3ad8a2fe2';
    console.log(`Checking progression for Daisy (${daisyId}) with ANON key...`);

    // Note: To really check as Daisy, we should sign in or use a JWT.
    // But let's see if we can even read it with just the anon key (it should fail if RLS is on and not public).

    const { data, error } = await supabase
        .from('dreyfus_progression')
        .select('*')
        .eq('user_id', daisyId);

    if (error) {
        console.error("Error with anon key:", error.message);
    } else {
        console.log("Data visible to anon key:", data);
    }
}

checkAnon();
