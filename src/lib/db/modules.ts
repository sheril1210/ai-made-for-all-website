/**
 * Database operations for Course Modules
 * Epic 3: Course Content Management
 * Story 3.4: Module Creation & Organization
 */

import { supabase } from '@/lib/supabase/client'
import type {
  Module,
  CreateModuleInput,
  UpdateModuleInput,
  RegionalContent,
  ModuleFile,
} from '@/types/course'
import { SupabaseClient } from '@supabase/supabase-js'

/**
 * Get all modules for a course, ordered by sequence
 */
export async function getModulesByCourseId(
  courseId: string,
  client: SupabaseClient = supabase
): Promise<{ data: Module[]; error: Error | null }> {
  try {
    const { data, error } = await client
      .from('modules')
      .select('id, course_id, title, slug, description, sequence, content_type, content_url, caption_url, transcript, estimated_duration, created_at, updated_at, deleted_at')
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
      error: err instanceof Error ? err : new Error('Unknown error loading modules'),
    }
  }
}

/**
 * Get module by ID
 */
export async function getModuleById(
  moduleId: string
): Promise<{ data: Module | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('modules')
      .select('id, course_id, title, slug, description, sequence, content_type, content_url, caption_url, transcript, estimated_duration, created_at, updated_at, deleted_at')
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
      error: err instanceof Error ? err : new Error('Unknown error loading module'),
    }
  }
}

/**
 * Get module by slug within a course
 */
export async function getModuleBySlug(
  courseSlug: string,
  moduleSlug: string,
  client: any = supabase
): Promise<{ data: any | null; error: Error | null }> {
  try {
    const { data, error } = await client
      .from('modules')
      .select('id, course_id, title, slug, description, sequence, content_type, content_url, caption_url, transcript, estimated_duration, created_at, updated_at, deleted_at, courses!inner(id, title, slug)')
      .eq('slug', moduleSlug)
      .eq('courses.slug', courseSlug)
      .is('deleted_at', null)
      .single()

    if (error) {
      return { data: null, error: new Error(error.message) }
    }

    return { data, error: null }
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err : new Error('Unknown error loading module by slug'),
    }
  }
}

/**
 * Get regional content for a module, prioritized by user region
 */
export async function getRegionalContent(
  moduleId: string,
  userRegion: string = 'Global',
  client: any = supabase
): Promise<{ data: RegionalContent[]; error: Error | null }> {
  try {
    const { data, error } = await client.rpc('get_regional_content_for_user', {
      p_module_id: moduleId,
      p_user_region: userRegion,
    })

    if (error) {
      return { data: [], error: new Error(error.message) }
    }

    return { data: data || [], error: null }
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err : new Error('Unknown error loading regional content'),
    }
  }
}

/**
 * Get supplementary files for a module
 */
export async function getModuleFiles(
  moduleId: string,
  client: any = supabase
): Promise<{ data: ModuleFile[]; error: Error | null }> {
  try {
    const { data, error } = await client
      .from('module_files')
      .select('id, module_id, file_name, file_url, file_size, file_type, display_order, created_at, updated_at, deleted_at')
      .eq('module_id', moduleId)
      .is('deleted_at', null)
      .order('display_order', { ascending: true })

    if (error) {
      return { data: [], error: new Error(error.message) }
    }

    return { data: data || [], error: null }
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err : new Error('Unknown error loading module files'),
    }
  }
}

/**
 * Check if a module slug is unique within a course
 */
export async function isModuleSlugUnique(
  courseId: string,
  slug: string,
  excludeModuleId?: string
): Promise<boolean> {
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
}

/**
 * Create a new module
 */
export async function createModule(
  input: CreateModuleInput
): Promise<{ data: Module | null; error: Error | null }> {
  try {
    // If sequence is not provided, get the next one
    let sequence = input.sequence
    if (!sequence) {
      const { count } = await supabase
        .from('modules')
        .select('*', { count: 'exact', head: true })
        .eq('course_id', input.course_id)
        .is('deleted_at', null)

      sequence = (count || 0) + 1
    }

    const { data, error } = await supabase
      .from('modules')
      .insert({
        course_id: input.course_id,
        title: input.title,
        slug: input.slug,
        description: input.description || null,
        sequence,
        content_type: input.content_type,
        content_url: input.content_url || null,
        caption_url: input.caption_url || null,
        transcript: input.transcript || null,
        estimated_duration: input.estimated_duration || null,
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
      error: err instanceof Error ? err : new Error('Unknown error creating module'),
    }
  }
}

/**
 * Update an existing module
 */
export async function updateModule(
  input: UpdateModuleInput
): Promise<{ data: Module | null; error: Error | null }> {
  try {
    const { id, ...updates } = input

    const { data, error } = await supabase
      .from('modules')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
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
      error: err instanceof Error ? err : new Error('Unknown error updating module'),
    }
  }
}

/**
 * Soft delete a module and recalculate sequences
 */
export async function deleteModule(
  moduleId: string,
  courseId: string
): Promise<{ success: boolean; error: Error | null }> {
  try {
    // 1. Soft delete the module
    const { error: deleteError } = await supabase
      .from('modules')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', moduleId)

    if (deleteError) {
      return { success: false, error: new Error(deleteError.message) }
    }

    // 2. Get remaining modules to recalculate sequences
    const { data: remainingModules, error: listError } = await getModulesByCourseId(courseId)

    if (listError) return { success: true, error: null } // Delete succeeded even if reordering fails

    // 3. Batch update sequences
    if (remainingModules && remainingModules.length > 0) {
      const updates = remainingModules.map((m, index) => ({
        id: m.id,
        course_id: courseId,
        title: m.title,
        slug: m.slug,
        sequence: index + 1,
        content_type: m.content_type,
        updated_at: new Date().toISOString(),
      }))

      // Supabase supports upsert for batch updates if ID is provided
      const { error: reorderError } = await supabase
        .from('modules')
        .upsert(updates)

      if (reorderError) {
        console.error('Error reordering modules after delete:', reorderError)
      }
    }

    return { success: true, error: null }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err : new Error('Unknown error deleting module'),
    }
  }
}

/**
 * Reorder modules for a course
 */
export async function reorderModules(
  courseId: string,
  moduleIds: string[]
): Promise<{ success: boolean; error: Error | null }> {
  try {
    // Get current modules to preserve their data
    const { data: currentModules, error: fetchError } = await supabase
      .from('modules')
      .select('*')
      .eq('course_id', courseId)
      .is('deleted_at', null)

    if (fetchError) throw new Error(fetchError.message)

    const updates = moduleIds.map((id, index) => {
      const existing = currentModules.find(m => m.id === id)
      if (!existing) throw new Error(`Module ${id} not found in course ${courseId}`)

      return {
        ...existing,
        sequence: index + 1,
        updated_at: new Date().toISOString(),
      }
    })

    const { error: upsertError } = await supabase
      .from('modules')
      .upsert(updates)

    if (upsertError) {
      return { success: false, error: new Error(upsertError.message) }
    }

    return { success: true, error: null }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err : new Error('Unknown error reordering modules'),
    }
  }
}
