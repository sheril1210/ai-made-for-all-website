
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'
import * as fs from 'fs'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function checkBucketDetails() {
  const log: string[] = []
  
  // 1. Check bucket details in storage.buckets
  const { data: buckets, error: bucketError } = await supabase
    .rpc('get_buckets_raw') || await supabase.from('buckets').select('*').limit(10) // Try RPC or direct if available (service role)

  // Direct SQL is better for storage schema if permitted via rpc
  const { data: bucketData, error: sqlError } = await supabase.rpc('exec_sql', {
    sql_query: "SELECT id, name, public, owner, created_at FROM storage.buckets WHERE id IN ('lesson-plans', 'lesson-resources')"
  })

  if (sqlError) {
    log.push(`SQL Error: ${JSON.stringify(sqlError)}`)
    // Try listing via regular API
    const { data: listData } = await supabase.storage.listBuckets()
    log.push(`ListBuckets: ${JSON.stringify(listData)}`)
  } else {
    log.push(`Bucket Data: ${JSON.stringify(bucketData)}`)
  }

  // 2. Check metadata for the existing file in lesson-plans
  const { data: files } = await supabase.storage.from('lesson-plans').list()
  if (files && files.length > 0) {
    log.push(`Existing file metadata: ${JSON.stringify(files[0])}`)
  }

  fs.writeFileSync('tmp/bucket_details.txt', log.join('\n'))
  console.log('Log written to tmp/bucket_details.txt')
}

checkBucketDetails()
