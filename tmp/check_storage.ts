
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'
import * as fs from 'fs'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function checkStorage() {
  const log: string[] = []
  
  // 1. List buckets
  const { data: buckets, error: bucketError } = await supabase.storage.listBuckets()
  if (bucketError) {
    log.push(`Error listing buckets: ${JSON.stringify(bucketError)}`)
  } else {
    log.push(`Buckets: ${JSON.stringify(buckets.map(b => b.name))}`)
  }

  // 2. List files in lesson-plans
  const { data: planFiles, error: planError } = await supabase.storage.from('lesson-plans').list()
  log.push(`Files in lesson-plans: ${JSON.stringify(planFiles?.map(f => f.name))}`)

  // 3. List files in lesson-resources
  const { data: resFiles, error: resError } = await supabase.storage.from('lesson-resources').list()
  log.push(`Files in lesson-resources: ${JSON.stringify(resFiles?.map(f => f.name))}`)

  fs.writeFileSync('tmp/storage_log.txt', log.join('\n'))
  console.log('Log written to tmp/storage_log.txt')
}

checkStorage()
