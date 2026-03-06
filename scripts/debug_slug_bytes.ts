
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

async function checkExactSlugs() {
    const { data, error } = await supabase
        .from('courses')
        .select('id, title, slug')
        .ilike('title', '%Fundamentals of AI%')

    if (error) {
        console.error('Error:', error)
        return
    }

    console.log('Courses matching "Fundamentals of AI":')
    data.forEach(c => {
        console.log(`- ID: ${c.id}`)
        console.log(`  Title: "${c.title}"`)
        console.log(`  Slug:  "${c.slug}"`)
        console.log(`  Slug Bytes: ${Buffer.from(c.slug).toString('hex')}`)
    })
}

checkExactSlugs()
