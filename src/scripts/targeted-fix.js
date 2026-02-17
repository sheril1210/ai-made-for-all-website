
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
require('dotenv').config({ path: '.env' });

// We use the ADMIN client to be able to bypass RLS and use the service
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function run() {
    const userId = '06b51c41-d79c-4ff9-b488-762dd3e8daae';
    const courseId = 'a6333cbc-a538-4f54-8f18-7ba87d61a8b8';
    const completedAt = '2026-02-13T08:59:15.916342+00:00';

    console.log(`Manually triggering certificate for User ${userId}...`);

    // We can't easily import the ESM service in CJS script without issues
    // So we call the API via fetch, making sure it points to the LOCAL server
    // Assuming the dev server is NOT running, we might need a different approach.
    // Actually, I'll try to use a script that can EXECUTE the logic.

    // Alternative: Use an RPC or a dedicated script that uses the existing service.
    // If I use ts-node, I can use imports.
}
run();
