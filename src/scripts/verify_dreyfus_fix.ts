
import { createClient } from '@supabase/supabase-js'
import path from 'path'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
    console.error('CRITICAL: Missing SUPABASE_SERVICE_ROLE_KEY in .env')
    console.error('Cannot verify database state without admin privileges.')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function verify() {
    console.log('--- Verifying Competent Stage Fix ---')

    const { data: req, error } = await supabase
        .from('dreyfus_stage_requirements')
        .select('*')
        .eq('stage', 'competent')
        .single()

    if (error) {
        console.error('Error fetching requirements:', error)
        process.exit(1)
    }

    console.log('Competent Requirements from DB:', req)

    const passing = req.required_courses === 2 && req.required_assessments === 6

    if (passing) {
        console.log('✅ VERIFICATION PASSED: Competent stage requires 2 courses and 6 assessments.')
    } else {
        console.error('❌ VERIFICATION FAILED: Requirements do not match expected values.')
        console.log(`Expected: Courses=2, Assessments=6`)
        console.log(`Actual:   Courses=${req.required_courses}, Assessments=${req.required_assessments}`)
        process.exit(1)
    }
}

verify()
