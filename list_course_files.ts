
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl!, supabaseKey!);

async function main() {
    const courses = [
        { id: '4d8bd705-5d73-44d5-825c-847c8c669b3a', title: 'Introduction to AI' },
        { id: '429724f9-48e2-4b26-80b5-0f393afb3f1a', title: 'Data Science' },
        { id: '2f10e7f7-7d71-4915-bd00-3265ff0f8afc', title: 'Unsupervised Learning' },
        { id: '9cd046ec-f81b-4acd-b664-e1c03f02a87d', title: 'Neural Networks' },
        { id: 'a6333cbc-a538-4f54-8f18-7ba87d61a8b8', title: 'Fundamentals of AI' },
        { id: 'd997fd5a-6617-4844-89c7-36b3d9e12cba', title: 'Machine Learning Algorithms' },
        { id: '6bd4252a-346d-41c3-8d7d-ed862ff4c2c9', title: 'Model Performance Issues' }
    ];

    const buckets = ['course-videos', 'course-documents'];

    for (const course of courses) {
        console.log(`\n=== Course: ${course.title} (${course.id}) ===`);
        for (const bucket of buckets) {
            const { data, error } = await supabase.storage.from(bucket).list(course.id);
            if (error) {
                console.error(`  Error listing ${bucket}/${course.id}:`, error.message);
            } else {
                console.log(`  [${bucket}] Found ${data?.length || 0} files:`);
                data?.forEach(f => console.log(`    - ${f.name}`));
            }
        }
    }
}

main();
