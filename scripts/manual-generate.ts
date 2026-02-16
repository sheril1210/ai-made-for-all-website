import { createAdminClient } from '../src/lib/supabase/server'
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import QRCode from 'qrcode'
import { uploadCertificatePDF } from '../src/lib/services/certificate-generation-service'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env' })

function generateCertificateNumber(): string {
    const year = new Date().getFullYear()
    const randomHex = Math.random().toString(16).substring(2, 10).toUpperCase().padStart(8, '0')
    return `AIFA-${year}-${randomHex}`
}

async function run() {
    const userId = '85068bc4-f06a-4eae-a848-5fff68780388' // Latest completed user
    const courseId = 'a6333cbc-a538-4f54-8f18-7ba87d61a8b8' // Latest completed course

    const supabase = createAdminClient()

    console.log('Fetching student and course data...')
    const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', userId).single()
    const { data: course } = await supabase.from('courses').select('title, dreyfus_stage').eq('id', courseId).single()

    if (!profile || !course) {
        console.error('Profile or course not found')
        return
    }

    const input = {
        user_id: userId,
        course_id: courseId,
        student_name: profile.full_name || 'Student',
        course_title: course.title,
        dreyfus_stage: course.dreyfus_stage,
        completion_date: new Date().toISOString()
    }

    const certificateNumber = generateCertificateNumber()
    const verificationUrl = `/verify/${certificateNumber}`

    console.log('Generating PDF...')
    const pdfDoc = await PDFDocument.create()
    pdfDoc.setTitle('Certificate of Completion')
    const page = pdfDoc.addPage([842, 595])
    const { width, height } = page.getSize()
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)

    page.drawText('Certificate of Completion', { x: 50, y: height - 100, size: 30, font: fontBold })
    page.drawText(`This certifies that ${input.student_name}`, { x: 50, y: height - 150, size: 20 })
    page.drawText(`has completed ${input.course_title}`, { x: 50, y: height - 200, size: 20 })

    const pdfBytes = await pdfDoc.save()
    const pdfBuffer = Buffer.from(pdfBytes)

    console.log('Uploading to storage...')
    const uploadResult = await uploadCertificatePDF(userId, certificateNumber, pdfBuffer)

    if (!uploadResult.success) {
        console.error('Upload failed:', uploadResult.error)
        return
    }

    console.log('Creating DB record...')
    const { data: certificate, error: dbError } = await supabase
        .from('certificates')
        .insert({
            certificate_number: certificateNumber,
            user_id: userId,
            course_id: courseId,
            full_name: input.student_name,
            course_title: input.course_title,
            dreyfus_stage: input.dreyfus_stage,
            completion_date: input.completion_date,
            pdf_url: uploadResult.url,
            verification_url: verificationUrl,
        })
        .select()
        .single()

    if (dbError) {
        console.error('DB Insert failed:', dbError)
    } else {
        console.log('✅ Certificate generated successfully:', certificate.id)
    }
}

run().catch(console.error)
