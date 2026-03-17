
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl!, supabaseKey!);

async function main() {
    const buckets = ['course-videos', 'course-documents'];
    for (const bucket of buckets) {
        console.log(`\n--- Bucket: ${bucket} ---`);
        const { data: root, error: rootError } = await supabase.storage.from(bucket).list();
        if (rootError) {
          console.error('Error listing root:', rootError);
          continue;
        }

        for (const item of root || []) {
            console.log(`[Root] ${item.name} (${item.id ? 'File' : 'Folder?'})`);
            // Attempt to list inside if it's likely a folder
            const { data: sub } = await supabase.storage.from(bucket).list(item.name);
            sub?.forEach(s => console.log(`  - ${item.name}/${s.name}`));
        }
    }
}

main();
