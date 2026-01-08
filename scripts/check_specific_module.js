
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkModule() {
    const moduleSlug = 'ethical-considerations-in-ai';

    console.log(`Checking module: ${moduleSlug}`);

    const { data: moduleData, error } = await supabase
        .from('modules')
        .select('*')
        .eq('slug', moduleSlug)
        .single();

    if (error) {
        console.error('Error fetching module:', error);
        return;
    }

    console.log('Module Data:');
    console.log(`- Title: ${moduleData.title}`);
    console.log(`- Type: ${moduleData.content_type}`); // This is the key
    console.log(`- URL: ${moduleData.content_url}`);
    console.log(`- ID: ${moduleData.id}`);
    console.log(`- Course ID: ${moduleData.course_id}`);
}

checkModule();
