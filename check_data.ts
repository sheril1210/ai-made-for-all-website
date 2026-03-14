import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function checkData() {
  console.log('Checking lesson_plans table...')
  
  const { data, count, error } = await supabase
    .from('lesson_plans')
    .select('*', { count: 'exact' })
    .limit(5)
    
  if (error) {
    console.error('Error:', error)
    return
  }
  
  console.log(`Total lesson plans: ${count}`)
  console.log('Sample data:', JSON.stringify(data, null, 2))
  
  const { count: publishedCount } = await supabase
    .from('lesson_plans')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'published')
    
  console.log(`Total published plans: ${publishedCount}`)
}

checkData()
