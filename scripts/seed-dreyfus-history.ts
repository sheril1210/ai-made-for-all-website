
import { createClient } from '@supabase/supabase-js'
import 'dotenv/config'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function seed() {
    console.log('Finding a user...')

    // Try to find ANY user ID from various tables
    let userId: string | null = null;

    const tables = ['certificates', 'enrollments', 'module_progress', 'users', 'profiles'];

    for (const table of tables) {
        const { data } = await supabase.from(table).select('user_id').limit(1).maybeSingle();
        if (data && data.user_id) {
            userId = data.user_id;
            console.log(`Found user ${userId} in table ${table}`);
            break;
        }
        // Try 'id' from users/profiles
        if (table === 'users' || table === 'profiles') {
            const { data: u } = await supabase.from(table).select('id').limit(1).maybeSingle();
            if (u && u.id) {
                userId = u.id;
                console.log(`Found user ${userId} in table ${table}`);
                break;
            }
        }
    }

    if (!userId) {
        console.log('CRITICAL: No users found in the database at all. Cannot seed.')
        // If truly empty, I cannot proceed without creating a user via Auth API, which I might not have access to.
        // But usually local dev has some user.
        return
    }

    // Ensure Dreyfus Progression exists
    const { error: upsertError } = await supabase.from('dreyfus_progression').upsert({
        user_id: userId,
        current_stage: 'beginner',
        updated_at: new Date().toISOString()
    }, { onConflict: 'user_id' })

    if (upsertError) console.error('Error upserting progression:', upsertError)

    // 2. Find 3 Beginner Courses
    const { data: beginnerCourses } = await supabase
        .from('courses')
        .select('id, title')
        .eq('dreyfus_stage', 'beginner')
        .limit(3)

    if (!beginnerCourses || beginnerCourses.length < 3) {
        console.log('Not enough beginner courses found. Found:', beginnerCourses?.length)
    }

    // 3. Insert Enrollments
    console.log('Inserting enrollments...')
    if (beginnerCourses && beginnerCourses.length > 0) {
        for (let i = 0; i < beginnerCourses.length; i++) {
            const course = beginnerCourses[i]
            // delete existing
            await supabase.from('enrollments').delete().eq('user_id', userId).eq('course_id', course.id)

            // insert complete
            const { error } = await supabase.from('enrollments').insert({
                user_id: userId,
                course_id: course.id,
                status: 'completed',
                enrolled_at: new Date(Date.now() - 100000000).toISOString(),
                completed_at: new Date(Date.now() - (10000000 * (3 - i))).toISOString() // Staggered
            })
            if (error) console.error('Insert error:', error)
            else console.log(`Enrolled in ${course.title}`)
        }
    }

    console.log('Seeding complete. User ID:', userId)
}

seed()
