
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

async function getExactQuestion() {
    const { data: qs, error } = await supabase
        .from('qa_questions')
        .select('*')
        .ilike('title', '%Deep Learning%')

    if (error) {
        console.error('Error:', error)
        return
    }

    console.log('JSON_START')
    console.log(JSON.stringify(qs, null, 2))
    console.log('JSON_END')
}

getExactQuestion()
