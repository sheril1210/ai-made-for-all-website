
const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

async function checkUser() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !supabaseServiceKey) {
        console.error('Missing env vars')
        return
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey)
    const email = 'sherilaimadeforall@gmail.com'

    // 1. Get User ID
    const { data: users, error: authError } = await supabase.auth.admin.listUsers()
    const user = users.users.find(u => u.email === email)

    if (!user) {
        console.log('User not found')
        return
    }

    console.log(`User ID: ${user.id}`)

    // 2. Get Roles via RPC
    const { data: roles, error: rolesError } = await supabase.rpc('get_user_roles', { p_user_id: user.id })
    console.log('Roles (RPC):', roles)

    // 3. Check profile_roles table directly
    const { data: profileRoles } = await supabase
        .from('profile_roles')
        .select('*, roles(name)')
        .eq('user_id', user.id)

    console.log('Profile Roles (Direct):', JSON.stringify(profileRoles, null, 2))

    // 4. Test can_enroll_in_course
    const { data: course } = await supabase.from('courses').select('id, title, dreyfus_stage').limit(1).single()
    if (course) {
        console.log(`Testing with course: ${course.title} (${course.dreyfus_stage})`)
        const { data: canEnroll, error: enrollCheckError } = await supabase.rpc('can_enroll_in_course', {
            p_user_id: user.id,
            p_course_id: course.id
        })
        console.log('can_enroll_in_course RPC result:', canEnroll)
        if (enrollCheckError) console.error('enrollCheckError:', enrollCheckError)
    }

    // 5. Check Enrollments
    const { data: enrollments } = await supabase
        .from('enrollments')
        .select('*')
        .eq('user_id', user.id)

    console.log('Enrollments:', enrollments)
}

checkUser()
