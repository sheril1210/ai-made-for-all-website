
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseKey)

async function publish() {
    const assessmentId = '63c6c17d-4dfc-47b2-9c73-1d33757286b2'
    console.log(`Publishing assessment ${assessmentId}...`)

    const { data, error } = await supabase
        .from('assessments')
        .update({ status: 'published' })
        .eq('id', assessmentId)
        .select()

    if (error) {
        console.error('Update error:', error)
    } else {
        console.log('Update successful:', data)
    }
}

publish()
