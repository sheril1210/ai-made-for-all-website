'use server'

import { createServerClient } from '@/lib/auth/server'
import { getProfileForSelf } from '@/lib/db/queries'
import { sendTeacherMessage } from '@/lib/services/notificationService'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const sendMessageSchema = z.object({
  studentId: z.string().uuid(),
  studentName: z.string(),
  subject: z.string().min(1, "Subject is required").max(200, "Subject must be less than 200 characters"),
  message: z.string().min(1, "Message is required").max(2000, "Message must be less than 2000 characters"),
})

export type SendMessageState = {
  errors?: {
    subject?: string[]
    message?: string[]
    form?: string[]
  }
  message?: string
  success?: boolean
}

export async function sendMessageToStudentAction(
  prevState: SendMessageState,
  formData: FormData
): Promise<SendMessageState> {
  const supabase = await createServerClient()

  // 1. Validate Auth
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return {
      message: 'You must be logged in to send a message.',
      errors: { form: ['Unauthorized'] }
    }
  }

  // 2. Validate Profile (Check if teacher)
  const profile = await getProfileForSelf(user.id, supabase)
  if (!profile) {
    return {
      message: 'User profile not found.',
      errors: { form: ['Profile error'] }
    }
  }

  // TODO: Check if user is actually a teacher for this student's class
  // This is a simplified check for MVP

  // 3. Parse and Validate Input
  const rawData = {
    studentId: formData.get('studentId'),
    studentName: formData.get('studentName'),
    subject: formData.get('subject'),
    message: formData.get('message'),
  }

  const validatedFields = sendMessageSchema.safeParse(rawData)

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Please check your input.'
    }
  }

  const { studentId, studentName, subject, message: messageBody } = validatedFields.data

  // 4. Send Message (Create Notification)
  const result = await sendTeacherMessage(
    studentId,
    profile.full_name || 'Teacher',
    subject,
    messageBody
  )

  if (!result) {
    return {
      message: 'Failed to send message.',
      errors: { form: ['Database error'] }
    }
  }

  // 5. Success
  return {
    success: true,
    message: `Message sent to ${studentName}`
  }
}
