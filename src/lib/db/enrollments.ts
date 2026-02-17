/**
 * Database operations for Course Enrollments
 * Story 3.8: Course Enrollment with Prerequisites
 */

import { supabase as defaultSupabase } from '@/lib/supabase/client'
import type { Enrollment } from '@/types/course'
import { SupabaseClient } from '@supabase/supabase-js'

/**
 * Get user enrollments
 */
export async function getUserEnrollments(
  userId: string,
  client: SupabaseClient = defaultSupabase
): Promise<{ data: Enrollment[]; error: Error | null }> {
  try {
    // 1. Fetch enrollments
    const { data: enrollments, error: enrollmentsError } = await client
      .from('enrollments')
      .select('*')
      .eq('user_id', userId)
      .is('deleted_at', null)
      .order('enrolled_at', { ascending: false })

    if (enrollmentsError) {
      return { data: [], error: new Error(enrollmentsError.message) }
    }

    if (!enrollments || enrollments.length === 0) {
      return { data: [], error: null }
    }

    // 2. Fetch certificates for these courses/user
    const courseIds = enrollments.map(e => e.course_id)
    const { data: certificates, error: certError } = await client
      .from('certificates')
      .select('id, course_id')
      .eq('user_id', userId)
      .in('course_id', courseIds)
      .is('deleted_at', null)

    // 3. Map certificates to enrollments
    const enrollmentsWithCerts = enrollments.map(enrollment => ({
      ...enrollment,
      certificates: certificates?.filter(c => c.course_id === enrollment.course_id) || []
    }))

    return { data: enrollmentsWithCerts as Enrollment[], error: null }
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
  courseId: string,
  client: SupabaseClient = defaultSupabase
): Promise<{ enrolled: boolean; enrollment?: Enrollment; error?: Error }> {
  try {
    const { data, error } = await client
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
export async function createEnrollment(
  input: {
    user_id: string
    course_id: string
  },
  client: SupabaseClient = defaultSupabase
): Promise<{ data: Enrollment | null; error: Error | null }> {
  try {
    // Check if a soft-deleted enrollment exists
    const { data: existing, error: fetchError } = await client
      .from('enrollments')
      .select('*')
      .eq('user_id', input.user_id)
      .eq('course_id', input.course_id)
      .maybeSingle()

    if (fetchError) {
      return { data: null, error: new Error(fetchError.message) }
    }

    if (existing) {
      if (existing.deleted_at === null) {
        return { data: existing as Enrollment, error: null }
      }

      // Reactivate soft-deleted enrollment
      const { data, error } = await client
        .from('enrollments')
        .update({
          deleted_at: null,
          status: 'active',
          progress_percentage: 0, // Reset progress on re-enrollment as per typical pattern, or keep if required
          enrolled_at: new Date().toISOString(),
        })
        .eq('id', existing.id)
        .select()
        .single()

      if (error) {
        return { data: null, error: new Error(error.message) }
      }

      return { data: data as Enrollment, error: null }
    }

    // Create new enrollment
    const { data, error } = await client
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

    return { data: data as Enrollment, error: null }
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

/**
 * Get the first module for a course
 */
export async function getFirstModuleForCourse(
  courseId: string,
  client: SupabaseClient = defaultSupabase
): Promise<{ data: { id: string; slug: string } | null; error: Error | null }> {
  try {
    const { data, error } = await client
      .from('modules')
      .select('id, slug')
      .eq('course_id', courseId)
      .is('deleted_at', null)
      .order('sequence', { ascending: true })
      .limit(1)
      .maybeSingle()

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
  courseId: string,
  client: SupabaseClient = defaultSupabase
): Promise<{ count: number; error: Error | null }> {
  try {
    const { count, error } = await client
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
  progressPercentage: number,
  client: SupabaseClient = defaultSupabase
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const { error } = await client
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
  enrollmentId: string,
  client: SupabaseClient = defaultSupabase
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const { error } = await client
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
  enrollmentId: string,
  client: SupabaseClient = defaultSupabase
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const { error } = await client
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
