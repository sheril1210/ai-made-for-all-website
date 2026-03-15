import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
dotenv.config()
const adminClient = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
const CLASS_ID = 'c643bd6b-8738-4997-9f80-87a253119a0d'

async function debug() {
  const { data: shared } = await adminClient.from('teacher_shared_courses').select('courses(title)').eq('class_id', CLASS_ID).is('deleted_at', null)
  console.log('SHARED:', (shared || []).map(s => (s as any).courses?.title).join(', '))

  const { data: students } = await adminClient.from('teacher_class_students').select('student_id, profiles(full_name)').eq('class_id', CLASS_ID).is('deleted_at', null)
  const ids = (students || []).map(s => s.student_id)
  
  const { data: enrolls } = await adminClient.from('enrollments').select('courses(title), profiles(full_name)').in('user_id', ids).is('deleted_at', null)
  console.log('STUDENT TAKING:')
  enrolls?.forEach(e => console.log(` - ${(e as any).profiles?.full_name}: ${(e as any).courses?.title}`))
}
debug()
