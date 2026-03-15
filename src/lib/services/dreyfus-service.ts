/**
 * Dreyfus Progression Service
 * Handles all database operations for Dreyfus progression, requirements, and certificates
 * Story 6.1, 6.4, 6.5, 6.6
 */

import { createClient } from '@/lib/supabase/client'
import type {
  DreyfusProgression,
  DreyfusStageRequirements,
  Certificate,
  ProgressionMetrics,
  GenerateCertificateInput,
  GenerateCertificateResult,
} from '@/types/dreyfus'
import type { DreyfusStage } from '@/types/course'

/**
 * Get user's Dreyfus progression (or create if not exists)
 */
export async function getUserDreyfusProgression(
  userId: string
): Promise<DreyfusProgression | null> {
  const supabase = createClient()

  // First try to fetch existing progression
  const { data, error } = await supabase
    .from('dreyfus_progression')
    .select('*')
    .eq('user_id', userId)
    .is('deleted_at', null)
    .single()

  if (error && error.code === 'PGRST116') {
    // Not found - create new progression
    const { data: newProgression, error: createError } = await supabase
      .from('dreyfus_progression')
      .insert({
        user_id: userId,
        current_stage: 'beginner',
        beginner_courses_completed: 0,
        intermediate_courses_completed: 0,
        competent_courses_completed: 0,
        proficient_courses_completed: 0,
        expert_courses_completed: 0,
        total_assessments_passed: 0,
        total_learning_hours: 0,
      })
      .select()
      .single()

    if (createError) {
      console.error('Error creating dreyfus progression:', createError)
      return null
    }
    return newProgression as DreyfusProgression
  }

  if (error) {
    console.error('Error fetching dreyfus progression:', error)
    return null
  }

  return data as DreyfusProgression
}

import { SupabaseClient } from '@supabase/supabase-js'

/**
 * Get all Dreyfus stage requirements
 */
export async function getAllStageRequirements(
  client?: SupabaseClient
): Promise<DreyfusStageRequirements[]> {
  const supabase = client || createClient()

  const { data, error } = await supabase
    .from('dreyfus_stage_requirements')
    .select('*')
    .order('stage', { ascending: true })

  if (error) {
    console.error('Error fetching stage requirements:', error)
    return []
  }

  return (data || []) as DreyfusStageRequirements[]
}

/**
 * Get requirements for a specific stage
 */
export async function getStageRequirements(
  stage: DreyfusStage
): Promise<DreyfusStageRequirements | null> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('dreyfus_stage_requirements')
    .select('*')
    .eq('stage', stage)
    .single()

  if (error) {
    console.error(`Error fetching requirements for ${stage}:`, error)
    return null
  }

  return data as DreyfusStageRequirements
}

/**
 * Calculate user's current Dreyfus stage using database function
 */
export async function calculateCurrentStage(userId: string): Promise<DreyfusStage> {
  const supabase = createClient()

  const { data, error } = await supabase.rpc('calculate_dreyfus_stage', {
    p_user_id: userId,
  })

  if (error) {
    console.error('Error calculating Dreyfus stage:', error)
    return 'beginner'
  }

  return (data as DreyfusStage) || 'beginner'
}

/**
 * Update user's Dreyfus progression after course completion or assessment
 */
