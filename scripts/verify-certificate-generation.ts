import { triggerCertificateGeneration } from '../src/lib/services/certificate-generation-service'
import { createAdminClient } from '../src/lib/supabase/server'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

async function verify() {
    console.log('--- Certificate Generation Verification ---')

    const testUserId = 'f89e4722-1dcd-4b6d-a70d-f3c5f430485a' // Replace with a valid test user ID if known
    const testCourseId = '9b6d8f6d-7d8e-4b6d-a70d-f3c5f430485b' // Replace with a valid test course ID if known

    // Use admin client to get a real user/course if possible
    const supabase = createAdminClient()

    const { data: profile } = await supabase.from('profiles').select('id, full_name').limit(1).single()
    const { data: course } = await supabase.from('courses').select('id, title').limit(1).single()

    if (!profile || !course) {
        console.error('No profiles or courses found in database to test with.')
        return
    }

    console.log(`Using Profile: ${profile.full_name} (${profile.id})`)
    console.log(`Using Course: ${course.title} (${course.id})`)

    try {
        const result = await triggerCertificateGeneration(
            profile.id,
            course.id,
            new Date().toISOString()
        )

        if (result.success) {
            console.log('✅ Certificate generated successfully!')
            console.log('Certificate ID:', result.certificateId)

            // Verify in DB
            const { data: cert } = await supabase
                .from('certificates')
                .select('*')
                .eq('id', result.certificateId)
                .single()

            console.log('--- Database Record ---')
            console.log(JSON.stringify(cert, null, 2))

            if (cert && cert.pdf_url) {
                console.log('✅ PDF URL found in database.')
            } else {
                console.error('❌ PDF URL missing in database record.')
            }
        } else {
            console.error('❌ Certificate generation failed:', result.error)
        }
    } catch (error) {
        console.error('❌ Error during verification:', error)
    }
}

verify().catch(console.error)
