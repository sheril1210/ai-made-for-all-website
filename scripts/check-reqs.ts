
import { createClient } from '@supabase/supabase-js'
import 'dotenv/config'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function checkReqs() {
    const { data, error } = await supabase
        .from('dreyfus_stage_requirements')
        .select('*')

    if (error) console.error(error)
    else console.log('Requirements:', JSON.stringify(data, null, 2))
}

checkReqs()