export async function updateProgressionAfterCompletion(
  userId: string,
  type: 'course' | 'assessment',
  courseStage?: DreyfusStage
): Promise<boolean> {
  const supabase = createClient()

  if (type === 'course' && courseStage) {
    // Increment appropriate course counter
    const countField =
      courseStage === 'beginner'
        ? 'beginner_courses_completed'
        : courseStage === 'intermediate'
          ? 'intermediate_courses_completed'
          : courseStage === 'competent'
            ? 'competent_courses_completed'
            : courseStage === 'proficient'
              ? 'proficient_courses_completed'
              : 'expert_courses_completed'

    const { error: updateError } = await supabase.rpc('increment_progression_counter', {
      p_user_id: userId,
      p_field: countField,
    })

    if (updateError) {
      console.error('Error updating progression:', updateError)
      return false
    }
  } else if (type === 'assessment' && courseStage) {
    // Logic for stage-specific assessment counters if triggered manually
    // However, the triggers in the DB now handle this automatically.
    // We increment total for legacy, but DB trigger will recalculate per stage.
    const { error: updateError } = await supabase.rpc('increment_progression_counter', {
      p_user_id: userId,
      p_field: 'total_assessments_passed',
    })

    if (updateError) {
      console.error('Error updating assessments:', updateError)
      return false
    }
  }

  // Check for stage advancement
  const newStage = await calculateCurrentStage(userId)
  const progression = await getUserDreyfusProgression(userId)

  if (progression && progression.current_stage !== newStage) {
    // Update stage and last_progression_date
    const { error: stageError } = await supabase
      .from('dreyfus_progression')
      .update({
        current_stage: newStage,
        last_progression_date: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', userId)

    if (stageError) {
      console.error('Error updating stage:', stageError)
      return false
    }

    // Story 9.3: Notify Parent of Stage Advancement
    try {
      const { notifyChildStageAdvanced } = await import('@/lib/services/notificationService')
      const adminSupabase = (await import('@/lib/supabase/server')).createAdminClient()

      // Fetch student data
      const { data: student } = await adminSupabase
        .from('profiles')
        .select('full_name')
        .eq('id', userId)
        .single()

      if (student) {
        // Check if student is < 18 and has linked parents
        const { data: studentData } = await adminSupabase
          .from('students')
          .select('age_group')
          .eq('id', userId)
          .single()

        if (studentData && (studentData.age_group === '10-13' || studentData.age_group === '14-17')) {
          const { data: parentLinks } = await adminSupabase
            .from('parent_child_links')
            .select('parent_id')
            .eq('child_id', userId)
            .eq('status', 'active')
            .is('deleted_at', null)

          if (parentLinks && parentLinks.length > 0) {
            for (const link of parentLinks) {
              await notifyChildStageAdvanced(
                link.parent_id,
                student.full_name || 'Student',
                newStage.charAt(0).toUpperCase() + newStage.slice(1),
                `/dashboard/parent?childId=${userId}`
              )
            }
          }
        }
      }
    } catch (notifyError) {
      console.error('Failed to trigger parent stage advanced notification:', notifyError)
    }

    return true // Stage advancement happened
  }

  return false
}

/**
 * Get user's certificates
 */
export async function getUserCertificates(userId: string): Promise<Certificate[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('certificates')
    .select(
      `
      *,
      courses:course_id(slug)
    `
    )
    .eq('user_id', userId)
    .is('deleted_at', null)
    .order('issued_date', { ascending: false })

  if (error) {
    console.error('Error fetching certificates:', error)
    return []
  }

  return (data || []) as Certificate[]
}

/**
 * Get certificate by ID
 */
export async function getCertificateById(
  id: string
): Promise<Certificate | null> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('certificates')
    .select('*')
    .eq('id', id)
    .is('deleted_at', null)
    .single()

  if (error) {
    console.error('Error fetching certificate by ID:', error)
    return null
  }

  return data as Certificate
}

/**
 * Get certificate by number (for verification)
 */
export async function getCertificateByNumber(
  certificateNumber: string
): Promise<Certificate | null> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('certificates')
    .select('*')
    .eq('certificate_number', certificateNumber)
    .is('deleted_at', null)
    .single()

  if (error) {
    console.error('Error fetching certificate:', error)
    return null
  }

  return data as Certificate
}

/**
 * Generate unique certificate number
 */
function generateCertificateNumber(): string {
  const year = new Date().getFullYear()
  const randomChars = Math.random().toString(16).substring(2, 10).toUpperCase().padStart(8, '0')
  return `AIFA-${year}-${randomChars}`
}

/**
 * Create certificate record (called after PDF generation)
 */
