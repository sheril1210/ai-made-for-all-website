/**
 * Database operations for Module Files
 * Epic 3: Story 3.5 - Content Upload to Supabase Storage
 */

import { supabase } from '@/lib/supabase/client'
import type { ModuleFile } from '@/types/course'

/**
 * Get files for a module
 */
export async function getModuleFiles(
  moduleId: string
): Promise<{ data: ModuleFile[]; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('module_files')
      .select('*')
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
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

/**
 * Add file to module
 */
export async function addModuleFile(input: {
  module_id: string
  file_name: string
  file_url: string
  file_size: number
  file_type: string
  display_order?: number
}): Promise<{ data: ModuleFile | null; error: Error | null }> {
  try {
    // Get next display order if not provided
    let displayOrder = input.display_order
    if (displayOrder === undefined) {
      const { data: existingFiles } = await getModuleFiles(input.module_id)
      displayOrder = (existingFiles?.length || 0) + 1
    }

    const { data, error } = await supabase
      .from('module_files')
      .insert({
        module_id: input.module_id,
        file_name: input.file_name,
        file_url: input.file_url,
        file_size: input.file_size,
        file_type: input.file_type,
        display_order: displayOrder,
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
 * Update module file
 */
export async function updateModuleFile(
  fileId: string,
  updates: Partial<ModuleFile>
): Promise<{ data: ModuleFile | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('module_files')
      .update(updates)
      .eq('id', fileId)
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
 * Soft delete module file
 */
export async function deleteModuleFile(
  fileId: string
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const { error } = await supabase
      .from('module_files')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', fileId)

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
 * Reorder module files
 */
export async function reorderModuleFiles(
  fileOrders: { id: string; display_order: number }[]
): Promise<{ success: boolean; error: Error | null }> {
  try {
    for (const { id, display_order } of fileOrders) {
      const { error } = await supabase
        .from('module_files')
        .update({ display_order })
        .eq('id', id)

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
