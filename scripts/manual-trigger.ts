import { triggerCertificateGeneration } from '../src/lib/services/certificate-generation-service'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env' })

async function run() {
    const userId = '85068bc4-f06a-4eae-a848-5fff68780388' // Latest completed user
    const courseId = 'a6333cbc-a538-4f54-8f18-7ba87d61a8b8' // Latest completed course

    console.log(`Manually triggering certificate generation for user ${userId} and course ${courseId}...`)

    try {
        const result = await triggerCertificateGeneration(
            userId,
            courseId,
            new Date().toISOString()
        )

        if (result.success) {
            console.log('✅ Certificate generated successfully!')
            console.log('Certificate ID:', result.certificateId)
        } else {
            console.error('❌ Certificate generation failed:', result.error)
        }
    } catch (error) {
        console.error('❌ Error:', error)
    }
}

run().catch(console.error)
