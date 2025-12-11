/**
 * Database operations for Course Management
 * Epic 3: Course Content Management
 * Stories: 3.2, 3.3, 3.4, 3.10
 */

import { supabase } from '@/lib/supabase/client'
import type {
  Course,
  CreateCourseInput,
  UpdateCourseInput,
  CourseWithDetails,
  ValidationResult,
} from '@/types/course'

/**
 * Generate URL-friendly slug from title
 */
export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/[\s_]+/g, '-') // Replace spaces and underscores with hyphens
    .replace(/^-+|-+$/g, '') // Remove leading/trailing hyphens
}

/**
 * Check if slug is unique
 */
export async function isSlugUnique(
  slug: string,
  excludeCourseId?: string
): Promise<boolean> {
  const query = supabase
    .from('courses')
    .select('id')
    .eq('slug', slug)
    .is('deleted_at', null)

  if (excludeCourseId) {
    query.neq('id', excludeCourseId)
  }

  const { data, error } = await query

  if (error) {
    console.error('Error checking slug uniqueness:', error)
    return false
  }

  return data.length === 0
}

/**
 * Create a new course
 * Story 3.2: Admin Course Creation Interface
 */
export async function createCourse(
  input: CreateCourseInput
): Promise<{ data: Course | null; error: Error | null }> {
  try {
    // Generate slug if not provided
    const slug = input.slug || generateSlug(input.title)

    // Check slug uniqueness
    const slugIsUnique = await isSlugUnique(slug)
    if (!slugIsUnique) {
      return {
        data: null,
        error: new Error(`Slug "${slug}" is already taken`),
      }
    }

    // Insert course
    const { data, error } = await supabase
      .from('courses')
      .insert({
        title: input.title,
        slug,
        description: input.description || null,
        short_description: input.short_description || null,
        dreyfus_stage: input.dreyfus_stage,
        status: input.status || 'draft',
        thumbnail_url: null, // Will be updated after thumbnail upload
        age_group: [],
        region: [],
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
 * Update course
 * Story 3.3: Course Metadata & Configuration
 */
export async function updateCourse(
  input: UpdateCourseInput
): Promise<{ data: Course | null; error: Error | null }> {
  try {
    const { id, ...updates } = input

    // If slug is being updated, check uniqueness
    if (updates.slug) {
      const slugIsUnique = await isSlugUnique(updates.slug, id)
      if (!slugIsUnique) {
        return {
          data: null,
          error: new Error(`Slug "${updates.slug}" is already taken`),
        }
      }
    }

    const { data, error } = await supabase
      .from('courses')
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
 * Get course by ID
 */
export async function getCourseById(
  courseId: string
): Promise<{ data: Course | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('id', courseId)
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
 * Get course by slug
 */
export async function getCourseBySlug(
  slug: string
): Promise<{ data: Course | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('slug', slug)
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
 * List courses with filters
 * Story 3.10: Course Publishing & Versioning
 */
export async function listCourses(filters?: {
  status?: string
  search?: string
}): Promise<{ data: Course[]; error: Error | null }> {
  try {
    let query = supabase
      .from('courses')
      .select('*')
      .is('deleted_at', null)
      .order('created_at', { ascending: false })

    if (filters?.status) {
      query = query.eq('status', filters.status)
    }

    if (filters?.search) {
      query = query.or(
        `title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`
      )
    }

    const { data, error } = await query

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
 * Soft delete course
 * Story 3.10: Course Publishing & Versioning
 */
export async function deleteCourse(
  courseId: string
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const { error } = await supabase
      .from('courses')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', courseId)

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
 * Publish course (with validation)
 * Story 3.10: Course Publishing & Versioning
 */
export async function publishCourse(
  courseId: string
): Promise<{ success: boolean; validation?: ValidationResult; error: Error | null }> {
  try {
    // Validate course before publishing
    const validation = await validateCourseForPublishing(courseId)

    if (!validation.valid) {
      return { success: false, validation, error: null }
    }

    // Update status to published
    const { error } = await supabase
      .from('courses')
      .update({
        status: 'published',
        published_at: new Date().toISOString(),
      })
      .eq('id', courseId)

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
 * Validate course for publishing
 * Story 3.10: Course Publishing & Versioning
 */
export async function validateCourseForPublishing(
  courseId: string
): Promise<ValidationResult> {
  const errors: ValidationResult['errors'] = {}

  try {
    // Get course
    const { data: course, error: courseError } = await getCourseById(courseId)

    if (courseError || !course) {
      errors.title = 'Course not found'
      return { valid: false, errors }
    }

    // Check title
    if (!course.title || course.title.trim().length === 0) {
      errors.title = 'Title is required'
    }

    // Check description
    if (!course.description || course.description.trim().length === 0) {
      errors.description = 'Description is required'
    }

    // Check metadata
    const metadataErrors: string[] = []
    if (!course.age_group || course.age_group.length === 0) {
      metadataErrors.push('At least one age group must be selected')
    }
    if (!course.region || course.region.length === 0) {
      metadataErrors.push('At least one region must be selected')
    }
    if (metadataErrors.length > 0) {
      errors.metadata = metadataErrors.join(', ')
    }

    // Check modules
    const { data: modules } = await supabase
      .from('modules')
      .select('id, content_url')
      .eq('course_id', courseId)
      .is('deleted_at', null)

    if (!modules || modules.length === 0) {
      errors.modules = 'At least one module is required'
    } else {
      const modulesWithoutContent = modules.filter((m) => !m.content_url)
      if (modulesWithoutContent.length > 0) {
        errors.content = `${modulesWithoutContent.length} module(s) missing content`
      }
    }

    return {
      valid: Object.keys(errors).length === 0,
      errors,
    }
  } catch (err) {
    errors.title = 'Validation error occurred'
    return { valid: false, errors }
  }
}

/**
 * Archive course
 * Story 3.10: Course Publishing & Versioning
 */
export async function archiveCourse(
  courseId: string
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const { error } = await supabase
      .from('courses')
      .update({ status: 'archived' })
      .eq('id', courseId)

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
 * Unpublish course (move to draft)
 * Story 3.10: Course Publishing & Versioning
 */
export async function unpublishCourse(
  courseId: string
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const { error } = await supabase
      .from('courses')
      .update({ status: 'draft' })
      .eq('id', courseId)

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
