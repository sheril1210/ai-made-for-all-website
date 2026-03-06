/**
 * Certificate Generation Service (PDF)
 * Story 6.4: Certificate Generation Engine (PDF)
 * Generates PDF certificates and uploads to Supabase Storage
 */

import { createAdminClient } from '@/lib/supabase/server'
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import QRCode from 'qrcode'
import { getDeploymentUrl } from '@/lib/env'
import type {
  GenerateCertificateInput,
  GenerateCertificateResult,
  Certificate,
} from '@/types/dreyfus'

/**
 * Generate unique certificate number
 */
function generateCertificateNumber(): string {
  const year = new Date().getFullYear()
  const randomHex = Math.random().toString(16).substring(2, 10).toUpperCase().padStart(8, '0')
  return `AIFA-${year}-${randomHex}`
}

/**
 * Generate certificate PDF and create database record
 * Internal implementation used by both trigger and API
 */
export async function generateCertificateInternal(
  input: GenerateCertificateInput
): Promise<GenerateCertificateResult> {
  try {
    const supabase = createAdminClient()

    const certificateNumber = generateCertificateNumber()
    const verificationUrl = `/verify/${certificateNumber}`
    const fullVerificationUrl = `${getDeploymentUrl()}${verificationUrl}`

    // 1. Create PDF
    const pdfDoc = await PDFDocument.create()

    // Accessibility: Set document metadata
    pdfDoc.setTitle('Certificate of Completion')
    pdfDoc.setAuthor('AI Made For All')
    pdfDoc.setSubject(`Certificate for ${input.student_name} - ${input.course_title}`)
    pdfDoc.setKeywords(['AI', 'Certificate', 'Learning', 'Dreyfus'])
    pdfDoc.setCreationDate(new Date())
    pdfDoc.setModificationDate(new Date())

    const page = pdfDoc.addPage([842, 595]) // Landscape A4
    const { width, height } = page.getSize()

    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)
    const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica)
    const fontItalic = await pdfDoc.embedFont(StandardFonts.HelveticaOblique)

    // Colors
    const primaryColor = rgb(0.4, 0.49, 0.92) // #667eea
    const borderColor = rgb(0.83, 0.69, 0.22) // #d4af37 (Gold)
    const textColor = rgb(0.2, 0.2, 0.2)
    const subtitleColor = rgb(0.4, 0.4, 0.4)

    // Draw border
    page.drawRectangle({
      x: 20,
      y: 20,
      width: width - 40,
      height: height - 40,
      borderColor: borderColor,
      borderWidth: 5,
    })

    page.drawRectangle({
      x: 30,
      y: 30,
      width: width - 60,
      height: height - 60,
      borderColor: borderColor,
      borderWidth: 1,
    })

    // Header Logo
    const logoText = 'AI MADE FOR ALL'
    const logoWidth = fontBold.widthOfTextAtSize(logoText, 24)
    page.drawText(logoText, {
      x: (width - logoWidth) / 2,
      y: height - 80,
      size: 24,
      font: fontBold,
      color: primaryColor,
    })

    // Title
    const titleText = 'Certificate of Completion'
    const titleWidth = fontBold.widthOfTextAtSize(titleText, 48)
    page.drawText(titleText, {
      x: (width - titleWidth) / 2,
      y: height - 160,
      size: 48,
      font: fontBold,
      color: textColor,
    })

    // "This certifies that"
    const certText = 'This certifies that'
    const certWidth = fontItalic.widthOfTextAtSize(certText, 18)
    page.drawText(certText, {
      x: (width - certWidth) / 2,
      y: height - 210,
      size: 18,
      font: fontItalic,
      color: subtitleColor,
    })

    // Student Name
    const nameText = input.student_name
    const nameWidth = fontBold.widthOfTextAtSize(nameText, 42)
    page.drawText(nameText, {
      x: (width - nameWidth) / 2,
      y: height - 280,
      size: 42,
      font: fontBold,
      color: primaryColor,
    })

    // underline for name
    page.drawLine({
      start: { x: (width - nameWidth) / 2 - 20, y: height - 290 },
      end: { x: (width + nameWidth) / 2 + 20, y: height - 290 },
      thickness: 2,
      color: borderColor,
    })

    // "has successfully completed"
    const completionText = 'has successfully completed the course:'
    const completionWidth = fontRegular.widthOfTextAtSize(completionText, 18)
    page.drawText(completionText, {
      x: (width - completionWidth) / 2,
      y: height - 340,
      size: 18,
      font: fontRegular,
      color: subtitleColor,
    })

    // Course Title
    const courseText = input.course_title
    const courseWidth = fontBold.widthOfTextAtSize(courseText, 32)
    page.drawText(courseText, {
      x: (width - courseWidth) / 2,
      y: height - 400,
      size: 32,
      font: fontBold,
      color: textColor,
    })

    // Dreyfus Stage
    const stageText = `at ${input.dreyfus_stage.charAt(0).toUpperCase() + input.dreyfus_stage.slice(1)} level`
    const stageWidth = fontBold.widthOfTextAtSize(stageText, 20)
    page.drawText(stageText, {
      x: (width - stageWidth) / 2,
      y: height - 440,
      size: 20,
      font: fontBold,
      color: primaryColor,
    })

    // Professional branding
    if (input.is_professional) {
      const profText = 'Professional Development'
      const profWidth = fontBold.widthOfTextAtSize(profText, 16)
      page.drawRectangle({
        x: (width - profWidth) / 2 - 10,
        y: height - 475,
        width: profWidth + 20,
        height: 25,
        color: rgb(1, 0.75, 0), // Gold/Amber
        opacity: 0.2,
      })
      page.drawText(profText, {
        x: (width - profWidth) / 2,
        y: height - 468,
        size: 16,
        font: fontBold,
        color: rgb(0.8, 0.5, 0),
      })
    }

    // Date
    const completionDate = input.completion_date
    const dateObj = completionDate.includes('T') ? new Date(completionDate) : new Date(`${completionDate}T00:00:00`)
    const formattedDate = dateObj.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
    const dateText = `Completed on ${formattedDate}`
    const dateWidth = fontRegular.widthOfTextAtSize(dateText, 16)
    page.drawText(dateText, {
      x: (width - dateWidth) / 2,
      y: height - 500,
      size: 16,
      font: fontRegular,
      color: subtitleColor,
    })

    // Footer - Certificate Number
    const certNumText = `Certificate #: ${certificateNumber}`
    page.drawText(certNumText, {
      x: 60,
      y: 60,
      size: 10,
      font: fontRegular,
      color: subtitleColor,
    })

    // QR Code - use toBuffer() to get raw PNG bytes (toDataURL() returns a base64 string incompatible with embedPng)
    const qrCodeBuffer = await QRCode.toBuffer(fullVerificationUrl, { type: 'png', margin: 1, scale: 4 })
    const qrCodeImage = await pdfDoc.embedPng(qrCodeBuffer)
    const qrSize = 80
    page.drawImage(qrCodeImage, {
      x: width - 140,
      y: 60,
      width: qrSize,
      height: qrSize,
    })

    page.drawText('Scan to verify', {
      x: width - 140,
      y: 50,
      size: 8,
      font: fontRegular,
      color: subtitleColor,
    })

    // Finalize PDF
    const pdfBytes = await pdfDoc.save()
    const pdfBuffer = Buffer.from(pdfBytes)

    // 2. Upload to Storage
    const uploadResult = await uploadCertificatePDF(input.user_id, certificateNumber, pdfBuffer)

    if (!uploadResult.success) {
      throw new Error(uploadResult.error || 'Failed to upload PDF')
    }

    // 3. Create Database Record & Trigger Notifications
    const certificate = await createCertificateRecord(input, uploadResult.url!)

    if (!certificate) {
      throw new Error('Failed to create certificate record')
    }

    return {
      success: true,
      certificate_id: certificate.id,
      certificate_number: certificate.certificate_number,
      verification_url: certificate.verification_url,
      pdf_url: certificate.pdf_url!,
    }
  } catch (error) {
    console.error('Error generating certificate:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to generate certificate',
    }
  }
}

