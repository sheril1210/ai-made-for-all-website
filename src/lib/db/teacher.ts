/**
 * Database operations for Teacher Resources & Class Management
 * Epic 8: Teacher Resources & Class Management
 * Stories: 8.1-8.10
 */

// Superseded by direct imports in functions or check if it's actually used
import { supabase } from '@/lib/supabase/client'
import type {
  LessonPlan,
  LessonPlanResource,
  LessonPlanWithResources,
  TeacherClass,
  TeacherClassStudent,
  TeacherClassWithStudents,
  TeacherSharedCourse,
  SharedCourseWithDetails,
  ClassProgress,
  CourseProgressInClass,
  StudentProgressInClass,
  StudentDetailedAnalytics,
  CreateLessonPlanInput,
  UpdateLessonPlanInput,
  CreateTeacherClassInput,
  UpdateTeacherClassInput,
  AddStudentsToClassInput,
  ShareCourseInput,
  LessonPlanFilters,
  ClassProgressFilters,
  LessonPlanValidationResult,
  TeacherDashboardStats,
  ClassCard,
  StudentActivity,
  ResourceDownload,
  LessonPlanDownloadAnalytics,
  ResourceType,
} from '@/types/teacher'

// ============================================================================
// Lesson Plans (Story 8.1, 8.2, 8.3, 8.8)
// ============================================================================

/**
 * Create a new lesson plan (Admin only)
 * Story 8.8: Admin Lesson Plan Management Interface
 */
