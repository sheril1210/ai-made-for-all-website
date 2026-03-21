/**
 * Course Management Types
 * Epic 3: Course Content Management
 */

export type DreyfusStage =
  | 'beginner'
  | 'intermediate'
  | 'competent'
  | 'proficient'
  | 'expert'

export type CourseStatus = 'draft' | 'published' | 'archived'

export type ContentType = 'video' | 'text' | 'mixed'

export type EnrollmentStatus = 'active' | 'completed' | 'dropped'

export type RegionalContentType =
  | 'case_study'
  | 'real_world_example'
  | 'cultural_context'

export type Region = 'UAE' | 'India' | 'Global'

export interface Course {
  id: string
  title: string
  slug: string
  description: string | null
  short_description: string | null
  dreyfus_stage: DreyfusStage
  age_group: string[]
  region: string[]
  thumbnail_url: string | null
  status: CourseStatus
  created_by: string | null
  published_at: string | null
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export interface Module {
  id: string
  course_id: string
  title: string
  slug: string
  description: string | null
  sequence: number
  content_type: ContentType
  content_url: string | null
  caption_url?: string | null
  transcript?: string | null
  estimated_duration: number | null // minutes
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export interface CoursePrerequisite {
  id: string
  course_id: string
  prerequisite_course_id: string
  created_at: string
}

export interface Enrollment {
  id: string
  user_id: string
  course_id: string
  enrolled_at: string
  completed_at: string | null
  progress_percentage: number
  last_accessed_at: string | null
  status: EnrollmentStatus
  created_at: string
  updated_at: string
  deleted_at: string | null
  certificates?: { id: string }[]
  assessments_passed?: boolean
}

export interface RegionalContent {
  id: string
  module_id: string
  region: Region
  content_type: RegionalContentType
  title: string
  content: string
  sequence: number
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export interface ModuleFile {
  id: string
  module_id: string
  file_name: string
  file_url: string
  file_size: number // bytes
  file_type: string // MIME type
  display_order: number
  created_at: string
  updated_at: string
  deleted_at: string | null
}

// Form Types
export interface CreateCourseInput {
  title: string
  slug?: string
  description?: string | null
  short_description?: string | null
  dreyfus_stage: DreyfusStage
  age_group?: string[] | null
  region?: string[] | null
  status?: CourseStatus
  thumbnail_url?: string | null
}

export interface UpdateCourseInput extends Partial<CreateCourseInput> {
  id: string
}

export interface CreateModuleInput {
  course_id: string
  title: string
  slug: string
  description?: string | null
  sequence?: number | null
  content_type: ContentType
  content_url?: string | null
  caption_url?: string | null
  transcript?: string | null
  estimated_duration?: number | null
}

export interface UpdateModuleInput extends Partial<CreateModuleInput> {
  id: string
}

// View Models
export interface CourseWithDetails extends Course {
  module_count: number
  enrollment_count: number
  prerequisites: Course[]
}

export interface ModuleWithFiles extends Module {
  files: ModuleFile[]
  regional_content: RegionalContent[]
}

// Validation Errors
export interface ValidationResult {
  valid: boolean
  errors: {
    title?: string
    description?: string
    modules?: string
    metadata?: string
    content?: string
  }
}

export interface ModuleProgress {
  id: string
  user_id: string
  module_id: string
  course_id: string
  status: 'not_started' | 'in_progress' | 'completed'
  progress_percentage: number
  time_spent_seconds: number
  last_accessed_at: string
  started_at: string | null
  completed_at: string | null
  supplementary_viewed?: boolean
  created_at: string
  updated_at: string
  deleted_at: string | null
}
