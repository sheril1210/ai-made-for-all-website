/**
 * Teacher Resources & Class Management Types
 * Epic 8: Teacher Resources & Class Management
 */

import { DreyfusStage } from './course'

export type LessonPlanStatus = 'draft' | 'published' | 'archived'
export type ResourceType = 'pdf' | 'pptx' | 'docx' | 'image' | 'other'

// ============================================================================
// Lesson Plans (Story 8.1, 8.2, 8.3)
// ============================================================================

export interface LessonPlan {
  id: string
  title: string
  description: string | null
  subject: string
  age_group: string[]
  dreyfus_stage: DreyfusStage
  duration_minutes: number | null
  learning_objectives: string[] // JSONB array
  materials_needed: string[] | null // JSONB array
  procedure: string // Markdown or HTML
  assessment_ideas: string | null
  file_url: string | null // Supabase Storage path
  created_by: string | null
  status: LessonPlanStatus
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export interface LessonPlanResource {
  id: string
  lesson_plan_id: string
  title: string
  resource_type: ResourceType
  file_url: string // Supabase Storage path
  file_size_bytes: number
  created_at: string
  deleted_at: string | null
}

export interface LessonPlanWithResources extends LessonPlan {
  resources: LessonPlanResource[]
}

// ============================================================================
// Teacher Classes (Story 8.4)
// ============================================================================

export interface TeacherClass {
  id: string
  teacher_id: string
  class_name: string
  description: string | null
  school_year: string | null
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export interface TeacherClassStudent {
  id: string
  class_id: string
  student_id: string
  joined_at: string
  deleted_at: string | null
}

export interface TeacherClassWithStudents extends TeacherClass {
  student_count: number
  students: StudentInClass[]
}

export interface StudentInClass {
  id: string
  name: string
  email: string
  enrolled_courses: number
  average_progress: number
  average_score: number
  last_activity: string | null
  status: 'on_track' | 'at_risk' | 'completed'
}

// ============================================================================
// Shared Courses (Story 8.5)
// ============================================================================

export interface TeacherSharedCourse {
  id: string
  class_id: string
  course_id: string
  shared_by: string
  shared_at: string
  deleted_at: string | null
}

export interface SharedCourseWithDetails extends TeacherSharedCourse {
  course_title: string
  course_slug: string
  dreyfus_stage: DreyfusStage
  enrolled_count: number
}

// ============================================================================
// Class Progress (Story 8.6)
// ============================================================================

export interface ClassProgress {
  class_id: string
  average_completion_rate: number
  average_assessment_score: number
  total_courses_enrolled: number
  students_at_risk: number
}

export interface CourseProgressInClass {
  course_id: string
  course_title: string
  students_enrolled: number
  average_completion_rate: number
  average_assessment_score: number
}

export interface StudentProgressInClass {
  student_id: string
  student_name: string
  courses_enrolled: number
  average_progress: number
  average_assessment_score: number
  modules_completed?: string // e.g. "5 / 8"
  assessments_passed?: string // e.g. "3 / 4"
  last_activity_date: string | null
  status: 'on_track' | 'at_risk' | 'completed'
}

export interface StudentDetailedAnalytics {
  student_id: string
  student_name: string
  email?: string
  average_progress: number
  average_assessment_score: number
  last_activity_date: string | null
  course_breakdown: {
    course_id: string
    course_title: string
    progress_percentage: number
    assessment_score: number
    status: string
    modules_completed: string
    assessments_passed: string
  }[]
}

// ============================================================================
// Teacher Dashboard (Story 8.9)
// ============================================================================

export interface TeacherDashboardStats {
  total_classes: number
  total_students: number
  pending_grading: number
  qa_pending_moderation: number
}

export interface ClassCard {
  id: string
  class_name: string
  student_count: number
  average_progress: number
  students_at_risk: number
}

export interface StudentActivity {
  id: string
  student_id: string
  student_name: string
  activity_type: 'course_completed' | 'assessment_passed' | 'certificate_earned' | 'module_completed' | 'course_started'
  activity_description: string
  timestamp: string
  course_title?: string
  assessment_title?: string
}

// ============================================================================
// Resource Downloads (Story 8.10)
// ============================================================================

export interface ResourceDownload {
  id: string
  user_id: string
  resource_type: 'lesson_plan' | 'lesson_resource'
  resource_id: string
  downloaded_at: string
}

export interface LessonPlanDownloadAnalytics {
  lesson_plan_id: string
  lesson_plan_title: string
  total_downloads: number
  unique_downloaders: number
  last_downloaded_date: string | null
}

// ============================================================================
// Form Inputs
// ============================================================================

export interface CreateLessonPlanInput {
  title: string
  description?: string
  subject: string
  age_group: string[]
  dreyfus_stage: DreyfusStage
  duration_minutes?: number
  learning_objectives: string[]
  materials_needed?: string[]
  procedure: string
  assessment_ideas?: string
  status?: LessonPlanStatus
  file?: File
  file_url?: string | null
}

export interface UpdateLessonPlanInput extends Partial<CreateLessonPlanInput> {
  id: string
}

export interface CreateTeacherClassInput {
  class_name: string
  description?: string
  school_year?: string
}

export interface UpdateTeacherClassInput extends Partial<CreateTeacherClassInput> {
  id: string
}

export interface AddStudentsToClassInput {
  class_id: string
  student_ids: string[]
}

export interface ShareCourseInput {
  class_id: string
  course_id: string
}

// ============================================================================
// Search & Filter
// ============================================================================

export interface LessonPlanFilters {
  age_group?: string
  subject?: string
  dreyfus_stage?: DreyfusStage
  duration?: 'all' | 'short' | 'medium' | 'long' // <30, 30-60, 60+
  search?: string
}

export interface ClassProgressFilters {
  course_id?: string
  status?: 'all' | 'on_track' | 'at_risk' | 'completed'
}

// ============================================================================
// Validation
// ============================================================================

export interface LessonPlanValidationResult {
  valid: boolean
  errors: {
    title?: string
    subject?: string
    procedure?: string
    learning_objectives?: string
    age_group?: string
  }
}
