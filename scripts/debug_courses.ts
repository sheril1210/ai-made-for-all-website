
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

async function checkCourses() {
    const { data, error } = await supabase
        .from('courses')
        .select('id, title, slug')
        .is('deleted_at', null)

    if (error) {
        console.error('Error:', error)
        return
    }

    console.log('Courses in DB:')
    data.forEach(c => {
        console.log(`- ID: ${c.id} | Title: "${c.title}" | Slug: "${c.slug}"`)
    })
}

checkCourses()
