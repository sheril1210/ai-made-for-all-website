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
  DreyfusStage,
  CourseStatus,
} from '@/types/course'
import { SupabaseClient } from '@supabase/supabase-js'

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
        thumbnail_url: input.thumbnail_url || null,
        age_group: input.age_group || [],
        region: input.region || [],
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
  courseId: string,
  client: SupabaseClient = supabase
): Promise<{ data: Course | null; error: Error | null }> {
  try {
    const { data, error } = await client
      .from('courses')
      .select('id, title, slug, description, short_description, dreyfus_stage, status, thumbnail_url, age_group, region, created_at, updated_at, published_at, created_by, deleted_at')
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
  slug: string,
  client: SupabaseClient = supabase
): Promise<{ data: Course | null; error: Error | null }> {
  try {
    const { data, error } = await client
      .from('courses')
      .select('id, title, slug, description, short_description, dreyfus_stage, status, thumbnail_url, age_group, region, created_at, updated_at, published_at, created_by, deleted_at')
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
 * Story 3.6: Public Course Catalog with SSR
 */
export async function listCourses(
  options?: {
    status?: CourseStatus | 'deleted'
    search?: string
    dreyfus_stage?: DreyfusStage
    age_group?: string
    region?: string
    sort?: 'recent' | 'popular' | 'title'
    page?: number
    pageSize?: number
  },
  client: SupabaseClient = supabase
): Promise<{ data: CourseWithDetails[]; count: number; error: Error | null }> {
  try {
    const {
      status,
      search,
      dreyfus_stage,
      age_group,
      region,
      sort = 'recent',
      page = 1,
      pageSize = 20,
    } = options || {}

    // We use a query that selects courses and counts enrollments
    let query = client
      .from('courses')
      .select('*, enrollments(count), modules(count)', { count: 'exact' })

    // Handle soft delete filter
    if (status === 'deleted') {
      query = query.not('deleted_at', 'is', null)
    } else {
      query = query.is('deleted_at', null)
      if (status) {
        query = query.eq('status', status)
      }
    }

    if (dreyfus_stage) {
      query = query.eq('dreyfus_stage', dreyfus_stage)
    }

    if (search) {
      query = query.or(`title.ilike.%${search}%,short_description.ilike.%${search}%`)
    }

    if (age_group) {
      query = query.contains('age_group', [age_group])
    }

    if (region) {
      query = query.contains('region', [region])
    }

    // Sorting
    if (sort === 'title') {
      query = query.order('title', { ascending: true })
    } else if (sort === 'popular') {
      // Sorting by related count is hard in basic Supabase client queries without views.
      // Defaulting to recent for now, or we can fetch all and sort if count is small.
      // Better: In a real app, we'd use a view.
      query = query.order('created_at', { ascending: false })
    } else {
      query = query.order('created_at', { ascending: false })
    }

    // Pagination
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1
    query = query.range(from, to)

    const { data, error, count } = await query

    if (error) {
      return { data: [], count: 0, error: new Error(error.message) }
    }

    // Transform to CourseWithDetails
    const transformedData: CourseWithDetails[] = (data || []).map((course: any) => ({
      ...course,
      enrollment_count: course.enrollments?.[0]?.count || 0,
      module_count: course.modules?.[0]?.count || 0,
      prerequisites: [], // Not needed for catalog view usually
    }))

    // If popular sort is requested, and we can't do it in SQL easily, 
    // we might need to handle it differently. 
    // For now, let's stick to this.
    if (sort === 'popular') {
      transformedData.sort((a, b) => b.enrollment_count - a.enrollment_count)
    }

    return { data: transformedData, count: count || 0, error: null }
  } catch (err) {
    return {
      data: [],
      count: 0,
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
      // Fetch core content + count of assessments (as valid content type)
      .select('id, content_url, description, assessments(count)')
      .eq('course_id', courseId)
      .is('deleted_at', null)

    if (!modules || modules.length === 0) {
      errors.modules = 'At least one module is required'
    } else {
      // Impact Analysis: 
      // Previously strictly checked for content_url (Video) or Description (Text).
      // Now checks for EITHER content_url OR substantial description OR assessments (Quiz).
      // This allows quiz-only modules to be published.
      const modulesWithoutContent = modules.filter((m: any) => {
        const hasVideo = !!m.content_url;
        const hasText = !!m.description && m.description.trim().length > 10;
        // Check if module has any associated assessments
        const hasAssessment = m.assessments?.[0]?.count > 0;

        return !hasVideo && !hasText && !hasAssessment;
      })

      if (modulesWithoutContent.length > 0) {
        errors.content = `${modulesWithoutContent.length} module(s) missing content (video, text, or assessment)`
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

/**
 * Restore soft-deleted course
 */
export async function restoreCourse(
  courseId: string
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const { error } = await supabase
      .from('courses')
      .update({ deleted_at: null })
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

