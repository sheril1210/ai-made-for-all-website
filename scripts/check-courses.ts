
import { createClient } from '@supabase/supabase-js'
import 'dotenv/config'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function checkCourses() {
    const { data: courses, error } = await supabase
        .from('courses')
        .select('id, title, dreyfus_stage')
        .limit(5)

    if (error) console.error(error)
    else console.log('Courses:', JSON.stringify(courses, null, 2))
}

checkCourses()
