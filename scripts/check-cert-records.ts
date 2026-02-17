import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'
import path from 'path'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase environment variables')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function checkCertificates() {
    const userId = '85068bc4-f06a-4eae-a848-5fff68780388'
    console.log(`Checking certificates for user: ${userId}`)

    const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .eq('user_id', userId)

    if (error) {
        console.error('Error fetching certificates:', error)
        return
    }

    console.log('Certificates found:', JSON.stringify(data, null, 2))
}

checkCertificates()
