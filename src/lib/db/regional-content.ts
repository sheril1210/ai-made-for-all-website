/**
 * Database operations for Regional Content
 * Story 3.9: Regional Content Configuration
 */

import { supabase } from '@/lib/supabase/client'
import type { RegionalContent, Region } from '@/types/course'

/**
 * Get regional content for a module
 */
export async function getRegionalContent(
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
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

/**
 * Get regional content by region
 */
export async function getRegionalContentByRegion(
  moduleId: string,
  region: Region
): Promise<{ data: RegionalContent[]; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('regional_content')
      .select('*')
      .eq('module_id', moduleId)
      .eq('region', region)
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
 * Create regional content
 */
export async function createRegionalContent(input: {
  module_id: string
  region: Region
  content_type: string
  title: string
  content: string
  sequence?: number
}): Promise<{ data: RegionalContent | null; error: Error | null }> {
  try {
    let sequence = input.sequence
    if (sequence === undefined) {
      const { data: existing } = await getRegionalContentByRegion(input.module_id, input.region)
      sequence = (existing?.length || 0) + 1
    }

    const { data, error } = await supabase
      .from('regional_content')
      .insert({
        module_id: input.module_id,
        region: input.region,
        content_type: input.content_type,
        title: input.title,
        content: input.content,
        sequence,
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
 * Update regional content
 */
export async function updateRegionalContent(
  id: string,
  updates: Partial<RegionalContent>
): Promise<{ data: RegionalContent | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('regional_content')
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
 * Delete regional content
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
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

/**
 * Reorder regional content
 */
export async function reorderRegionalContent(
  items: { id: string; sequence: number }[]
): Promise<{ success: boolean; error: Error | null }> {
  try {
    for (const { id, sequence } of items) {
      const { error } = await supabase
        .from('regional_content')
        .update({ sequence })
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
