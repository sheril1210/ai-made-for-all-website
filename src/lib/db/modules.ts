/**
 * Database operations for Module Management
 * Epic 3: Story 3.4 - Module Creation & Organization
 */

import { supabase } from '@/lib/supabase/client'
import type { Module, CreateModuleInput, UpdateModuleInput } from '@/types/course'
import { generateSlug } from './courses'

/**
 * Get modules for a course
 */
export async function getModulesByCourseId(
  courseId: string
): Promise<{ data: Module[]; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('modules')
      .select('*')
      .eq('course_id', courseId)
      .is('deleted_at', null)
      .order('sequence', { ascending: true })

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
 * Get a single module by ID
 */
export async function getModuleById(
  moduleId: string
): Promise<{ data: Module | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('modules')
      .select('*')
      .eq('id', moduleId)
      .is('deleted_at', null)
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
 * Check if module slug is unique within a course
 */
export async function isModuleSlugUnique(
  courseId: string,
  slug: string,
  excludeModuleId?: string
): Promise<boolean> {
  try {
    const query = supabase
      .from('modules')
      .select('id')
      .eq('course_id', courseId)
      .eq('slug', slug)
      .is('deleted_at', null)

    if (excludeModuleId) {
      query.neq('id', excludeModuleId)
    }

    const { data, error } = await query

    if (error) {
      console.error('Error checking module slug uniqueness:', error)
      return false
    }

    return data.length === 0
  } catch (err) {
    console.error('Error checking module slug uniqueness:', err)
    return false
  }
}

/**
 * Get next sequence number for a course
 */
async function getNextSequence(courseId: string): Promise<number> {
  try {
    const { data, error } = await supabase
      .from('modules')
      .select('sequence')
      .eq('course_id', courseId)
      .is('deleted_at', null)
      .order('sequence', { ascending: false })
      .limit(1)

    if (error || !data || data.length === 0) {
      return 1
    }

    return (data[0].sequence || 0) + 1
  } catch (err) {
    console.error('Error getting next sequence:', err)
    return 1
  }
}

/**
 * Create a new module
 */
export async function createModule(
  input: CreateModuleInput
): Promise<{ data: Module | null; error: Error | null }> {
  try {
    // Generate slug if not provided
    const slug = input.slug || generateSlug(input.title)

    // Check slug uniqueness within course
    const slugIsUnique = await isModuleSlugUnique(input.course_id, slug)
    if (!slugIsUnique) {
      return {
        data: null,
        error: new Error(`Slug "${slug}" is already taken in this course`),
      }
    }

    // Get next sequence if not provided
    const sequence =
      input.sequence !== undefined
        ? input.sequence
        : await getNextSequence(input.course_id)

    // Insert module
    const { data, error } = await supabase
      .from('modules')
      .insert({
        course_id: input.course_id,
        title: input.title,
        slug,
        description: input.description || null,
        sequence,
        content_type: input.content_type,
        estimated_duration: input.estimated_duration || null,
        content_url: null,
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
 * Update module
 */
export async function updateModule(
  input: UpdateModuleInput
): Promise<{ data: Module | null; error: Error | null }> {
  try {
    const { id, ...updates } = input

    // If slug is being updated, check uniqueness
    if (updates.slug) {
      // Get the module to find its course_id
      const { data: module } = await getModuleById(id)
      if (!module) {
        return { data: null, error: new Error('Module not found') }
      }

      const slugIsUnique = await isModuleSlugUnique(
        module.course_id,
        updates.slug,
        id
      )
      if (!slugIsUnique) {
        return {
          data: null,
          error: new Error(`Slug "${updates.slug}" is already taken in this course`),
        }
      }
    }

    const { data, error } = await supabase
      .from('modules')
      .update(updates)
      .eq('id', id)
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
 * Reorder modules (update sequences)
 */
export async function reorderModules(
  courseId: string,
  moduleSequences: { id: string; sequence: number }[]
): Promise<{ success: boolean; error: Error | null }> {
  try {
    // Update each module's sequence
    for (const { id, sequence } of moduleSequences) {
      const { error } = await supabase
        .from('modules')
        .update({ sequence })
        .eq('id', id)
        .eq('course_id', courseId)

      if (error) {
        return { success: false, error: new Error(error.message) }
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
 * Soft delete module and recalculate sequences
 */
export async function deleteModule(
  moduleId: string
): Promise<{ success: boolean; error: Error | null }> {
  try {
    // Get the module
    const { data: module, error: getError } = await getModuleById(moduleId)
    if (getError || !module) {
      return { success: false, error: new Error('Module not found') }
    }

    // Soft delete the module
    const { error: deleteError } = await supabase
      .from('modules')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', moduleId)

    if (deleteError) {
      return { success: false, error: new Error(deleteError.message) }
    }

    // Recalculate sequences for remaining modules
    const { data: remainingModules } = await getModulesByCourseId(
      module.course_id
    )

    if (remainingModules && remainingModules.length > 0) {
      const sequences = remainingModules.map((m, index) => ({
        id: m.id,
        sequence: index + 1,
      }))
      await reorderModules(module.course_id, sequences)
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
 * Get module count for a course
 */
export async function getModuleCount(courseId: string): Promise<number> {
  try {
    const { count, error } = await supabase
      .from('modules')
      .select('*', { count: 'exact', head: true })
      .eq('course_id', courseId)
      .is('deleted_at', null)

    if (error) {
      console.error('Error getting module count:', error)
      return 0
    }

    return count || 0
  } catch (err) {
    console.error('Error getting module count:', err)
    return 0
  }
}

/**
 * Get total estimated duration for all modules in a course
 */
export async function getTotalDuration(courseId: string): Promise<number> {
  try {
    const { data, error } = await supabase
      .from('modules')
      .select('estimated_duration')
      .eq('course_id', courseId)
      .is('deleted_at', null)

    if (error || !data) {
      return 0
    }

    return data.reduce(
      (total, module) => total + (module.estimated_duration || 0),
      0
    )
  } catch (err) {
    console.error('Error getting total duration:', err)
    return 0
  }
}
