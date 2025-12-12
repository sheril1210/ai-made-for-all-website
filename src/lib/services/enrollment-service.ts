/**
 * Enrollment Service with Dreyfus Stage Prerequisite Enforcement
 * Story 6.3: Dreyfus Stage Prerequisite Enforcement
 */

import { createClient } from '@/lib/supabase/client'
import { canEnrollInCourse } from './dreyfus-service'
import type { DreyfusStage } from '@/types/course'

export interface EnrollmentValidationResult {
  allowed: boolean
  message: string
  requirementsMet?: {
    stage: boolean
    other?: string[]
  }
}

/**
 * Validate enrollment with Dreyfus stage prerequisite check
 * Called before creating enrollment record
 */
export async function validateEnrollmentWithPrerequisites(
  userId: string,
  courseId: string
): Promise<EnrollmentValidationResult> {
  const supabase = createClient()

  // Fetch course to get required Dreyfus stage
  const { data: course, error: courseError } = await supabase
    .from('courses')
    .select('dreyfus_stage, title')
    .eq('id', courseId)
    .single()

  if (courseError || !course) {
    return {
      allowed: false,
      message: 'Course not found',
    }
  }

  // Check Dreyfus stage prerequisite
  const stageValidation = await canEnrollInCourse(userId, course.dreyfus_stage)

  if (!stageValidation.allowed) {
    return {
      allowed: false,
      message: stageValidation.message,
      requirementsMet: {
        stage: false,
      },
    }
  }

  // TODO: Add other prerequisite checks (course prerequisites, etc.)

  return {
    allowed: true,
    message: 'Enrollment requirements met',
    requirementsMet: {
      stage: true,
    },
  }
}

/**
 * Create enrollment with validation
 * Called from API route to enforce prerequisites at multiple layers
 */
export async function createEnrollmentWithValidation(
  userId: string,
  courseId: string
): Promise<{
  success: boolean
  enrollmentId?: string
  error?: string
}> {
  // Validate prerequisites first
  const validation = await validateEnrollmentWithPrerequisites(userId, courseId)
  if (!validation.allowed) {
    return {
      success: false,
      error: validation.message,
    }
  }

  const supabase = createClient()

  // Create enrollment record
  const { data, error } = await supabase
    .from('enrollments')
    .insert({
      user_id: userId,
      course_id: courseId,
      status: 'active',
      progress_percentage: 0,
    })
    .select()
    .single()

  if (error) {
    return {
      success: false,
      error: error.message,
    }
  }

  return {
    success: true,
    enrollmentId: (data as any).id,
  }
}

/**
 * Get enrollment status
 */
export async function getEnrollment(enrollmentId: string) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('enrollments')
    .select('*')
    .eq('id', enrollmentId)
    .single()

  if (error) return null
  return data
}
