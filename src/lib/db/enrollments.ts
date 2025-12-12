/**
 * Database operations for Course Enrollments
 * Story 3.8: Course Enrollment with Prerequisites
 */

import { supabase } from '@/lib/supabase/client'
import type { Enrollment } from '@/types/course'

/**
 * Get user enrollments
 */
export async function getUserEnrollments(
  userId: string
): Promise<{ data: Enrollment[]; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('enrollments')
      .select('*')
      .eq('user_id', userId)
      .is('deleted_at', null)
      .order('enrolled_at', { ascending: false })

    if (error) {
      return { data: [], error: new Error(error.message) }
    }

    return { data: data || [], error: null }
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

/**
 * Check if user is enrolled in course
 */
export async function isUserEnrolledInCourse(
  userId: string,
  courseId: string
): Promise<{ enrolled: boolean; enrollment?: Enrollment; error?: Error }> {
  try {
    const { data, error } = await supabase
      .from('enrollments')
      .select('*')
      .eq('user_id', userId)
      .eq('course_id', courseId)
      .is('deleted_at', null)
      .single()

    if (error && error.code !== 'PGRST116') {
      return { enrolled: false, error: new Error(error.message) }
    }

    return { enrolled: !!data, enrollment: data || undefined }
  } catch (err) {
    return {
      enrolled: false,
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

/**
 * Create enrollment
 */
export async function createEnrollment(input: {
  user_id: string
  course_id: string
}): Promise<{ data: Enrollment | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('enrollments')
      .insert({
        user_id: input.user_id,
        course_id: input.course_id,
        enrolled_at: new Date().toISOString(),
        status: 'active',
        progress_percentage: 0,
      })
      .select()
      .single()

    if (error) {
      return { data: null, error: new Error(error.message) }
    }

    return { data, error: null }
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

/**
 * Get course enrollments count
 */
export async function getCourseEnrollmentCount(
  courseId: string
): Promise<{ count: number; error: Error | null }> {
  try {
    const { count, error } = await supabase
      .from('enrollments')
      .select('id', { count: 'exact', head: true })
      .eq('course_id', courseId)
      .eq('status', 'active')
      .is('deleted_at', null)

    if (error) {
      return { count: 0, error: new Error(error.message) }
    }

    return { count: count || 0, error: null }
  } catch (err) {
    return {
      count: 0,
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

/**
 * Update enrollment progress
 */
export async function updateEnrollmentProgress(
  enrollmentId: string,
  progressPercentage: number
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const { error } = await supabase
      .from('enrollments')
      .update({
        progress_percentage: progressPercentage,
        last_accessed_at: new Date().toISOString(),
      })
      .eq('id', enrollmentId)

    if (error) {
      return { success: false, error: new Error(error.message) }
    }

    return { success: true, error: null }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

/**
 * Mark enrollment as completed
 */
export async function completeEnrollment(
  enrollmentId: string
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const { error } = await supabase
      .from('enrollments')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
        progress_percentage: 100,
      })
      .eq('id', enrollmentId)

    if (error) {
      return { success: false, error: new Error(error.message) }
    }

    return { success: true, error: null }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

/**
 * Soft delete enrollment
 */
export async function deleteEnrollment(
  enrollmentId: string
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const { error } = await supabase
      .from('enrollments')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', enrollmentId)

    if (error) {
      return { success: false, error: new Error(error.message) }
    }

    return { success: true, error: null }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}
