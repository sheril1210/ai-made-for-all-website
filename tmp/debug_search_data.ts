import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Use service role to check data reality
const adminClient = createClient(supabaseUrl, serviceRoleKey)

async function debugSearch() {
  console.log('--- Debugging Student Search ---')
  
  // 1. Check if 'student' role exists
  const { data: roleData, error: roleError } = await adminClient
    .from('roles')
    .select('id, name')
    .eq('name', 'student')
    .single()
  
  if (roleError) {
    console.error('Role "student" NOT FOUND in database:', roleError)
  } else {
    console.log('Role "student" found:', roleData)
  }

  // 2. Count total students in profiles
  const { count: studentCount } = await adminClient
    .from('profile_roles')
    .select('*', { count: 'exact', head: true })
    .eq('role_id', roleData?.id)
    .is('deleted_at', null)
  
  console.log(`Total active students in database (via profile_roles): ${studentCount}`)

  // 3. Try to fetch some profiles with student role
  const { data: profiles, error: searchError } = await adminClient
    .from('profiles')
    .select(`
      id,
      full_name,
      email,
      profile_roles!inner(role_id)
    `)
    .eq('profile_roles.role_id', roleData?.id)
    .limit(5)
  
  if (searchError) {
    console.error('Search query failed for adminClient:', searchError)
  } else {
    console.log('Admin search found profiles:', profiles?.map(p => ({ id: p.id, name: p.full_name })))
  // 4. Check enrollments for these profiles
  if (profiles && profiles.length > 0) {
    const ids = profiles.map(p => p.id)
    const { data: enrollments, error: enrollError } = await adminClient
      .from('enrollments')
      .select('*')
      .in('user_id', ids)
    
    if (enrollError) {
      console.error('Enrollment check failed:', enrollError)
    } else {
      console.log(`Found ${enrollments?.length || 0} enrollment records for these students.`)
      if (enrollments && enrollments.length > 0) {
        console.log('Sample enrollment:', enrollments[0])
      }
    }
  }

  console.log('--- End Debug ---')
}

debugSearch()
