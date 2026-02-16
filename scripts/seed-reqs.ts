
import { createClient } from '@supabase/supabase-js'
import 'dotenv/config'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function seedReqs() {
    const reqs = [
        { stage: 'beginner', required_courses: 2, required_assessments: 0, next_stage: 'intermediate' },
        { stage: 'intermediate', required_courses: 3, required_assessments: 0, next_stage: 'competent' },
        { stage: 'competent', required_courses: 4, required_assessments: 0, next_stage: 'proficient' },
        { stage: 'proficient', required_courses: 5, required_assessments: 0, next_stage: 'expert' },
        { stage: 'expert', required_courses: 6, required_assessments: 0, next_stage: null }
    ]

    const { error } = await supabase.from('dreyfus_stage_requirements').upsert(reqs, { onConflict: 'stage' })

    if (error) console.error('Error seeding reqs:', error)
    else console.log('Seeded requirements.')
}

seedReqs()
