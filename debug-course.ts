require('dotenv').config({ path: '.env' });
const { createAdminClient } = require('./src/lib/supabase/server');

async function debugCourse() {
    const supabase = createAdminClient()
    const courseId = '429724f9-48e2-4b26-80b5-0f393afb3f1a'

    console.log(`--- Course Details for ${courseId} ---`)
    const { data: course, error } = await supabase
        .from('courses')
        .select('*')
        .eq('id', courseId)
        .single()

    if (error) {
        console.error('Error fetching course:', error)
    } else {
        console.log(JSON.stringify(course, null, 2))
    }
}

debugCourse().catch(console.error)
