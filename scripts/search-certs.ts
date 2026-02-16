import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

const supabase = createClient(supabaseUrl!, supabaseServiceKey!)

async function searchCerts() {
    const certNumbers = ['AIFA-2026-68E21E9D', 'AIFA-2026-B649577D', 'AIFA-2026-D3B123D9']
    console.log(`Searching for certificate numbers: ${certNumbers.join(', ')}`)

    const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .in('certificate_number', certNumbers)

    if (error) {
        console.error('Error:', error)
        return
    }

    console.log('Results:', JSON.stringify(data, null, 2))
}

searchCerts()
