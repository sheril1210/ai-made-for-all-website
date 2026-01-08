/**
 * Database operations for Course Prerequisites
 * Epic 3: Story 3.3 - Course Metadata & Configuration
 */

import { supabase as defaultSupabase } from '@/lib/supabase/client'
import type { CoursePrerequisite } from '@/types/course'
import { SupabaseClient } from '@supabase/supabase-js'

/**
 * Get prerequisites for a course
 */
export async function getCoursePrerequisites(
  courseId: string,
  client: SupabaseClient = defaultSupabase
): Promise<CoursePrerequisite[]> {
  try {
    const { data, error } = await client
      .from('course_prerequisites')
      .select('*')
      .eq('course_id', courseId)

    if (error) {
      console.error('Error fetching course prerequisites:', error)
      return []
    }

    return data || []
  } catch (err) {
    console.error('Error fetching course prerequisites:', err)
    return []
  }
}

/**
 * Set prerequisites for a course (replaces existing)
 */
export async function setCoursePrerequisites(
  courseId: string,
  prerequisiteIds: string[],
  client: SupabaseClient = defaultSupabase
): Promise<{ success: boolean; error: Error | null }> {
  try {
    // Delete existing prerequisites
    const { error: deleteError } = await client
      .from('course_prerequisites')
      .delete()
      .eq('course_id', courseId)

    if (deleteError) {
      return { success: false, error: new Error(deleteError.message) }
    }

    // Insert new prerequisites
    if (prerequisiteIds.length > 0) {
      const { error: insertError } = await client
        .from('course_prerequisites')
        .insert(
          prerequisiteIds.map((prerequisiteId) => ({
            course_id: courseId,
            prerequisite_course_id: prerequisiteId,
          }))
        )

      if (insertError) {
        return { success: false, error: new Error(insertError.message) }
      }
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
 * Check if user has completed prerequisites for a course
 */
export async function hasCompletedPrerequisites(
  userId: string,
  courseId: string,
  client: SupabaseClient = defaultSupabase
): Promise<boolean> {
  try {
    // Get prerequisites for the course
    const { data: prerequisites, error: prereqError } = await client
      .from('course_prerequisites')
      .select('prerequisite_course_id')
      .eq('course_id', courseId)

    if (prereqError || !prerequisites || prerequisites.length === 0) {
      // No prerequisites, so user can enroll
      return true
    }

    // Check if user has completed all prerequisites
    const { data: completedCourses, error: enrollError } = await client
      .from('enrollments')
      .select('course_id')
      .eq('user_id', userId)
      .eq('status', 'completed')
      .in(
        'course_id',
        prerequisites.map((p) => p.prerequisite_course_id)
      )

    if (enrollError) {
      console.error('Error checking completed prerequisites:', enrollError)
      return false
    }

    // User must have completed all prerequisites
    return (completedCourses?.length || 0) === prerequisites.length
  } catch (err) {
    console.error('Error checking prerequisites:', err)
    return false
  }
}

/**
 * Check for circular dependencies
 * Returns true if adding prerequisiteCourseId to courseId would create a cycle
 */
export async function hasCircularDependency(
  courseId: string,
  prerequisiteCourseId: string,
  client: SupabaseClient = defaultSupabase
): Promise<boolean> {
  try {
    // BFS to check if prerequisiteCourseId depends on courseId
    const visited = new Set<string>()
    const queue: string[] = [prerequisiteCourseId]

    while (queue.length > 0) {
      const currentCourseId = queue.shift()!

      if (visited.has(currentCourseId)) {
        continue
      }

      if (currentCourseId === courseId) {
        // Found a cycle
        return true
      }

      visited.add(currentCourseId)

      // Get prerequisites of current course
      const { data: prerequisites } = await client
        .from('course_prerequisites')
        .select('prerequisite_course_id')
        .eq('course_id', currentCourseId)

      if (prerequisites) {
        queue.push(...prerequisites.map((p) => p.prerequisite_course_id))
      }
    }

    return false
  } catch (err) {
    console.error('Error checking circular dependency:', err)
    return false
  }
}

/**
 * Get courses that depend on this course (reverse prerequisites)
 */
export async function getCourseDependents(
  courseId: string,
  client: SupabaseClient = defaultSupabase
): Promise<CoursePrerequisite[]> {
  try {
    const { data, error } = await client
      .from('course_prerequisites')
      .select('*')
      .eq('prerequisite_course_id', courseId)

    if (error) {
      console.error('Error fetching course dependents:', error)
      return []
    }

    return data || []
  } catch (err) {
    console.error('Error fetching course dependents:', err)
    return []
  }
}