export async function createLessonPlan(
  input: CreateLessonPlanInput
): Promise<{ data: LessonPlan | null; error: Error | null }> {
  try {
    const { file, ...insertData } = input

    // 1. Insert base record
    const { data, error } = await supabase
      .from('lesson_plans')
      .insert({
        title: insertData.title,
        description: insertData.description || null,
        subject: insertData.subject,
        age_group: insertData.age_group,
        dreyfus_stage: insertData.dreyfus_stage,
        duration_minutes: insertData.duration_minutes || null,
        learning_objectives: insertData.learning_objectives,
        materials_needed: insertData.materials_needed || null,
        procedure: insertData.procedure,
        assessment_ideas: insertData.assessment_ideas || null,
        status: insertData.status || 'draft',
        file_url: null,
      })
      .select()
      .single()

    if (error) {
      return { data: null, error: new Error(error.message) }
    }

    // 2. Upload file if provided
    if (file && data) {
      const { url, error: uploadError } = await uploadLessonPlanFile(file, data.id)
      if (uploadError) {
        console.error('Error uploading lesson plan PDF:', uploadError)
        // We continue anyway, as the record is created. User can retry edit.
      } else {
        // Update URL
        const fullUrl = `${data.id}/${url}`
        await supabase
          .from('lesson_plans')
          .update({ file_url: fullUrl })
          .eq('id', data.id)
        
        data.file_url = fullUrl
      }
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
 * Update lesson plan (Admin only)
 * Story 8.8: Admin Lesson Plan Management Interface
 */
export async function updateLessonPlan(
  input: UpdateLessonPlanInput
): Promise<{ data: LessonPlan | null; error: Error | null }> {
  try {
    const { id, file, ...updates } = input

    // Handle file upload if present
    let fileUrl = updates.file_url
    if (file) {
      const { url, error: uploadError } = await uploadLessonPlanFile(file, id)
      if (uploadError) {
        return { data: null, error: new Error(`File upload failed: ${uploadError.message}`) }
      }
      fileUrl = `${id}/${url}`
    }

    const { data, error } = await supabase
      .from('lesson_plans')
      .update({
        ...updates,
        file_url: fileUrl,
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
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

/**
 * Get lesson plan by ID
 * Story 8.3: Lesson Plan Detail View & Download
 */
export async function getLessonPlanById(
  lessonPlanId: string,
  isAdmin: boolean = false
): Promise<{ data: LessonPlanWithResources | null; error: Error | null }> {
  try {
    let query = supabase
      .from('lesson_plans')
      .select('*')
      .eq('id', lessonPlanId)
      .is('deleted_at', null)

    if (!isAdmin) {
      query = query.eq('status', 'published')
    }

    const { data: lessonPlan, error: lessonPlanError } = await query.single()

    if (lessonPlanError || !lessonPlan) {
      return { data: null, error: new Error('Lesson plan not found') }
    }

    // Get resources
    const { data: resources, error: resourcesError } = await supabase
      .from('lesson_plan_resources')
      .select('*')
      .eq('lesson_plan_id', lessonPlanId)
      .is('deleted_at', null)
      .order('created_at', { ascending: true })

    if (resourcesError) {
      return { data: null, error: new Error(resourcesError.message) }
    }

    return {
      data: {
        ...lessonPlan,
        resources: resources || [],
      },
      error: null,
    }
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

/**
 * List published lesson plans with filters
 * Story 8.2: Lesson Plan Library Interface for Teachers
 */
export async function listLessonPlans(
  filters?: LessonPlanFilters,
  page: number = 1,
  pageSize: number = 20
): Promise<{ data: LessonPlan[]; total: number; error: Error | null }> {
  try {
    let query = supabase
      .from('lesson_plans')
      .select('*', { count: 'exact' })
      .eq('status', 'published')
      .is('deleted_at', null)
      .order('created_at', { ascending: false })

    // Apply filters
    if (filters?.age_group) {
      query = query.contains('age_group', [filters.age_group])
    }

    if (filters?.subject) {
      query = query.eq('subject', filters.subject)
    }

    if (filters?.dreyfus_stage) {
      query = query.eq('dreyfus_stage', filters.dreyfus_stage)
    }

    if (filters?.duration) {
      switch (filters.duration) {
        case 'short':
          query = query.lt('duration_minutes', 30)
          break
        case 'medium':
          query = query.gte('duration_minutes', 30).lte('duration_minutes', 60)
          break
        case 'long':
          query = query.gt('duration_minutes', 60)
          break
      }
    }

    if (filters?.search) {
      query = query.or(
        `title.ilike.%${filters.search}%,description.ilike.%${filters.search}%,subject.ilike.%${filters.search}%`
      )
    }

    // Pagination
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1
    query = query.range(from, to)

    const { data, error, count } = await query

    if (error) {
      return { data: [], total: 0, error: new Error(error.message) }
    }

    return { data: data || [], total: count || 0, error: null }
  } catch (err) {
    return {
      data: [],
      total: 0,
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

/**
 * Add resource to lesson plan (Admin only)
 * Story 8.8: Admin Lesson Plan Management Interface
 */
export async function addLessonPlanResource(
  lessonPlanId: string,
  title: string,
  resourceType: ResourceType,
  file: File
): Promise<{ data: LessonPlanResource | null; error: Error | null }> {
  try {
    const resourceId = crypto.randomUUID()
    
    // 1. Upload file
    const { url, size, error: uploadError } = await uploadLessonResource(file, lessonPlanId, resourceId)
    if (uploadError) {
      return { data: null, error: uploadError }
    }

    // 2. Insert record
    const { data, error } = await supabase
      .from('lesson_plan_resources')
      .insert({
        id: resourceId,
        lesson_plan_id: lessonPlanId,
        title,
        resource_type: resourceType,
        file_url: url,
        file_size_bytes: size,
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
 * Upload lesson plan PDF
 */
export async function uploadLessonPlanFile(
  file: File,
  lessonPlanId: string
): Promise<{ url: string; error?: Error }> {
  try {
    const filename = file.name
    const path = `${lessonPlanId}/${filename}`
    const { error } = await supabase.storage
      .from('lesson-plans')
      .upload(path, file, { upsert: true, cacheControl: '3600' })

    if (error) throw error
    return { url: filename }
  } catch (err) {
    return { url: '', error: err instanceof Error ? err : new Error('Upload failed') }
  }
}

/**
 * Upload supplemental resource
 */
export async function uploadLessonResource(
  file: File,
  lessonPlanId: string,
  resourceId: string
): Promise<{ url: string; size: number; error?: Error }> {
  try {
    const path = `${lessonPlanId}/${resourceId}/${file.name}`
    const { error } = await supabase.storage
      .from('lesson-resources')
      .upload(path, file, { upsert: true, cacheControl: '3600' })

    if (error) throw error
    return { url: path, size: file.size }
  } catch (err) {
    return { url: '', size: 0, error: err instanceof Error ? err : new Error('Upload failed') }
  }
}

/**
 * Delete lesson plan resource
 */
export async function deleteLessonPlanResource(
  resource: LessonPlanResource
): Promise<{ success: boolean; error: Error | null }> {
  try {
    // 1. Delete from storage
    const { error: storageError } = await supabase.storage
      .from('lesson-resources')
      .remove([resource.file_url])

    if (storageError) {
      console.warn('Storage delete fail:', storageError)
    }

    // 2. Soft delete record
    const { error } = await supabase
      .from('lesson_plan_resources')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', resource.id)

    if (error) throw error
    return { success: true, error: null }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err : new Error('Delete failed') }
  }
}

/**
 * Archive lesson plan (Admin only)
 * Story 8.8: Admin Lesson Plan Management Interface
 */
export async function archiveLessonPlan(
  lessonPlanId: string
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const { error } = await supabase
      .from('lesson_plans')
      .update({ status: 'archived' })
      .eq('id', lessonPlanId)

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
 * Validate lesson plan for publishing
 * Story 8.8: Admin Lesson Plan Management Interface
 */
export async function validateLessonPlan(
  lessonPlan: CreateLessonPlanInput | UpdateLessonPlanInput
): Promise<LessonPlanValidationResult> {
  const errors: LessonPlanValidationResult['errors'] = {}

  if (!lessonPlan.title || lessonPlan.title.trim().length === 0) {
    errors.title = 'Title is required'
  }

  if (!lessonPlan.subject || lessonPlan.subject.trim().length === 0) {
    errors.subject = 'Subject is required'
  }

  if (!lessonPlan.procedure || lessonPlan.procedure.trim().length === 0) {
    errors.procedure = 'Procedure is required'
  }

  if (!lessonPlan.learning_objectives || lessonPlan.learning_objectives.length === 0) {
    errors.learning_objectives = 'At least one learning objective is required'
  }

  if (!lessonPlan.age_group || lessonPlan.age_group.length === 0) {
    errors.age_group = 'At least one age group is required'
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}

// ============================================================================
// Teacher Classes (Story 8.4)
// ============================================================================

/**
 * Create a new teacher class
 * Story 8.4: Teacher Class Creation & Student Management
 */
export async function createTeacherClass(
  teacherId: string,
  input: CreateTeacherClassInput
): Promise<{ data: TeacherClass | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('teacher_classes')
      .insert({
        teacher_id: teacherId,
        class_name: input.class_name,
        description: input.description || null,
        school_year: input.school_year || null,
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
 * Update teacher class
 * Story 8.4: Teacher Class Creation & Student Management
 */
export async function updateTeacherClass(
  input: UpdateTeacherClassInput
): Promise<{ data: TeacherClass | null; error: Error | null }> {
  try {
    const { id, ...updates } = input

    const { data, error } = await supabase
      .from('teacher_classes')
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
 * Get teacher class by ID with students
 * Story 8.4: Teacher Class Creation & Student Management
 */
export async function getTeacherClassById(
  classId: string
): Promise<{ data: TeacherClassWithStudents | null; error: Error | null }> {
  try {
    const { data: teacherClass, error: classError } = await supabase
      .from('teacher_classes')
      .select('*')
      .eq('id', classId)
      .is('deleted_at', null)
      .single()

    if (classError || !teacherClass) {
      return { data: null, error: new Error('Class not found') }
    }

    // Get student count
    const { count: studentCount } = await supabase
      .from('teacher_class_students')
      .select('*', { count: 'exact', head: true })
      .eq('class_id', classId)
      .is('deleted_at', null)

    // Get students
    const { data: students } = await supabase
      .from('teacher_class_students')
      .select(`
        student_id,
        profiles!teacher_class_students_student_id_fkey(
          id,
          email,
          full_name
        )
      `)
      .eq('class_id', classId)
      .is('deleted_at', null)

    // Get shared courses for this class to filter progress
    const { data: sharedCourses } = await supabase
      .from('teacher_shared_courses')
      .select('course_id')
      .eq('class_id', classId)
      .is('deleted_at', null)

    const sharedCourseIds = (sharedCourses || []).map(sc => sc.course_id)
    console.log(`Class ${classId} has ${sharedCourseIds.length} shared courses:`, sharedCourseIds)

    // Get enrollments for students in these shared courses
    const studentIds = (students || []).map((s: any) => s.student_id)
    
    let enrollments: any[] = []
    if (studentIds.length > 0 && sharedCourseIds.length > 0) {
      const { data: enrollmentData, error: enrollError } = await supabase
        .from('enrollments')
        .select('user_id, course_id, progress_percentage, last_accessed_at, status')
        .in('user_id', studentIds)
        .in('course_id', sharedCourseIds)
        .is('deleted_at', null)
      
      if (enrollError) {
        console.error('Error fetching enrollments for progress:', enrollError)
      }
      
      enrollments = enrollmentData || []
      console.log(`Fetched ${enrollments.length} enrollment records for ${studentIds.length} students.`)
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const studentsData = (students || []).map((s: any) => {
      // Robustly handle profiles if it comes back as an array
      const profileInfo = Array.isArray(s.profiles) ? s.profiles[0] : s.profiles
      const fullName = profileInfo?.full_name || 'Unknown'
      const email = profileInfo?.email || ''

      const studentEnrollments = enrollments.filter(e => e.user_id === s.student_id)
      const enrolledCount = studentEnrollments.length
      const avgProgress = enrolledCount > 0 
        ? Math.round(studentEnrollments.reduce((acc, curr) => acc + (curr.progress_percentage || 0), 0) / enrolledCount)
        : 0
      
      // Get latest activity
      const lastActivity = studentEnrollments.reduce((latest: string | null, curr) => {
        if (!curr.last_accessed_at) return latest
        if (!latest) return curr.last_accessed_at
        return new Date(curr.last_accessed_at) > new Date(latest) ? curr.last_accessed_at : latest
      }, null)

      return {
        id: s.student_id,
        name: fullName,
        email: email,
        enrolled_courses: enrolledCount,
        average_progress: avgProgress,
        average_score: 0, // Placeholder - requires assessment data
        last_activity: lastActivity,
        status: avgProgress < 50 && enrolledCount > 0 ? 'at_risk' : avgProgress === 100 ? 'completed' : 'on_track' as const,
      }
    })

    return {
      data: {
        ...teacherClass,
        student_count: studentCount || 0,
        students: studentsData,
      },
      error: null,
    }
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

/**
 * List teacher classes
 * Story 8.4: Teacher Class Creation & Student Management
 */
export async function listTeacherClasses(
  teacherId: string
): Promise<{ data: TeacherClass[]; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('teacher_classes')
      .select('*')
      .eq('teacher_id', teacherId)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })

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
 * Add students to class
 * Story 8.4: Teacher Class Creation & Student Management
 */
export async function addStudentsToClass(
  input: AddStudentsToClassInput
): Promise<{ success: boolean; count: number; error: Error | null }> {
  try {
    const records = input.student_ids.map((studentId) => ({
      class_id: input.class_id,
      student_id: studentId,
    }))

    const { data, error } = await supabase
      .from('teacher_class_students')
      .insert(records)
      .select()

    if (error) {
      return { success: false, count: 0, error: new Error(error.message) }
    }

    return { success: true, count: data?.length || 0, error: null }
  } catch (err) {
    return {
      success: false,
      count: 0,
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

/**
 * Search available students to add to a class
 * Story 8.4: Teacher Class Creation & Student Management
 */
export async function searchAvailableStudents(
  classId: string,
  searchQuery: string
): Promise<{ data: any[]; error: Error | null }> {
  try {
    if (!searchQuery || searchQuery.trim().length < 2) {
      return { data: [], error: null }
    }

    const { data: roleData, error: roleError } = await supabase
      .from('roles')
      .select('id')
      .eq('name', 'student')
      .single()

    if (roleError || !roleData) {
      return { data: [], error: new Error('Student role not found') }
    }

    // Call a stored procedure or use a complex query
    // Since we need to join profile_roles, profiles, and filter out existing students in class
    // Due to Supabase RPC / Join limitations, we can do:
    // 1. Get students matching search
    // 2. Filter out those already in class
    
    // First get ID of students already in class
    const { data: existingStudents } = await supabase
      .from('teacher_class_students')
      .select('student_id')
      .eq('class_id', classId)
      .is('deleted_at', null)

    const existingIds = (existingStudents || []).map(s => s.student_id)

    // Then search for users with student role matching search
    let query = supabase
      .from('profiles')
      .select(`
        id,
        full_name,
        email,
        profile_roles!inner(role_id)
      `)
      .eq('profile_roles.role_id', roleData.id)
      .is('deleted_at', null)
      .is('profile_roles.deleted_at', null)
      .limit(20)

    if (searchQuery) {
      query = query.or(`full_name.ilike.%${searchQuery}%,email.ilike.%${searchQuery}%`)
    }

    const { data: profiles, error: searchError } = await query

    if (searchError) {
      console.error('Student search database error:', searchError)
      return { data: [], error: new Error(searchError.message) }
    }

    console.log(`Student search found ${profiles?.length || 0} potential profiles.`)

    // Filter out existing and format
    const filteredProfiles = profiles
      .filter((p: any) => !existingIds.includes(p.id))
      .map((p: any) => ({
        id: p.id,
        name: p.full_name || 'Unknown',
        email: p.email || '',
      }))

    return { data: filteredProfiles, error: null }
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

/**
 * Remove student from class (soft delete)
 * Story 8.4: Teacher Class Creation & Student Management
 */
export async function removeStudentFromClass(
  classId: string,
  studentId: string
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const { error } = await supabase
      .from('teacher_class_students')
      .update({ deleted_at: new Date().toISOString() })
      .eq('class_id', classId)
      .eq('student_id', studentId)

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
 * Delete teacher class (soft delete)
 * Story 8.4: Teacher Class Creation & Student Management
 */
export async function deleteTeacherClass(
  classId: string
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const { error } = await supabase
      .from('teacher_classes')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', classId)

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

// ============================================================================
// Shared Courses (Story 8.5)
// ============================================================================

/**
 * Share course with class
 * Story 8.5: Share Courses with Classes
 */
export async function shareCourseWithClass(
  teacherId: string,
  input: ShareCourseInput
): Promise<{ data: TeacherSharedCourse | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('teacher_shared_courses')
      .insert({
        class_id: input.class_id,
        course_id: input.course_id,
        shared_by: teacherId,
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
 * Unshare course from class (soft delete)
 * Story 8.5: Share Courses with Classes
 */
export async function unshareCourseFromClass(
  classId: string,
  courseId: string
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const { error } = await supabase
      .from('teacher_shared_courses')
      .update({ deleted_at: new Date().toISOString() })
      .eq('class_id', classId)
      .eq('course_id', courseId)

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
 * Get shared courses for class
 * Story 8.5: Share Courses with Classes
 */
export async function getSharedCoursesForClass(
  classId: string
): Promise<{ data: SharedCourseWithDetails[]; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('teacher_shared_courses')
      .select(`
        *,
        courses!teacher_shared_courses_course_id_fkey(
          id,
          title,
          slug,
          dreyfus_stage
        )
      `)
      .eq('class_id', classId)
      .is('deleted_at', null)

    if (error) {
      return { data: [], error: new Error(error.message) }
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sharedCourses = (data || []).map((sc: any) => ({
      ...sc,
      course_title: sc.courses?.title || 'Unknown',
      course_slug: sc.courses?.slug || '',
      dreyfus_stage: sc.courses?.dreyfus_stage || 'beginner',
      enrolled_count: 0, // Will be calculated with enrollments
    }))

    return { data: sharedCourses, error: null }
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

/**
 * Get shared courses for student
 * Story 8.5: Share Courses with Classes
 */
export async function getSharedCoursesForStudent(
  studentId: string
): Promise<{ data: any[]; error: Error | null }> {
  try {


    // Get student's classes first
    const { data: studentClasses, error: classError } = await supabase
      .from('teacher_class_students')
      .select('class_id')
      .eq('student_id', studentId)
      .is('deleted_at', null)

    if (classError) {
      return { data: [], error: new Error(classError.message) }
    }

    const classIds = (studentClasses || []).map(c => c.class_id)

    if (classIds.length === 0) {
      return { data: [], error: null }
    }

    const { data, error } = await supabase
      .from('teacher_shared_courses')
      .select(`
        *,
        courses!teacher_shared_courses_course_id_fkey(
          id,
          title,
          slug,
          description,
          dreyfus_stage,
          thumbnail_url
        ),
        profiles:profiles!teacher_shared_courses_shared_by_fkey(
          full_name
        )

      `)
      .in('class_id', classIds)
      .is('deleted_at', null)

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

// ============================================================================
// Class Progress (Story 8.6)
// ============================================================================

/**
 * Get class progress overview
 * Story 8.6: Teacher Class Progress Dashboard
 */
export async function getClassProgress(
  classId: string
): Promise<{ data: ClassProgress | null; error: Error | null }> {
  try {
    const { data: classStudents } = await supabase
      .from('teacher_class_students')
      .select('student_id')
      .eq('class_id', classId)
      .is('deleted_at', null)

    const studentIds = (classStudents || []).map(s => s.student_id)
    
    const { data: sharedCourses } = await supabase
      .from('teacher_shared_courses')
      .select('course_id')
      .eq('class_id', classId)
      .is('deleted_at', null)

    const sharedCourseIds = (sharedCourses || []).map(sc => sc.course_id)

    if (studentIds.length === 0 || sharedCourseIds.length === 0) {
      return {
        data: {
          class_id: classId,
          average_completion_rate: 0,
          average_assessment_score: 0,
          total_courses_enrolled: 0,
          students_at_risk: 0,
        },
        error: null
      }
    }

    // Progress
    const { data: enrollments } = await supabase
      .from('enrollments')
      .select('progress_percentage, user_id, last_accessed_at')
      .in('user_id', studentIds)
      .in('course_id', sharedCourseIds)
      .is('deleted_at', null)

    const enrollmentList = enrollments || []
    const totalEnrolled = enrollmentList.length
    const avgProgress = totalEnrolled > 0
      ? Math.round(enrollmentList.reduce((acc, curr) => acc + (curr.progress_percentage || 0), 0) / totalEnrolled)
      : 0

    // Assessment Scores
    const { data: assessments } = await supabase
      .from('student_assessment_attempts')
      .select('score, user_id')
      .in('user_id', studentIds)
      .eq('status', 'graded')
      .is('deleted_at', null)
    
    const gradedAttempts = assessments || []
    const avgScore = gradedAttempts.length > 0
      ? Math.round(gradedAttempts.reduce((acc, curr) => acc + (curr.score || 0), 0) / gradedAttempts.length)
      : 0

    // Students at risk: progress < 50% OR inactive 7+ days
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const atRiskCount = studentIds.filter(sid => {
      const studentEnrolls = enrollmentList.filter(e => e.user_id === sid)
      if (studentEnrolls.length === 0) return false // No courses yet
      
      const avgP = studentEnrolls.reduce((acc, curr) => acc + (curr.progress_percentage || 0), 0) / studentEnrolls.length
      
      // If student is at 100% progress, they are not "at risk" regardless of inactivity
      if (avgP >= 100) return false

      const lastActive = studentEnrolls.reduce((latest: Date | null, curr) => {
        if (!curr.last_accessed_at) return latest
        const d = new Date(curr.last_accessed_at)
        return !latest || d > latest ? d : latest
      }, null)

      const isInactive = !lastActive || lastActive < sevenDaysAgo
      return avgP < 50 || isInactive
    }).length

    const progress: ClassProgress = {
      class_id: classId,
      average_completion_rate: avgProgress,
      average_assessment_score: avgScore,
      total_courses_enrolled: totalEnrolled,
      students_at_risk: atRiskCount,
    }

    return { data: progress, error: null }
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

/**
 * Get course progress for class
 * Story 8.6: Teacher Class Progress Dashboard
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function getCourseProgressForClass(
  classId: string,
  _filters?: ClassProgressFilters
): Promise<{ data: CourseProgressInClass[]; error: Error | null }> {
  try {
    // Get shared courses with details
    const { data: sharedCourses, error: sharedError } = await getSharedCoursesForClass(classId)
    if (sharedError) throw sharedError

    if (sharedCourses.length === 0) return { data: [], error: null }

    const { data: classStudents } = await supabase
      .from('teacher_class_students')
      .select('student_id')
      .eq('class_id', classId)
      .is('deleted_at', null)

    const studentIds = (classStudents || []).map(s => s.student_id)
    if (studentIds.length === 0) {
      return {
        data: sharedCourses.map(sc => ({
          course_id: sc.course_id,
          course_title: sc.course_title,
          students_enrolled: 0,
          average_completion_rate: 0,
          average_assessment_score: 0,
        })),
        error: null
      }
    }

    // Get enrollments for all shared courses and class students
    const { data: enrollments } = await supabase
      .from('enrollments')
      .select('course_id, progress_percentage, user_id')
      .in('user_id', studentIds)
      .in('course_id', sharedCourses.map(sc => sc.course_id))
      .is('deleted_at', null)

    const enrollmentList = enrollments || []

    // Get assessment scores
    const { data: assessmentAttempts } = await supabase
      .from('student_assessment_attempts')
      .select('score, user_id, assessment_id, assessments!inner(module_id, modules!inner(course_id))')
      .in('user_id', studentIds)
      .eq('status', 'graded')
      .is('deleted_at', null)

    const gradedAttempts = (assessmentAttempts || []).map((a: any) => {
      const mods = a.assessments?.modules
      const cid = Array.isArray(mods) ? mods[0]?.course_id : mods?.course_id
      return {
        score: a.score,
        course_id: cid
      }
    })

    const courseProgress: CourseProgressInClass[] = sharedCourses.map(sc => {
      const courseEnrolls = enrollmentList.filter(e => e.course_id === sc.course_id)
      const enrolledCount = courseEnrolls.length
      const avgProgress = enrolledCount > 0
        ? Math.round(courseEnrolls.reduce((acc, curr) => acc + (curr.progress_percentage || 0), 0) / enrolledCount)
        : 0

      const courseAttempts = gradedAttempts.filter(a => a.course_id === sc.course_id)
      const avgScore = courseAttempts.length > 0
        ? Math.round(courseAttempts.reduce((acc, curr) => acc + (curr.score || 0), 0) / courseAttempts.length)
        : 0

      return {
        course_id: sc.course_id,
        course_title: sc.course_title,
        students_enrolled: enrolledCount,
        average_completion_rate: avgProgress,
        average_assessment_score: avgScore,
      }
    })

    return { data: courseProgress, error: null }
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

/**
 * Get student progress in class
 * Story 8.6: Teacher Class Progress Dashboard
 */
export async function getStudentProgressInClass(
  classId: string,
  filters?: ClassProgressFilters
): Promise<{ data: StudentProgressInClass[]; error: Error | null }> {
  try {
    const { data: classStudents } = await supabase
      .from('teacher_class_students')
      .select(`
        student_id,
        profiles!teacher_class_students_student_id_fkey(
          full_name
        )
      `)
      .eq('class_id', classId)
      .is('deleted_at', null)

    const studentIds = (classStudents || []).map(s => s.student_id)

    const { data: sharedCourses } = await supabase
      .from('teacher_shared_courses')
      .select('course_id')
      .eq('class_id', classId)
      .is('deleted_at', null)

    const sharedCourseIds = (sharedCourses || []).map(sc => sc.course_id)

    if (studentIds.length === 0 || sharedCourseIds.length === 0) {
      return { data: [], error: null }
    }

    // Determine target courses based on filter
    const targetCourseIds = filters?.course_id && filters.course_id !== 'all'
      ? [filters.course_id]
      : sharedCourseIds

    const { data: enrollments } = await supabase
      .from('enrollments')
      .select(`
        user_id, 
        course_id, 
        progress_percentage, 
        last_accessed_at, 
        status,
        courses(title)
      `)
      .in('user_id', studentIds)
      .in('course_id', targetCourseIds)
      .is('deleted_at', null)

    const enrollmentList = enrollments || []

    // Get assessment scores and module status
    const { data: assessmentAttempts } = await supabase
      .from('student_assessment_attempts')
      .select('score, user_id, assessment_id, passed, assessments!inner(module_id, modules!inner(course_id))')
      .in('user_id', studentIds)
      .in('assessments.modules.course_id', targetCourseIds)
      .eq('status', 'graded')
      .is('deleted_at', null)

    const gradedAttempts = (assessmentAttempts || []).map((a: any) => ({
      score: a.score,
      user_id: a.user_id,
      course_id: a.assessments?.modules?.course_id,
      passed: a.passed
    }))

    // Get module completion
    const { data: moduleProgress } = await supabase
      .from('module_progress')
      .select('user_id, module_id, course_id, status')
      .in('user_id', studentIds)
      .in('course_id', targetCourseIds)
      .is('status', 'completed')

    const completedModules = moduleProgress || []

    // Get total module count per course
    const { data: modules } = await supabase
      .from('modules')
      .select('course_id, id')
      .in('course_id', targetCourseIds)
      .is('deleted_at', null)
    
    const courseModuleMap = (modules || []).reduce((acc: any, m) => {
      acc[m.course_id] = (acc[m.course_id] || 0) + 1
      return acc
    }, {})

    // Total assessments per course
    const { data: assessments } = await supabase
      .from('assessments')
      .select('id, modules!inner(course_id)')
      .in('modules.course_id', targetCourseIds)
      .is('deleted_at', null)
    
    const courseAssessmentMap = (assessments || []).reduce((acc: any, a: any) => {
      const cid = a.modules?.course_id
      if (cid) acc[cid] = (acc[cid] || 0) + 1
      return acc
    }, {})

    const studentProgress: StudentProgressInClass[] = (classStudents || []).map((cs: any) => {
      const studentEnrolls = enrollmentList.filter(e => e.user_id === cs.student_id)
      
      // If filtering by course, we might only have one enrollment
      // But we need to aggregate across the target courses
      const enrolledCount = studentEnrolls.length
      if (enrolledCount === 0 && filters?.course_id && filters.course_id !== 'all') {
        return null // Not enrolled in the filtered course
      }

      const avgProgress = enrolledCount > 0
        ? Math.round(studentEnrolls.reduce((acc, curr) => acc + (curr.progress_percentage || 0), 0) / enrolledCount)
        : 0

      const studentAttempts = gradedAttempts.filter(a => a.user_id === cs.student_id)
      const avgScore = studentAttempts.length > 0
        ? Math.round(studentAttempts.reduce((acc, curr) => acc + (curr.score || 0), 0) / studentAttempts.length)
        : 0

      const passes = studentAttempts.filter(a => a.passed).length
      const totalAssessments = targetCourseIds.reduce((sum, cid) => sum + (courseAssessmentMap[cid] || 0), 0)

      const completedCount = completedModules.filter(m => m.user_id === cs.student_id).length
      const totalModules = targetCourseIds.reduce((sum, cid) => sum + (courseModuleMap[cid] || 0), 0)

      const lastActivity = studentEnrolls.reduce((latest: string | null, curr) => {
        if (!curr.last_accessed_at) return latest
        if (!latest) return curr.last_accessed_at
        return new Date(curr.last_accessed_at) > new Date(latest) ? curr.last_accessed_at : latest
      }, null)

      // Status logic: On Track (>=50%, active 7d, score >=50), At Risk (<50% OR inactive 7d OR score <50), Completed (100%)
      let status: 'on_track' | 'at_risk' | 'completed' = 'on_track'
      const sevenDaysAgo = new Date()
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
      const isInactive = !lastActivity || new Date(lastActivity) < sevenDaysAgo
      const isLowScore = studentAttempts.length > 0 && avgScore < 50

      if (avgProgress === 100) {
        status = 'completed'
      } else if (avgProgress < 50 || isInactive || isLowScore) {
        status = 'at_risk'
      }

      // Filter by status if requested
      if (filters?.status && filters.status !== 'all' && status !== filters.status) {
        return null
      }

      return {
        student_id: cs.student_id,
        student_name: cs.profiles?.full_name || 'Unknown',
        courses_enrolled: enrolledCount,
        average_progress: avgProgress,
        average_assessment_score: avgScore,
        modules_completed: `${completedCount} / ${totalModules}`,
        assessments_passed: `${passes} / ${totalAssessments}`,
        last_activity_date: lastActivity,
        status,
      }
    }).filter(Boolean) as StudentProgressInClass[]

    return { data: studentProgress, error: null }
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

/**
 * Fetches detailed analytics for a single student across all their enrollments.
 */
export async function getStudentDetailedAnalytics(
  studentId: string
): Promise<{ data: StudentDetailedAnalytics | null; error: Error | null }> {
  try {
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('full_name, email')
      .eq('id', studentId)
      .single()

    if (profileError) throw profileError

    const { data: enrollments, error: enrollError } = await supabase
      .from('enrollments')
      .select(`
        course_id,
        progress_percentage,
        last_accessed_at,
        status,
        courses(title)
      `)
      .eq('user_id', studentId)
      .is('deleted_at', null)

    if (enrollError) throw enrollError

    const enrollmentList = enrollments || []
    if (enrollmentList.length === 0) {
      return {
        data: {
          student_id: studentId,
          student_name: profile.full_name,
          email: profile.email,
          average_progress: 0,
          average_assessment_score: 0,
          last_activity_date: null,
          course_breakdown: []
        },
        error: null
      }
    }

    // Assessment attempts
    const { data: attempts } = await supabase
      .from('student_assessment_attempts')
      .select('score, assessment_id, passed, assessments!inner(module_id, modules!inner(course_id))')
      .eq('user_id', studentId)
      .eq('status', 'graded')
      .is('deleted_at', null)

    const gradedAttempts = attempts || []

    // Module progress
    const { data: modProgress } = await supabase
      .from('module_progress')
      .select('module_id, course_id, status')
      .eq('user_id', studentId)
      .eq('status', 'completed')

    const completedMods = modProgress || []

    // Get total modules and assessments per course
    const courseIds = enrollmentList.map(e => e.course_id)
    const { data: modules } = await supabase
      .from('modules')
      .select('course_id, id')
      .in('course_id', courseIds)
      .is('deleted_at', null)

    const { data: assessments } = await supabase
      .from('assessments')
      .select('id, modules!inner(course_id)')
      .in('modules.course_id', courseIds)
      .is('deleted_at', null)

    const courseModuleCount = (modules || []).reduce((acc: any, m) => {
      acc[m.course_id] = (acc[m.course_id] || 0) + 1
      return acc
    }, {})

    const courseAssessCount = (assessments || []).reduce((acc: any, a: any) => {
      const cid = a.modules?.course_id
      if (cid) acc[cid] = (acc[cid] || 0) + 1
      return acc
    }, {})

    const courseBreakdown = enrollmentList.map((e: any) => {
      const courseAttempts = gradedAttempts.filter((a: any) => {
        const mods = a.assessments?.modules
        const cid = Array.isArray(mods) ? mods[0]?.course_id : mods?.course_id
        return cid === e.course_id
      })
      const avgScore = courseAttempts.length > 0
        ? Math.round(courseAttempts.reduce((acc, curr) => acc + (curr.score || 0), 0) / courseAttempts.length)
        : 0
      
      const passedCount = courseAttempts.filter(a => a.passed).length
      const compModCount = completedMods.filter(m => m.course_id === e.course_id).length

      return {
        course_id: e.course_id,
        course_title: e.courses?.title || 'Unknown',
        progress_percentage: e.progress_percentage || 0,
        assessment_score: avgScore,
        status: e.status,
        modules_completed: `${compModCount} / ${courseModuleCount[e.course_id] || 0}`,
        assessments_passed: `${passedCount} / ${courseAssessCount[e.course_id] || 0}`,
      }
    })

    const avgProgress = Math.round(enrollmentList.reduce((acc, curr) => acc + (curr.progress_percentage || 0), 0) / enrollmentList.length)
    const totalAvgScore = gradedAttempts.length > 0
      ? Math.round(gradedAttempts.reduce((acc, curr) => acc + (curr.score || 0), 0) / gradedAttempts.length)
      : 0
    const lastActivity = enrollmentList.reduce((latest: string | null, curr) => {
      if (!curr.last_accessed_at) return latest
      if (!latest) return curr.last_accessed_at
      return new Date(curr.last_accessed_at) > new Date(latest) ? curr.last_accessed_at : latest
    }, null)

    return {
      data: {
        student_id: studentId,
        student_name: profile.full_name,
        email: profile.email,
        average_progress: avgProgress,
        average_assessment_score: totalAvgScore,
        last_activity_date: lastActivity,
        course_breakdown: courseBreakdown
      },
      error: null
    }
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

// ============================================================================
// Teacher Dashboard (Story 8.9)
// ============================================================================

/**
 * Get teacher dashboard stats
 * Story 8.9: Teacher Dashboard Overview with Class Widgets
 */
export async function getTeacherDashboardStats(
  teacherId: string
): Promise<{ data: TeacherDashboardStats | null; error: Error | null }> {
  const { createAdminClient } = await import('@/lib/supabase/server')
  const supabaseAdmin = createAdminClient()
  
  try {
    // 1. Get total classes
    const { count: totalClasses } = await supabaseAdmin
      .from('teacher_classes')
      .select('*', { count: 'exact', head: true })
      .eq('teacher_id', teacherId)
      .is('deleted_at', null);

    // 2. Get all student IDs in teacher's classes
    const { data: classes } = await supabaseAdmin
      .from('teacher_classes')
      .select('id')
      .eq('teacher_id', teacherId)
      .is('deleted_at', null);

    const classIdList = (classes || []).map(c => c.id);

    let totalStudents = 0;
    if (classIdList.length > 0) {
      const { count } = await supabaseAdmin
        .from('teacher_class_students')
        .select('*', { count: 'exact', head: true })
        .in('class_id', classIdList)
        .is('deleted_at', null);
      totalStudents = count || 0;
    }

    // 3. Identify all courses relevant to this teacher
    // - Courses created by this teacher
    // - Courses specifically shared by this teacher
    // - System-wide default courses (created_by is null)
    const [ { data: createdCourses }, { data: sharedCourses }, { data: systemCourses } ] = await Promise.all([
      supabaseAdmin.from('courses').select('id').eq('created_by', teacherId).is('deleted_at', null),
      supabaseAdmin.from('teacher_shared_courses').select('course_id').eq('shared_by', teacherId).is('deleted_at', null),
      supabaseAdmin.from('courses').select('id').is('created_by', null).is('deleted_at', null)
    ]);

    const relevantCourseIds = Array.from(new Set([
      ...(createdCourses || []).map(c => c.id),
      ...(sharedCourses || []).map(s => s.course_id),
      ...(systemCourses || []).map(c => c.id)
    ]));

    // 4. Get pending Q&A moderation count
    let qaPendingCount = 0;
    if (relevantCourseIds.length > 0) {
      const { count: pendingQuestions } = await supabaseAdmin
        .from('qa_questions')
        .select('*', { count: 'exact', head: true })
        .in('course_id', relevantCourseIds)
        .eq('status', 'pending_moderation')
        .is('deleted_at', null);

      // Pending replies are for questions in these courses
      const { count: pendingReplies } = await supabaseAdmin
        .from('qa_replies')
        .select('*, qa_questions!inner(course_id)', { count: 'exact', head: true })
        .in('qa_questions.course_id', relevantCourseIds)
        .eq('status', 'pending_moderation')
        .is('deleted_at', null);

      qaPendingCount = (pendingQuestions || 0) + (pendingReplies || 0);
    }

    // 5. Get pending grading count
    // Count all attempts with status='submitted' in relevant courses
    // This is much faster than the previous nested logic and covers all owned courses.
    let pendingGradingCount = 0;
    if (relevantCourseIds.length > 0) {
      const { count } = await supabaseAdmin
        .from('student_assessment_attempts')
        .select('*, assessments!inner(module_id)', { count: 'exact', head: true })
        .eq('status', 'submitted')
        .is('deleted_at', null);
      
      // Since filtering by deeply nested fields with !inner and .in() can be tricky in PostgREST counts,
      // we'll use a more robust approach if possible, but let's try to fix the relationship path first.
      // assessments!inner(modules!inner(course_id)) was ambiguous.
      // Actually, we can just get all 'submitted' attempts and filter in JS if the count is small,
      // OR use a flattened view if available.
      
      // Let's try explicit relationship name if known, but assessments!inner(modules!inner(course_id)) 
      // might be hitting a limitation with head: true.
      
      // Let's use a simpler query: Get all submitted attempts and filter by course_id in JS for accuracy
      // if relevantCourseIds is small.
      const { data: allSubmitted } = await supabaseAdmin
        .from('student_assessment_attempts')
        .select('id, assessments!inner(modules!inner(course_id))')
        .eq('status', 'submitted')
        .is('deleted_at', null);

      if (allSubmitted) {
        pendingGradingCount = allSubmitted.filter(a => {
            const assessment = Array.isArray(a.assessments) ? a.assessments[0] : a.assessments;
            const module = Array.isArray(assessment?.modules) ? assessment.modules[0] : assessment?.modules;
            return relevantCourseIds.includes(module?.course_id);
        }).length;
      }
    }

    const stats: TeacherDashboardStats = {
      total_classes: totalClasses || 0,
      total_students: totalStudents || 0,
      pending_grading: pendingGradingCount,
      qa_pending_moderation: qaPendingCount,
    };

    return { data: stats, error: null };
  } catch (err) {
    console.error('Error in getTeacherDashboardStats:', err);
    return {
      data: null,
      error: err instanceof Error ? err : new Error('Unknown error'),
    };
  }
}

/**
 * Get class cards for teacher dashboard
 * Story 8.9: Teacher Dashboard Overview with Class Widgets
 */
export async function getClassCardsForTeacher(
  teacherId: string
): Promise<{ data: ClassCard[]; error: Error | null }> {
  try {
    const { data: classes, error } = await supabase
      .from('teacher_classes')
      .select('*')
      .eq('teacher_id', teacherId)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })

    if (error) {
      return { data: [], error: new Error(error.message) }
    }

    // Get student counts, progress, and at-risk count for each class
    const classCards: ClassCard[] = await Promise.all(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (classes || []).map(async (c: any) => {
        const { count: studentCount } = await supabase
          .from('teacher_class_students')
          .select('*', { count: 'exact', head: true })
          .eq('class_id', c.id)
          .is('deleted_at', null)

        // Get class progress data
        const { data: progress } = await getClassProgress(c.id)

        return {
          id: c.id,
          class_name: c.class_name,
          student_count: studentCount || 0,
          average_progress: progress?.average_completion_rate || 0,
          students_at_risk: progress?.students_at_risk || 0,
        }
      })
    )

    return { data: classCards, error: null }
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

/**
 * Get recent student activity
 * Story 8.9: Teacher Dashboard Overview with Class Widgets
 */
export async function getRecentStudentActivity(
  teacherId: string,
  limit: number = 10
): Promise<{ data: StudentActivity[]; error: Error | null }> {
  try {
    // 1. Get class IDs for this teacher
    const { data: classes } = await supabase
      .from('teacher_classes')
      .select('id')
      .eq('teacher_id', teacherId)
      .is('deleted_at', null)

    const classIds = (classes || []).map(c => c.id)
    if (classIds.length === 0) return { data: [], error: null }

    // 2. Get student IDs in these classes
    const { data: classStudents } = await supabase
      .from('teacher_class_students')
      .select('student_id')
      .in('class_id', classIds)
      .is('deleted_at', null)

    const studentIds = Array.from(new Set((classStudents || []).map(s => s.student_id)))
    if (studentIds.length === 0) return { data: [], error: null }

    // 3. Fetch activities from multiple sources
    // Source A: Course Completions
    const { data: courseCompletions } = await supabase
      .from('enrollments')
      .select(`
        user_id,
        updated_at,
        courses(title),
        profiles(full_name)
      `)
      .in('user_id', studentIds)
      .eq('status', 'completed')
      .is('deleted_at', null)
      .order('updated_at', { ascending: false })
      .limit(limit)

    // Source B: Passed Assessments
    const { data: assessmentPasses } = await supabase
      .from('student_assessment_attempts')
      .select(`
        id,
        user_id,
        submitted_at,
        passed,
        assessments(title),
        profiles(full_name)
      `)
      .in('user_id', studentIds)
      .eq('passed', true)
      .eq('status', 'graded')
      .is('deleted_at', null)
      .order('submitted_at', { ascending: false })
      .limit(limit)

    // Source C: Certificates Earned
    const { data: certificates } = await supabase
      .from('certificates')
      .select(`
        id,
        user_id,
        created_at,
        course_id,
        courses(title),
        profiles(full_name)
      `)
      .in('user_id', studentIds)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(limit)

    // 4. Transform and Merge
    const activities: StudentActivity[] = [
      ...(courseCompletions || []).map((c: any) => ({
        id: `course-${c.user_id}-${c.updated_at}`,
        student_id: c.user_id,
        student_name: c.profiles?.full_name || 'Student',
        activity_type: 'course_completed' as const,
        activity_description: `completed "${c.courses?.title}"`,
        timestamp: c.updated_at,
        course_title: c.courses?.title,
      })),
      ...(assessmentPasses || []).map((a: any) => ({
        id: a.id,
        student_id: a.user_id,
        student_name: a.profiles?.full_name || 'Student',
        activity_type: 'assessment_passed' as const,
        activity_description: `passed "${a.assessments?.title}"`,
        timestamp: a.submitted_at,
        assessment_title: a.assessments?.title,
      })),
      ...(certificates || []).map((cert: any) => ({
        id: cert.id,
        student_id: cert.user_id,
        student_name: cert.profiles?.full_name || 'Student',
        activity_type: 'certificate_earned' as const,
        activity_description: `earned a certificate for "${cert.courses?.title}"`,
        timestamp: cert.created_at,
        course_title: cert.courses?.title,
      }))
    ]

    // 5. Sort by timestamp descending and apply final limit
    const sortedActivities = activities
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit)

    return { data: sortedActivities, error: null }
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

/**
 * Get lesson plan recommendations based on student activity
 * Story 8.9: Teacher Dashboard Overview with Class Widgets
 */
export async function getLessonPlanRecommendations(
  teacherId: string,
  limit: number = 3
): Promise<{ data: LessonPlan[]; contextMessage: string; error: Error | null }> {
  try {
    // 1. Get class IDs for this teacher
    const { data: classes } = await supabase
      .from('teacher_classes')
      .select('id')
      .eq('teacher_id', teacherId)
      .is('deleted_at', null)

    const classIds = (classes || []).map(c => c.id)
    if (classIds.length === 0) {
      const { data } = await listLessonPlans({}, 1, limit)
      return { data: data || [], contextMessage: "Check out our top lesson plans:", error: null }
    }

    // 2. Get student IDs in these classes
    const { data: classStudents } = await supabase
      .from('teacher_class_students')
      .select('student_id')
      .in('class_id', classIds)
      .is('deleted_at', null)

    const studentIds = Array.from(new Set((classStudents || []).map(s => s.student_id)))
    if (studentIds.length === 0) {
      const { data } = await listLessonPlans({}, 1, limit)
      return { data: data || [], contextMessage: "Check out our top lesson plans:", error: null }
    }

    // 3. Get most popular subjects among students' enrollments
    const { data: enrollments } = await supabase
      .from('enrollments')
      .select('courses(subject)')
      .in('user_id', studentIds)
      .is('deleted_at', null)

    const subjects = (enrollments || [])
      .map((e: any) => e.courses?.subject)
      .filter(Boolean)

    const subjectCounts = subjects.reduce((acc: any, s) => {
      acc[s] = (acc[s] || 0) + 1
      return acc
    }, {})

    const topSubject = Object.entries(subjectCounts)
      .sort(([, a]: any, [, b]: any) => b - a)[0]?.[0]

    // 4. Get lesson plans for that subject
    if (topSubject) {
      const { data: recommendations } = await listLessonPlans({ subject: topSubject }, 1, limit)
      if (recommendations && recommendations.length > 0) {
        return {
          data: recommendations,
          contextMessage: `Your students are learning ${topSubject}. Check out these lesson plans:`,
          error: null
        }
      }
    }

    // Fallback to general list
    const { data: fallback } = await listLessonPlans({}, 1, limit)
    return { data: fallback || [], contextMessage: "Check out our top lesson plans:", error: null }
  } catch (err) {
    return {
      data: [],
      contextMessage: "Check out our top lesson plans:",
      error: err instanceof Error ? err : new Error('Unknown error'),
    }
  }
}

// ============================================================================
// Resource Download Analytics (Story 8.10)
// ============================================================================

/**
 * Log a resource download event
 * Story 8.10: Teacher Resource Download Analytics
 */
export async function logResourceDownload(
  userId: string,
  resourceType: 'lesson_plan' | 'lesson_resource',
  resourceId: string
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const { error } = await supabase
      .from('resource_downloads')
      .insert({
        user_id: userId,
        resource_type: resourceType,
        resource_id: resourceId,
      })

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
 * Get aggregated download analytics for all lesson plans (Admin only)
 * Story 8.10: Teacher Resource Download Analytics
 */
export async function getLessonPlanDownloadAnalytics(): Promise<{
  data: LessonPlanDownloadAnalytics[]
  error: Error | null
}> {
  try {
    const { data, error } = await supabase
      .from('lesson_plan_download_stats')
      .select('*')
      .order('total_downloads', { ascending: false })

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