export async function createCertificate(
  input: GenerateCertificateInput,
  pdfUrl?: string
): Promise<GenerateCertificateResult> {
  const supabase = createClient()

  const certificateNumber = generateCertificateNumber()
  const verificationUrl = `/verify/${certificateNumber}`

  const { data, error } = await supabase
    .from('certificates')
    .insert({
      certificate_number: certificateNumber,
      user_id: input.user_id,
      course_id: input.course_id,
      full_name: input.student_name,
      course_title: input.course_title,
      dreyfus_stage: input.dreyfus_stage,
      completion_date: input.completion_date,
      pdf_url: pdfUrl || null,
      verification_url: verificationUrl,
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating certificate record:', error)
    return {
      success: false,
      error: error.message,
    }
  }

  return {
    success: true,
    certificate_id: (data as any).id,
    certificate_number: certificateNumber,
    pdf_url: pdfUrl,
    verification_url: verificationUrl,
  }
}

/**
 * Mark certificate celebration as shown
 */
export async function markCertificateCelebrated(certificateId: string): Promise<boolean> {
  const supabase = createClient()

  const { error } = await supabase
    .from('certificates')
    .update({
      celebration_shown_at: new Date().toISOString()
    })
    .eq('id', certificateId)

  if (error) {
    console.error('Error marking certificate celebrated:', error)
    return false
  }

  return true
}

/**
 * Get progression metrics for dashboard display
 */
export async function getProgressionMetrics(
  userId: string
): Promise<ProgressionMetrics | null> {
  const progression = await getUserDreyfusProgression(userId)
  if (!progression) return null

  // Fetch requirements for the CURRENT stage (what needs to be done to complete this stage)
  const currentRequirements = await getStageRequirements(progression.current_stage)

  if (!currentRequirements) {
    // Should not happen for valid stages
    return null
  }

  // If no next_stage, we are at Expert/Max level
  if (!currentRequirements.next_stage) {
    return {
      current_stage: progression.current_stage,
      next_stage: null,
      courses_completed_at_stage: progression.expert_courses_completed,
      assessments_passed: progression.expert_assessments_passed,
      progress_percentage: 100,
      requirements: {
        courses_needed: 0,
        assessments_needed: 0,
        courses_remaining: 0,
        assessments_remaining: 0,
      },
      motivational_message: 'You are an Expert! Keep sharing your knowledge with others.',
    }
  }

  // Get counts specific to the CURRENT stage
  let coursesCompleted = 0
  let assessmentsPassed = 0

  switch (progression.current_stage) {
    case 'beginner':
      coursesCompleted = progression.beginner_courses_completed
      assessmentsPassed = progression.beginner_assessments_passed
      break
    case 'intermediate':
      coursesCompleted = progression.intermediate_courses_completed
      assessmentsPassed = progression.intermediate_assessments_passed
      break
    case 'competent':
      coursesCompleted = progression.competent_courses_completed
      assessmentsPassed = progression.competent_assessments_passed
      break
    case 'proficient':
      // Ensure we use the Proficient counters explicitly
      coursesCompleted = progression.proficient_courses_completed
      assessmentsPassed = progression.proficient_assessments_passed

      // Fallback/Correction: If passed is 0 but user has legacy data, maybe check total? 
      // But we want STRICT stage progression now.
      break
    case 'expert':
      coursesCompleted = progression.expert_courses_completed
      assessmentsPassed = progression.expert_assessments_passed
      break
  }

  // Calculate metrics based on CURRENT stage requirements
  const coursesNeeded = currentRequirements.required_courses
  const assessmentsNeeded = currentRequirements.required_assessments

  const coursesRemaining = Math.max(0, coursesNeeded - coursesCompleted)
  const assessmentsRemaining = Math.max(0, assessmentsNeeded - assessmentsPassed)

  const totalRequirements = coursesNeeded + assessmentsNeeded
  const completedRequirements =
    Math.min(coursesCompleted, coursesNeeded) +
    Math.min(assessmentsPassed, assessmentsNeeded)

  // Avoid division by zero
  const progressPercentage = totalRequirements > 0
    ? Math.round((completedRequirements / totalRequirements) * 100)
    : 100

  let motivationalMessage = ''
  if (progressPercentage === 0) {
    motivationalMessage = "You're just getting started! Keep learning."
  } else if (progressPercentage < 75) {
    motivationalMessage = `You're making great progress toward ${currentRequirements.next_stage}!`
  } else if (progressPercentage < 100) {
    motivationalMessage = `Almost there! Just a little more to unlock ${currentRequirements.next_stage}.`
  } else {
    motivationalMessage = `Congratulations! You've advanced to ${currentRequirements.next_stage}!`
  }

  return {
    current_stage: progression.current_stage,
    next_stage: currentRequirements.next_stage,
    courses_completed_at_stage: coursesCompleted,
    assessments_passed: assessmentsPassed,
    progress_percentage: progressPercentage,
    requirements: {
      courses_needed: coursesNeeded,
      assessments_needed: assessmentsNeeded,
      courses_remaining: coursesRemaining,
      assessments_remaining: assessmentsRemaining,
    },
    motivational_message: motivationalMessage,
  }
}

/**
 * Check if user can enroll in course based on Dreyfus stage (Story 6.3)
 */
export async function canEnrollInCourse(
  userId: string,
  requiredStage: DreyfusStage
): Promise<{ allowed: boolean; message: string }> {
  if (requiredStage === 'beginner') {
    return { allowed: true, message: 'Beginner courses are available to all' }
  }

  const progression = await getUserDreyfusProgression(userId)
  if (!progression) {
    return { allowed: false, message: 'Unable to determine your skill stage' }
  }

  const stageHierarchy: DreyfusStage[] = [
    'beginner',
    'intermediate',
    'competent',
    'proficient',
    'expert',
  ]
  const userStageIndex = stageHierarchy.indexOf(progression.current_stage)
  const requiredStageIndex = stageHierarchy.indexOf(requiredStage)

  if (userStageIndex >= requiredStageIndex) {
    return { allowed: true, message: 'You have met the prerequisites' }
  }

  const nextRequirements = await getStageRequirements(progression.current_stage)
  const message = `You need to reach ${requiredStage} stage before enrolling in this course. Complete ${nextRequirements?.required_courses || 0} ${requiredStage} courses and pass ${nextRequirements?.required_assessments || 0} assessments to unlock.`

  return { allowed: false, message }
}

/**
 * Get child's certificates (for parents) - Story 6.6
 */
export async function getChildCertificates(childUserId: string): Promise<Certificate[]> {
  // Same as getUserCertificates - RLS will handle access control
  return getUserCertificates(childUserId)
}
