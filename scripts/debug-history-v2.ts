
import { createClient } from '@supabase/supabase-js'
import 'dotenv/config'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase environment variables')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function debugHistory() {
    console.log('Fetching user with dreyfus_progression...')
    const { data: users, error: userError } = await supabase
        .from('dreyfus_progression')
        .select('user_id, current_stage')
        .neq('current_stage', 'beginner')
        .limit(1)

    let userId: string
    if (userError || !users || users.length === 0) {
        console.log('No advanced user found, trying any user with enrollments.')
        const { data: anyUser } = await supabase.from('enrollments').select('user_id').eq('status', 'completed').limit(1).single()
        if (!anyUser) {
            console.log('No users with completed courses found.')
            return
        }
        userId = anyUser.user_id
    } else {
        userId = users[0].user_id
    }

    console.log('Analyzing User:', userId)

    // 1. Fetch Requirements
    const { data: requirements } = await supabase.from('dreyfus_stage_requirements').select('*')
    console.log('Requirements:', JSON.stringify(requirements, null, 2))

    // 2. Fetch Completed Courses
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

    // Transform to simpler format
    const completedCourses = enrollments?.map((e: any) => ({
        stage: e.courses?.dreyfus_stage,
        date: new Date(e.completed_at)
    })) || []

    completedCourses.sort((a, b) => a.date.getTime() - b.date.getTime())

    console.log('Completed Courses Summary:', completedCourses)

    // 3. Run Logic
    let beginnerCount = 0;
    let intermediateCount = 0;
    let competentCount = 0;
    let proficientCount = 0;
    let expertCount = 0;

    const milestones = {
        intermediate: false,
        competent: false,
        proficient: false,
        expert: false
    };

    const events: any[] = []

    for (const course of completedCourses) {
        if (course.stage === 'beginner') beginnerCount++;
        if (course.stage === 'intermediate') intermediateCount++;
        if (course.stage === 'competent') competentCount++;
        if (course.stage === 'proficient') proficientCount++;
        if (course.stage === 'expert') expertCount++;

        console.log(`Processed course (${course.stage}). Counts: Beg=${beginnerCount}, Int=${intermediateCount}`)

        // Check Intermediate Requirement (Complete N Beginners)
        const intermediateReq = requirements?.find((r: any) => r.stage === 'beginner' && r.next_stage === 'intermediate');
        if (intermediateReq && !milestones.intermediate) {
            if (beginnerCount >= intermediateReq.required_courses) {
                milestones.intermediate = true;
                events.push({
                    type: 'stage_advancement',
                    timestamp: course.date.toISOString(),
                    dreyfus_stage: 'intermediate'
                });
                console.log('>>> ADVANCEMENT DETECTED: Intermediate')
            }
        }

        // Check Competent (Complete N Intermediates)
        const competentReq = requirements?.find((r: any) => r.stage === 'intermediate' && r.next_stage === 'competent');
        if (competentReq && !milestones.competent) {
            if (intermediateCount >= competentReq.required_courses) {
                milestones.competent = true;
                events.push({
                    type: 'stage_advancement',
                    timestamp: course.date.toISOString(),
                    dreyfus_stage: 'competent'
                });
                console.log('>>> ADVANCEMENT DETECTED: Competent')
            }
        }
    }

    console.log('Generated Events:', JSON.stringify(events, null, 2))
}

debugHistory()
