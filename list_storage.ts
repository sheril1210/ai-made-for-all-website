
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl!, supabaseKey!);

async function main() {
    const buckets = ['course-thumbnails', 'course-videos', 'course-documents', 'module-images'];
    for (const bucket of buckets) {
        console.log(`--- Bucket: ${bucket} ---`);
        const { data, error } = await supabase
            .storage
            .from(bucket)
            .list('', { limit: 100 });

        if (error) {
            console.error(`Error listing ${bucket}:`, error.message);
        } else {
            data?.forEach(file => console.log(`${file.name} (${file.metadata?.mimetype || 'unknown'})`));
        }
    }
}

main();
