
import { createClient } from '@supabase/supabase-js'
import { getLearningHistory } from '../src/lib/db/history'
import 'dotenv/config'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase environment variables')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function debugHistory() {
    // 1. Get a user (or specific one if we knew the ID)
    // Let's try to find a user with some progress.
    const { data: users, error: userError } = await supabase
        .from('dreyfus_progression')
        .select('user_id, current_stage')
        .neq('current_stage', 'beginner') // Find someone who advanced
        .limit(1)

    if (userError) {
        console.error('Error fetching users:', userError)
        return
    }

    if (!users || users.length === 0) {
        console.log('No users found with stage > beginner.')
        // Fallback to any user
        const { data: anyUser } = await supabase.from('enrollments').select('user_id').limit(1).single()
        if (anyUser) {
            console.log('Falling back to user:', anyUser.user_id)
            await analyzeUser(anyUser.user_id)
        }
        return
    }

    const userId = users[0].user_id
    await analyzeUser(userId)
}

async function analyzeUser(userId: string) {
    console.log('Analyzing User:', userId)

    // 2. Fetch Requirements
    const { data: requirements } = await supabase.from('dreyfus_stage_requirements').select('*')
    console.log('Requirements:', JSON.stringify(requirements, null, 2))

    // 3. Fetch Completed Courses
    const { data: enrollments } = await supabase
        .from('enrollments')
        .select(`
            id,
            completed_at,
            courses (title, dreyfus_stage)
        `)
        .eq('user_id', userId)
        .eq('status', 'completed')
        .is('deleted_at', null)

    console.log('Completed Courses:', JSON.stringify(enrollments, null, 2))

    // 4. Run getLearningHistory
    console.log('--- Running getLearningHistory ---')
    const { data: history, error } = await getLearningHistory(userId, {}, supabase)

    if (error) {
        console.error('Error in getLearningHistory:', error)
    } else {
        const stageEvents = history.filter(e => e.type === 'stage_advancement')
        console.log('Stage Advancement Events:', JSON.stringify(stageEvents, null, 2))

        console.log('All Events Types:', history.map(e => `${e.type} (${e.timestamp})`))
    }
}

debugHistory()