/**
 * Generate certificate PDF using server-side logic
 * Now calls internal implementation directly instead of fetch
 */
export async function generateCertificatePDF(
  input: GenerateCertificateInput
): Promise<GenerateCertificateResult> {
  return generateCertificateInternal(input)
}

/**
 * Upload certificate PDF to Supabase Storage
 */
export async function uploadCertificatePDF(
  userId: string,
  certificateId: string,
  pdfBuffer: Buffer
): Promise<{ success: boolean; url?: string; error?: string }> {
  const supabase = createAdminClient()

  const fileName = `${userId}/${certificateId}.pdf`

  try {
    const { data, error } = await supabase.storage
      .from('certificates')
      .upload(fileName, pdfBuffer, {
        contentType: 'application/pdf',
        upsert: true,
      })

    if (error) {
      throw error
    }

    // Get public URL
    const { data: publicData } = supabase.storage
      .from('certificates')
      .getPublicUrl(data.path)

    return {
      success: true,
      url: publicData.publicUrl,
    }
  } catch (error) {
    console.error('Error uploading certificate PDF:', error)
    return {
      success: false,
      error: 'Failed to upload certificate PDF',
    }
  }
}

/**
 * Create certificate record after successful PDF generation
 */
export async function createCertificateRecord(
  input: GenerateCertificateInput,
  pdfUrl: string
): Promise<Certificate | null> {
  const supabase = createAdminClient()

  const year = new Date().getFullYear()
  const randomChars = Math.random().toString(16).substring(2, 10).toUpperCase().padStart(8, '0')
  const certificateNumber = `AIFA-${year}-${randomChars}`
  const verificationUrl = `/verify/${certificateNumber}`

  // 3. Create Database Record & Trigger Notifications
  // Manual check for existing certificate to handle missing unique constraint on (user_id, course_id)
  let data, error;

  const { data: existingCert, error: fetchError } = await supabase
    .from('certificates')
    .select('id')
    .eq('user_id', input.user_id)
    .eq('course_id', input.course_id)
    .maybeSingle();

  if (fetchError) {
    console.error('Error checking existing certificate:', fetchError);
    throw new Error(`Database check error: ${fetchError.message}`);
  }

  const certData = {
    certificate_number: certificateNumber,
    user_id: input.user_id,
    course_id: input.course_id,
    full_name: input.student_name, // Note: Schema expects 'full_name', input has 'student_name' - verify this match
    course_title: input.course_title,
    dreyfus_stage: input.dreyfus_stage,
    completion_date: input.completion_date,
    pdf_url: pdfUrl,
    verification_url: verificationUrl,
    // updated_at: new Date().toISOString() // Removed due to schema mismatch
  };

  if (existingCert) {
    // Update existing
    console.log(`Updating existing certificate ${existingCert.id}`);
    const result = await supabase
      .from('certificates')
      .update(certData)
      .eq('id', existingCert.id)
      .select()
      .single();
    data = result.data;
    error = result.error;
  } else {
    // Insert new
    console.log('Inserting new certificate');
    const result = await supabase
      .from('certificates')
      .insert(certData)
      .select()
      .single();
    data = result.data;
    error = result.error;
  }

  if (error) {
    console.error('Error creating/updating certificate record:', JSON.stringify(error, null, 2))
    throw new Error(`Database error: ${error.message} (${error.code})`)
  }

  const certificate = (data as any) as Certificate

  // Story 6.7: Trigger Notifications
  try {
    const { notifyCertificateEarned, notifyChildCertificateEarned } = await import('@/lib/services/notificationService')

    // 1. Notify Student
    const certificateLink = `/my-learning/certificates/${certificate.id}`
    await notifyCertificateEarned(
      input.user_id,
      input.course_title,
      certificateLink
    )

    // 2. Notify Parent (if student is < 18 and has linked parents)
    // First check student age group
    const { data: studentData } = await supabase
      .from('students')
      .select('age_group')
      .eq('id', input.user_id)
      .single()

    if (studentData && (studentData.age_group === '10-13' || studentData.age_group === '14-17')) {
      // Find active parent links
      const { data: parentLinks } = await supabase
        .from('parent_child_links')
        .select('parent_id')
        .eq('child_id', input.user_id)
        .eq('status', 'active')
        .is('deleted_at', null)

      if (parentLinks && parentLinks.length > 0) {
        for (const link of parentLinks) {
          await notifyChildCertificateEarned(
            link.parent_id,
            input.student_name,
            input.course_title,
            certificateLink // Parent can also see the certificate via this link (RLS allowed)
          )
        }
      }
    }
  } catch (notifyError) {
    console.error('Failed to trigger certificate notifications:', notifyError)
    // Don't fail the whole process if notifications fail
  }

  return certificate
}

