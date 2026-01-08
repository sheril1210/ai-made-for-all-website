/**
 * Database operations for Regional Content
 * Story 3.9: Regional Content Configuration
 */

import { supabase } from '@/lib/supabase/client'
import type { RegionalContent } from '@/types/course'

/**
 * Get all regional content for a module, ordered by sequence
 */
export async function getRegionalContentByModuleId(
  moduleId: string
): Promise<{ data: RegionalContent[]; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('regional_content')
      .select('*')
      .eq('module_id', moduleId)
      .is('deleted_at', null)
      .order('region', { ascending: true })
      .order('sequence', { ascending: true })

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
 * Upsert regional content (Create or Update)
 */
export async function upsertRegionalContent(
  input: Partial<RegionalContent> & { module_id: string; region: string; title: string; content: string }
): Promise<{ data: RegionalContent | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('regional_content')
      .upsert({
        ...input,
        updated_at: new Date().toISOString(),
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
      error: err instanceof Error ? err : new Error('Unknown error saving regional content'),
    }
  }
}

/**
 * Soft delete regional content
 */
export async function deleteRegionalContent(
  id: string
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const { error } = await supabase
      .from('regional_content')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)

    if (error) {
      return { success: false, error: new Error(error.message) }
    }

    return { success: true, error: null }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err : new Error('Unknown error deleting regional content'),
    }
  }
}

/**
 * Reorder regional content within a region
 */
export async function reorderRegionalContent(
  items: { id: string; sequence: number }[]
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const { error } = await supabase
      .from('regional_content')
      .upsert(items.map(item => ({
        ...item,
        updated_at: new Date().toISOString(),
      })))

    if (error) {
      return { success: false, error: new Error(error.message) }
    }

    return { success: true, error: null }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err : new Error('Unknown error reordering regional content'),
    }
  }
}
