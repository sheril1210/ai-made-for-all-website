/**
 * Dreyfus Progression & Certificate Types
 * Epic 6: Dreyfus Progression & Certificate System
 */

import type { DreyfusStage } from './course'

/**
 * User's current Dreyfus progression state
 */
export interface DreyfusProgression {
  id: string
  user_id: string
  current_stage: DreyfusStage
  beginner_courses_completed: number
  intermediate_courses_completed: number
  competent_courses_completed: number
  proficient_courses_completed: number
  expert_courses_completed: number
  beginner_assessments_passed: number
  intermediate_assessments_passed: number
  competent_assessments_passed: number
  proficient_assessments_passed: number
  expert_assessments_passed: number
  total_assessments_passed: number
  total_learning_hours: number
  last_progression_date: string | null
  created_at: string
  updated_at: string
  deleted_at: string | null
}

/**
 * Requirements to reach a stage
 */
export interface DreyfusStageRequirements {
  id: string
  stage: DreyfusStage
  required_courses: number
  required_assessments: number
  required_hours: number | null
  next_stage: DreyfusStage | null
  created_at: string
}

/**
 * Certificate record for course completion
 */
export interface Certificate {
  id: string
  certificate_number: string
  user_id: string
  course_id: string
  full_name: string
  course_title: string
  dreyfus_stage: DreyfusStage
  completion_date: string
  issued_date: string
  pdf_url: string | null
  verification_url: string
  is_revoked: boolean
  revoked_at: string | null
  created_at: string
  deleted_at: string | null
}

/**
 * Student-facing certificate view
 */
export interface CertificateWithCourseDetails extends Certificate {
  course_slug?: string
}

/**
 * Progression calculation result
 */
export interface ProgressionCalculation {
  current_stage: DreyfusStage
  beginner_completed: number
  intermediate_completed: number
  assessments_passed: number
  progress_to_next_stage: number // 0-100
  can_advance: boolean
  requirements_met: {
    courses: boolean
    assessments: boolean
  }
}

/**
 * Stage advancement event
 */
export interface StageAdvancementEvent {
  user_id: string
  old_stage: DreyfusStage
  new_stage: DreyfusStage
  advancement_date: string
  total_courses_completed: number
  total_assessments_passed: number
}

/**
 * Progress metrics for dashboard
 */
export interface ProgressionMetrics {
  current_stage: DreyfusStage
  next_stage: DreyfusStage | null
  courses_completed_at_stage: number
  assessments_passed: number
  progress_percentage: number
  requirements: {
    courses_needed: number
    assessments_needed: number
    courses_remaining: number
    assessments_remaining: number
  }
  motivational_message: string
}

/**
 * Certificate generation input
 */
export interface GenerateCertificateInput {
  user_id: string
  course_id: string
  completion_date: string
  student_name: string
  course_title: string
  dreyfus_stage: DreyfusStage
  is_professional?: boolean
}

/**
 * Certificate generation result
 */
export interface GenerateCertificateResult {
  success: boolean
  certificate_id?: string
  certificate_number?: string
  pdf_url?: string
  verification_url?: string
  error?: string
}
