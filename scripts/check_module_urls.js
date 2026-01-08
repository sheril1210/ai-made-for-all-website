
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkModules() {
    const { data: modules, error } = await supabase
        .from('modules')
        .select('id, title, course_id, slug, content_type, content_url')
        .is('deleted_at', null);

    if (error) {
        console.error('Error:', error);
        return;
    }

    console.log('Modules with Issues (Type is Video/Mixed but URL missing):');
    modules.forEach(m => {
        const isVideo = m.content_type === 'video' || m.content_type === 'mixed';
        if (isVideo && !m.content_url) {
            console.log(`- [${m.title}] (${m.slug}) in Course ${m.course_id}`);
        }
    });

    console.log('--- End of Report ---');
    console.log('Total Modules:', modules.length);
}

checkModules();