/**
 * Retry certificate generation with exponential backoff
 */
export async function generateCertificateWithRetry(
  input: GenerateCertificateInput,
  maxAttempts: number = 3
): Promise<GenerateCertificateResult> {
  let lastError: Error | null = null

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const result = await generateCertificatePDF(input)
      if (result.success) {
        return result
      }

      lastError = new Error(result.error || 'Unknown error')
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Unknown error')
    }

    if (attempt < maxAttempts) {
      // Exponential backoff: 1s, 2s, 4s
      const delay = Math.pow(2, attempt - 1) * 1000
      await new Promise((resolve) => setTimeout(resolve, delay))
    }
  }

  return {
    success: false,
    error: lastError?.message || 'Failed to generate certificate after retries',
  }
}

/**
 * Trigger certificate generation after course completion
 * Called from progress update endpoint
 */
export async function triggerCertificateGeneration(
  userId: string,
  courseId: string,
  completionDate: string
): Promise<{ success: boolean; certificateId?: string; error?: string; assessmentsPending?: boolean }> {
  const supabase = createAdminClient()

  // 0. IDEMPOTENCY CHECK: Check if certificate already exists
  const { data: existingCert } = await supabase
    .from('certificates')
    .select('id')
    .eq('user_id', userId)
    .eq('course_id', courseId)
    .is('deleted_at', null)
    .maybeSingle()

  if (existingCert) {
    console.log(`Certificate already exists for user ${userId}, course ${courseId}. Returning existing ID.`)
    return { success: true, certificateId: existingCert.id }
  }

  // 1. STAGE 1: Check if all assessments are passed (Professional Role requirement)
  // We use our new helper which we need to import or call via Supabase
  // For simplicity and to avoid circular imports if any, we'll re-implement or call the DB logic here
  // Actually, let's import it since this is a service.
  const { checkCourseAssessmentsPassed } = await import('@/lib/db/assessments')
  const { passedAll, totalAssessments, passedCount, error: assessmentError } =
    await checkCourseAssessmentsPassed(courseId, userId, supabase)

  if (assessmentError) {
    console.error('Error checking assessments for certificate:', assessmentError)
    return { success: false, error: 'Internal error checking assessment status' }
  }

  if (!passedAll) {
    console.log(`Certificate trigger skipped for user ${userId}, course ${courseId}: ${passedCount}/${totalAssessments} assessments passed.`)
    return {
      success: false,
      assessmentsPending: true,
      error: `Please pass all ${totalAssessments} course assessments to earn your certificate. You have passed ${passedCount} so far.`
    }
  }

  // 1.5. STAGE 2: Check course progress (modules)
  const { getCourseProgressPercentage } = await import('@/lib/db/progress')
  const { percentage: progressPercent, error: progressError } = await getCourseProgressPercentage(userId, courseId, supabase)

  if (progressError) {
    console.error('Error checking course progress for certificate:', progressError)
    // We continue even on error as assessments are passing, but log it
  }

  if (progressPercent < 100) {
    console.log(`Certificate trigger skipped for user ${userId}, course ${courseId}: ${progressPercent}% progress.`)
    return {
      success: false,
      error: 'Please complete all course modules to earn your certificate.'
    }
  }

  // Fetch student and course data
  const { data: student, error: studentError } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', userId)
    .single()

  const { data: course, error: courseError } = await supabase
    .from('courses')
    .select('title, dreyfus_stage')
    .eq('id', courseId)
    .single()

  if (studentError || courseError || !student || !course) {
    return {
      success: false,
      error: 'Failed to fetch required data',
    }
  }

  // Fetch user roles to check for professional branding
  const { data: roleData } = await supabase
    .from('profile_roles')
    .select('roles(name)')
    .eq('user_id', userId)
    .is('deleted_at', null)

  const roles = roleData?.map((r: any) => r.roles.name) || []
  const isProfessional = roles.includes('professional')

  // Generate certificate
  const generateInput: GenerateCertificateInput = {
    user_id: userId,
    course_id: courseId,
    completion_date: completionDate,
    student_name: student.full_name || 'Student',
    course_title: course.title,
    dreyfus_stage: course.dreyfus_stage,
    is_professional: isProfessional,
  }

  const result = await generateCertificateWithRetry(generateInput)

  if (result.success) {
    return {
      success: true,
      certificateId: result.certificate_id,
    }
  }

  // Log error for monitoring (Sentry, etc.)
  console.error('Certificate generation failed:', result.error)

  return {
    success: false,
    error:
      result.error ||
      'Your certificate is being generated. Check back in a few minutes.',
  }
}
