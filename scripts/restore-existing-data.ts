
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl!, supabaseKey!);

async function main() {
    console.log('--- restoration v6 (Docs Support) ---');

    const rawMapping = fs.readFileSync('tmp/id_mapping.json', 'utf8');
    const oldIdToTitle: Record<string, string> = JSON.parse(rawMapping);

    const { data: currentCourses } = await supabase.from('courses').select('*').is('deleted_at', null);

    for (const [oldId, oldTitle] of Object.entries(oldIdToTitle)) {
        console.log(`\nMapping Old: "${oldTitle}" (${oldId})`);

        const course = currentCourses?.find(c => {
             const t1 = c.title.toLowerCase().replace(/[^a-z]/g, '');
             const t2 = oldTitle.toLowerCase().replace(/[^a-z]/g, '');
             return t1.includes(t2) || t2.includes(t1);
        });

        if (!course) {
            console.log(`  ❌ No match found.`);
            continue;
        }

        console.log(`  ✅ Matched to Current: "${course.title}" (${course.id})`);

        // Linking Content
        const { data: videoFiles } = await supabase.storage.from('course-videos').list(oldId);
        const { data: docFiles } = await supabase.storage.from('course-documents').list(oldId);

        const videos = videoFiles?.filter(f => f.name !== '.emptyFolderPlaceholder') || [];
        const docs = docFiles?.filter(f => f.name !== '.emptyFolderPlaceholder') || [];

        if (videos.length > 0 || docs.length > 0) {
            const { count } = await supabase.from('modules').select('*', { count: 'exact', head: true }).eq('course_id', course.id).is('deleted_at', null);
            if (count && count > 0) {
                console.log(`    ℹ️ Modules exist. Skipping record creation.`);
            } else {
                const { data: mod, error } = await supabase.from('modules').insert({
                    course_id: course.id,
                    title: `Introduction to ${course.title}`,
                    slug: `${course.slug}-intro`,
                    description: `Existing content linked from storage.`,
                    sequence: 1,
                    content_type: videos.length > 0 ? 'video' : 'text',
                    estimated_duration: 15
                }).select().single();

                if (mod) {
                    console.log(`    ✅ Module created.`);
                    if (videos.length > 0) {
                        await supabase.from('modules').update({ content_url: `${supabaseUrl}/storage/v1/object/public/course-videos/${oldId}/${videos[0].name}` }).eq('id', mod.id);
                        console.log(`      - Linked video`);
                    }
                    if (docs.length > 0) {
                        await supabase.from('module_files').insert({
                            module_id: mod.id,
                            file_name: docs[0].name,
                            file_url: `${supabaseUrl}/storage/v1/object/public/course-documents/${oldId}/${docs[0].name}`,
                            file_size: 1024,
                            file_type: 'application/pdf',
                            display_order: 1
                        });
                        console.log(`      - Linked document`);
                    }
                }
            }
        } else {
            console.log(`    ⚠️ No files found in Storage folders.`);
        }
    }
}

main();
