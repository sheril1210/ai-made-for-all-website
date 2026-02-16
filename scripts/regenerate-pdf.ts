import { createClient } from '@supabase/supabase-js'
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import QRCode from 'qrcode'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
// Assuming the deployment URL should be the production one for the QR code
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://ai-made-for-all.com'

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase environment variables')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function regeneratePDF() {
    const certNumber = 'AIFA-2026-68E21E9D'
    const userId = '85068bc4-f06a-4eae-a848-5fff68780388'

    console.log(`Regenerating PDF for Certificate: ${certNumber}`)

    // 1. Get existing database record
    const { data: cert, error: fetchError } = await supabase
        .from('certificates')
        .select('*')
        .eq('certificate_number', certNumber)
        .single()

    if (fetchError || !cert) {
        console.error('Error fetching certificate details:', fetchError)
        return
    }

    console.log('Record found:', JSON.stringify(cert, null, 2))

    const verificationUrl = cert.verification_url
    const fullVerificationUrl = verificationUrl.startsWith('http') ? verificationUrl : `${SITE_URL}${verificationUrl}`

    // 2. Create PDF (Mirroring logic from route.ts)
    const pdfDoc = await PDFDocument.create()
    pdfDoc.setTitle('Certificate of Completion')
    pdfDoc.setAuthor('AI Made For All')
    pdfDoc.setSubject(`Certificate for ${cert.full_name} - ${cert.course_title}`)

    const page = pdfDoc.addPage([842, 595]) // Landscape A4
    const { width, height } = page.getSize()

    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)
    const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica)
    const fontItalic = await pdfDoc.embedFont(StandardFonts.HelveticaOblique)

    const primaryColor = rgb(0.4, 0.49, 0.92)
    const borderColor = rgb(0.83, 0.69, 0.22)
    const textColor = rgb(0.2, 0.2, 0.2)
    const subtitleColor = rgb(0.4, 0.4, 0.4)

    // Border and Content... (Simplified for the sake of the script but keeping key visuals)
    page.drawRectangle({ x: 20, y: 20, width: width - 40, height: height - 40, borderColor, borderWidth: 5 })

    // Logo
    const logoText = 'AI MADE FOR ALL'
    page.drawText(logoText, { x: (width - fontBold.widthOfTextAtSize(logoText, 24)) / 2, y: height - 80, size: 24, font: fontBold, color: primaryColor })

    // Title
    const titleText = 'Certificate of Completion'
    page.drawText(titleText, { x: (width - fontBold.widthOfTextAtSize(titleText, 48)) / 2, y: height - 160, size: 48, font: fontBold, color: textColor })

    // Recipient
    const nameText = cert.full_name
    page.drawText(nameText, { x: (width - fontBold.widthOfTextAtSize(nameText, 42)) / 2, y: height - 280, size: 42, font: fontBold, color: primaryColor })

    // Course
    const courseText = cert.course_title
    page.drawText(courseText, { x: (width - fontBold.widthOfTextAtSize(courseText, 32)) / 2, y: height - 400, size: 32, font: fontBold, color: textColor })

    // Date
    const dateObj = new Date(cert.completion_date)
    const formattedDate = dateObj.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    const dateText = `Completed on ${formattedDate}`
    page.drawText(dateText, { x: (width - fontRegular.widthOfTextAtSize(dateText, 16)) / 2, y: height - 500, size: 16, font: fontRegular, color: subtitleColor })

    // Certificate #
    page.drawText(`Certificate #: ${certNumber}`, { x: 60, y: 60, size: 10, font: fontRegular, color: subtitleColor })

    // QR Code
    const qrCodeDataUrl = await QRCode.toDataURL(fullVerificationUrl, { margin: 1, scale: 4 })
    const qrCodeImage = await pdfDoc.embedPng(qrCodeDataUrl)
    page.drawImage(qrCodeImage, { x: width - 140, y: 60, width: 80, height: 80 })

    // Save PDF
    const pdfBytes = await pdfDoc.save()
    const pdfBuffer = Buffer.from(pdfBytes)

    // 3. Upload to Storage
    const fileName = `${userId}/${certNumber}.pdf`
    console.log(`Uploading to storage path: ${fileName}`)

    const { data, error: uploadError } = await supabase.storage
        .from('certificates')
        .upload(fileName, pdfBuffer, {
            contentType: 'application/pdf',
            upsert: true,
        })

    if (uploadError) {
        console.error('Upload Error:', uploadError)
        return
    }

    console.log('Successfully uploaded! Path:', data.path)
}

regeneratePDF().catch(console.error)
