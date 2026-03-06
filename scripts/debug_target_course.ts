
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

async function checkCourse() {
    const courseId = 'a6333cbc-a538-4f54-8f18-7ba87d61a8b8'

    const { data: c, error: cError } = await supabase
        .from('courses')
        .select('id, title, slug')
        .eq('id', courseId)
        .single()

    if (cError) {
        console.error('Course Error:', cError)
        return
    }

    console.log('COURSE FOUND:', JSON.stringify(c, null, 2))
}

checkCourse()
