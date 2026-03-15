
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'
import * as fs from 'fs'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function checkUser() {
  const email = 'sherilaimadeforall@gmail.com'
  const log: string[] = []
  
  log.push(`Checking user: ${email}`)

  // 1. Get user ID
  const { data: userData, error: userError } = await supabase
    .from('profiles')
    .select('id, full_name')
    .eq('email', email)
    .single()

  if (userError || !userData) {
    log.push(`User not found: ${email} ${JSON.stringify(userError)}`)
    fs.writeFileSync('tmp/role_log.txt', log.join('\n'))
    return
  }

  log.push(`User found: ${JSON.stringify(userData)}`)

  // 2. Get roles
  const { data: roles, error: rolesError } = await supabase
    .from('profile_roles')
    .select('roles(name)')
    .eq('user_id', userData.id)
    .is('deleted_at', null)

  if (rolesError) {
    log.push(`Error fetching roles: ${JSON.stringify(rolesError)}`)
    fs.writeFileSync('tmp/role_log.txt', log.join('\n'))
    return
  }

  const roleNames = roles.map((r: any) => r.roles?.name)
  log.push(`User roles: ${JSON.stringify(roleNames)}`)

  // 3. Check if 'admin' role exists
  const { data: adminRole } = await supabase
    .from('roles')
    .select('id')
    .eq('name', 'admin')
    .single()

  log.push(`Admin role ID in DB: ${adminRole?.id}`)

  fs.writeFileSync('tmp/role_log.txt', log.join('\n'))
  console.log('Log written to tmp/role_log.txt')
}

checkUser()
