/**
 * Certificate Generation Service (PDF)
 * Story 6.4: Certificate Generation Engine (PDF)
 * Generates PDF certificates and uploads to Supabase Storage
 */

import { createClient } from '@/lib/supabase/client'
import type {
  GenerateCertificateInput,
  GenerateCertificateResult,
  Certificate,
} from '@/types/dreyfus'

/**
 * Generate certificate PDF using server-side rendering
 * This function is meant to be called from a server action or API route
 */
export async function generateCertificatePDF(
  input: GenerateCertificateInput
): Promise<GenerateCertificateResult> {
  try {
    // Call API endpoint to generate PDF server-side
    const response = await fetch('/api/certificates/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(input),
    })

    if (!response.ok) {
      const error = await response.json()
      return {
        success: false,
        error: error.message || 'Failed to generate certificate',
      }
    }

    const result = await response.json()
    return result
  } catch (error) {
    console.error('Error generating certificate:', error)
    return {
      success: false,
      error: 'Failed to generate certificate PDF',
    }
  }
}

/**
 * Upload certificate PDF to Supabase Storage
 */
export async function uploadCertificatePDF(
  userId: string,
  certificateId: string,
  pdfBuffer: Buffer
): Promise<{ success: boolean; url?: string; error?: string }> {
  const supabase = createClient()

  const fileName = `certificates/${userId}/${certificateId}.pdf`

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
  const supabase = createClient()

  const year = new Date().getFullYear()
  const randomChars = Math.random().toString(16).substr(2, 8).toUpperCase()
  const certificateNumber = `AIFA-${year}-${randomChars}`
  const verificationUrl = `/verify/${certificateNumber}`

  const { data, error } = await supabase
    .from('certificates')
    .insert({
      certificate_number: certificateNumber,
      user_id: input.user_id,
      course_id: input.course_id,
      full_name: input.student_name,
      course_title: input.course_title,
      dreyfus_stage: input.dreyfus_stage,
      completion_date: input.completion_date,
      pdf_url: pdfUrl,
      verification_url: verificationUrl,
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating certificate record:', error)
    return null
  }

  return (data as any) as Certificate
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
): Promise<{ success: boolean; certificateId?: string; error?: string }> {
  const supabase = createClient()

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

  // Get current Dreyfus stage
  const { data: progression, error: progressionError } = await supabase
    .from('dreyfus_progression')
    .select('current_stage')
    .eq('user_id', userId)
    .single()

  if (progressionError || !progression) {
    return {
      success: false,
      error: 'Failed to get Dreyfus stage',
    }
  }

  // Generate certificate
  const generateInput: GenerateCertificateInput = {
    user_id: userId,
    course_id: courseId,
    completion_date: completionDate,
    student_name: student.full_name || 'Student',
    course_title: course.title,
    dreyfus_stage: progression.current_stage,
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
