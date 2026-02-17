
import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)


async function applyFix() {
    console.log('--- Applying Competent Stage Fix ---')

    // 1. Update Competent Stage Requirements
    console.log('Updating dreyfus_stage_requirements...')
    const { error: reqError } = await supabase
        .from('dreyfus_stage_requirements')
        .upsert({
            stage: 'competent',
            required_courses: 2,
            required_assessments: 6,
            next_stage: 'proficient'
        }, { onConflict: 'stage' })

    if (reqError) {
        console.error('Error updating requirements:', reqError)
    } else {
        console.log('Success: Competent requirements updated to 2 courses / 6 assessments.')
    }

    // 2. Trigger Recalculation
    // Attempt to call the recalculation function for the specific user "daisy" if possible, or all users.
    // We can try calling the rpc 'recalculate_dreyfus_progress' if it's exposed.
    // If not, we might need to rely on the user logging in or some other trigger.

    // Let's try to find Daisy's ID first to be specific
    const { data: profiles } = await supabase
        .from('profiles')
        .select('id')
        .ilike('full_name', '%daisy%')
        .limit(1)

    if (profiles && profiles.length > 0) {
        const userId = profiles[0].id
        console.log(`Attempting to recalculate for user: ${userId}`)

        const { error: rpcError } = await supabase.rpc('recalculate_dreyfus_progress', { p_user_id: userId })

        if (rpcError) {
            console.error('RPC Error (recalculate_dreyfus_progress):', rpcError)
            console.log('Fallback: Attempting to update a dummy field to trigger potential triggers?')
        } else {
            console.log('Success: Recalculation triggered.')
        }
    } else {
        console.log('User Daisy not found, skipping specific recalculation.')
    }
}

applyFix()
