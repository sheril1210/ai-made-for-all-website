
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

async function findOrphanID() {
    const targetId = 'a5d11a1a-e0a5-4b9f-8116-8226ae80a239'
    console.log(`Searching for ID: ${targetId}`)

    const { data, error } = await supabase
        .from('qa_questions')
        .select('*, courses(title, slug)')
        .eq('id', targetId)
        .single()

    if (error) {
        console.log('NOT FOUND with ID a5d11a1a. Error:', error.message)
    } else {
        console.log('FOUND! Data:', JSON.stringify(data, null, 2))
    }

    // Also check with 14
    const targetId2 = 'a5d14a1a-e0a5-4b9f-8116-8226ae80a239'
    console.log(`\nSearching for ID: ${targetId2}`)
    const { data: data2, error: error2 } = await supabase
        .from('qa_questions')
        .select('*, courses(title, slug)')
        .eq('id', targetId2)
        .single()

    if (error2) {
        console.log('NOT FOUND with ID a5d14a1a. Error:', error2.message)
    } else {
        console.log('FOUND! Data:', JSON.stringify(data2, null, 2))
    }
}

findOrphanID()
