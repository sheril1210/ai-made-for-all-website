'use server'

import { createSessionClient, createAdminClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { notifyAssessmentGraded } from '@/lib/services/notificationService'
import { syncCompletionState } from '@/lib/actions/completion-logic'

// ... (existing imports)

export type GradingQueueItem = {
    // ... (existing helper types)
    attempt_id: string
    student_name: string
    student_age_group?: string // Added
    student_dreyfus_stage?: string // Added
    user_id?: string
    course_title: string
    course_id: string
    assessment_title: string
    submitted_at: string
    status: 'submitted' | 'graded' | 'in_progress'
    total_questions: number
    graded_questions: number
    is_partial: boolean
}

export type FeedbackTemplate = {
    id: string
    template_name: string
    template_text: string
    created_at: string
}


export type GradingQueueFilters = {
    courseId?: string
    status?: 'all' | 'pending' | 'partial' | 'graded'
}


export async function getGradingQueue(
    teacherId: string,
    filters: GradingQueueFilters = {}
): Promise<{ data: GradingQueueItem[]; error: string | null }> {
    const supabaseSession = createSessionClient()
    const { data: { user } } = await supabaseSession.auth.getUser()

    if (!user) {
        return { data: [], error: 'Unauthorized' }
    }

    // Use Admin Client to bypass strict RLS that hides profiles/courses from teachers
    // This is safe because we verified the user exists above.
    const supabaseAdmin = createAdminClient()

    try {
        // 0. Get Teacher Context (Owned courses, Class Students, Shared Courses)
        const [ 
            { data: createdCourses }, 
            { data: classStudentsData },
            { data: classSharedCourses }
        ] = await Promise.all([
            supabaseAdmin.from('courses').select('id').eq('created_by', teacherId).is('deleted_at', null),
            supabaseAdmin.from('teacher_classes')
                .select('teacher_class_students(student_id)')
                .eq('teacher_id', teacherId)
                .is('deleted_at', null)
                .is('teacher_class_students.deleted_at', null),
            supabaseAdmin.from('teacher_classes')
                .select('teacher_shared_courses!inner(course_id)')
                .eq('teacher_id', teacherId)
                .is('deleted_at', null)
                .is('teacher_shared_courses.deleted_at', null)
        ]);

        const ownedCourseIds = (createdCourses || []).map(c => c.id);
        const studentIds = Array.from(new Set(
            (classStudentsData || [])
                .flatMap(cs => (cs.teacher_class_students as any[] || []).map(s => s.student_id))
        ));
        const sharedCourseIds = Array.from(new Set(
            (classSharedCourses || [])
                .flatMap(c => (c.teacher_shared_courses as any[] || []).map(sc => sc.course_id))
        ));

        // 1. Fetch from Owned Courses (All Students)
        let ownedQuery = supabaseAdmin
            .from('student_assessment_attempts')
            .select(`
                id,
                status,
                submitted_at,
                user_id,
                assessment_id,
                profiles:profiles!student_assessment_attempts_user_id_fkey (
                    full_name,
                    email,
                    students (age_group),
                    dreyfus_progression (current_stage)
                ),
                assessments:assessments!student_assessment_attempts_assessment_id_fkey (
                    title,
                    module_id,
                    modules:modules!assessments_module_id_fkey (
                        course_id,
                        courses:courses!modules_course_id_fkey (id, title)
                    )
                ),
                student_answers:student_answers!student_answers_attempt_id_fkey (
                    id,
                    graded_at,
                    graded_by,
                    question_id,
                    questions:questions!student_answers_question_id_fkey (question_type)
                )
            `)
            .in('status', ['submitted', 'graded'])
            .is('deleted_at', null)

        if (ownedCourseIds.length > 0) {
            ownedQuery = ownedQuery.in('assessments.modules.course_id', ownedCourseIds);
        } else {
            // No owned courses? Force zero results for this part
            ownedQuery = ownedQuery.eq('id', '00000000-0000-0000-0000-000000000000');
        }

        // 2. Fetch from Shared/Other Courses (Only Teacher's Students)
        const otherCourseIds = sharedCourseIds.filter(id => !ownedCourseIds.includes(id));
        let sharedQuery = supabaseAdmin
            .from('student_assessment_attempts')
            .select(`
                id,
                status,
                submitted_at,
                user_id,
                assessment_id,
                profiles:profiles!student_assessment_attempts_user_id_fkey (
                    full_name,
                    email,
                    students (age_group),
                    dreyfus_progression (current_stage)
                ),
                assessments:assessments!student_assessment_attempts_assessment_id_fkey (
                    title,
                    module_id,
                    modules:modules!assessments_module_id_fkey (
                        course_id,
                        courses:courses!modules_course_id_fkey (id, title)
                    )
                ),
                student_answers:student_answers!student_answers_attempt_id_fkey (
                    id,
                    graded_at,
                    graded_by,
                    question_id,
                    questions:questions!student_answers_question_id_fkey (question_type)
                )
            `)
            .in('status', ['submitted', 'graded'])
            .is('deleted_at', null)

        if (otherCourseIds.length > 0 && studentIds.length > 0) {
            sharedQuery = sharedQuery
                .in('assessments.modules.course_id', otherCourseIds)
                .in('user_id', studentIds);
        } else {
            sharedQuery = sharedQuery.eq('id', '00000000-0000-0000-0000-000000000000');
        }

        // Execute queries in parallel
        const [ownedResults, sharedResults] = await Promise.all([
            ownedQuery.order('submitted_at', { ascending: true }),
            sharedQuery.order('submitted_at', { ascending: true })
        ]);

        if (ownedResults.error) throw new Error(ownedResults.error.message);
        if (sharedResults.error) throw new Error(sharedResults.error.message);

        // Merge results and remove duplicates (though IDs should be unique across disjoint course sets)
        const attempts = [...(ownedResults.data || []), ...(sharedResults.data || [])];
        
        if (attempts.length === 0) return { data: [], error: null }


        // Transform and Filter in JS
        const queueItems = attempts.map((attempt: any) => {
            const profile: any = Array.isArray(attempt.profiles) ? attempt.profiles[0] : attempt.profiles
            const assessment = Array.isArray(attempt.assessments) ? attempt.assessments[0] : attempt.assessments
            const foundModule = Array.isArray(assessment?.modules) ? assessment?.modules[0] : assessment?.modules
            const course = Array.isArray(foundModule?.courses) ? foundModule?.courses[0] : foundModule?.courses

            const studentName = profile?.full_name || profile?.display_name || profile?.email || 'Unknown Student'
            const assessmentTitle = assessment?.title || 'Unknown Assessment'
            const courseTitle = course?.title || 'Unknown Course'
            const courseId = course?.id

            const totalQuestions = attempt.student_answers?.filter((a: any) => a.questions?.question_type !== 'mcq').length || 0

            const gradedQuestions = attempt.student_answers?.filter((a: any) => {
                if (a.questions?.question_type === 'mcq') return true
                return !!a.graded_by
            }).length || 0

            let derived_status = 'pending'
            if (attempt.status === 'graded') {
                derived_status = 'graded'
            } else if (gradedQuestions > 0) {
                derived_status = 'partial'
            }

            return {
                attempt_id: attempt.id,
                student_name: studentName,
                student_age_group: (Array.isArray(profile?.students) ? profile?.students[0]?.age_group : profile?.students?.age_group) || 'Unknown',
                student_dreyfus_stage: (Array.isArray(profile?.dreyfus_progression) ? profile?.dreyfus_progression[0]?.current_stage : profile?.dreyfus_progression?.current_stage) || 'Beginner',
                user_id: attempt.user_id,
                course_title: courseTitle,
                course_id: courseId,
                assessment_title: assessmentTitle,
                submitted_at: attempt.submitted_at,
                status: attempt.status as 'submitted' | 'graded',
                derived_status: derived_status,
                total_questions: totalQuestions,
                graded_questions: gradedQuestions
            }
        })

        // Fallback for Unknown Student names (existing logic)
        const unknownStudentItems = queueItems.filter(item => item.student_name === 'Unknown Student')
        const invalidUserIds = new Set<string>()

        if (unknownStudentItems.length > 0) {
            const adminClient = createAdminClient()
            const userIdMap = new Map<string, string>()

            for (const item of unknownStudentItems) {
                if (item.user_id && !userIdMap.has(item.user_id)) {
                    const { data: { user }, error: userError } = await adminClient.auth.admin.getUserById(item.user_id as string)

                    if (!userError && user) {
                        const name = user.user_metadata?.full_name || user.email || 'Unknown Student'
                        userIdMap.set(item.user_id as string, name)
                    } else {
                        invalidUserIds.add(item.user_id as string)
                    }
                }
            }

            queueItems.forEach(item => {
                if (item.student_name === 'Unknown Student' && item.user_id) {
                    if (userIdMap.has(item.user_id as string)) {
                        item.student_name = userIdMap.get(item.user_id as string)!
                    }
                }
            })
        }

        // Filter and return (existing logic)
        const validQueueItems = queueItems.filter(item => (!item.user_id || !invalidUserIds.has(item.user_id)))

        // Apply Filters
        let filteredItems = validQueueItems

        if (filters.courseId && filters.courseId !== 'all') {
            filteredItems = filteredItems.filter((item: any) => item.course_id === filters.courseId)
        }

        if (filters.status && filters.status !== 'all') {
            if (filters.status === 'pending') {
                filteredItems = filteredItems.filter((item: any) => item.derived_status === 'pending')
            } else if (filters.status === 'partial') {
                filteredItems = filteredItems.filter((item: any) => item.derived_status === 'partial')
            } else if (filters.status === 'graded') {
                filteredItems = filteredItems.filter((item: any) => item.derived_status === 'graded')
            }
        }

        const finalItems: GradingQueueItem[] = filteredItems.map(({ derived_status, user_id, ...rest }: any) => ({
            ...rest,
            is_partial: derived_status === 'partial'
        }))

        return { data: finalItems, error: null }
    } catch (error) {
        console.error('Server action error:', error)
        return { data: [], error: 'Failed to fetch grading queue' }
    }
}

export async function getAssessmentAttemptDetail(attemptId: string) {
    const supabaseSession = createSessionClient()
    const { data: { user } } = await supabaseSession.auth.getUser()

    if (!user) return { data: null, error: 'Unauthorized' }

    const supabaseAdmin = createAdminClient()

    try {
        const { data: attempt, error } = await supabaseAdmin
            .from('student_assessment_attempts')
            .select(`
        id,
        status,
        submitted_at,
        score,
        user_id,
        assessment_id,
        profiles:profiles!student_assessment_attempts_user_id_fkey (
          full_name,
          email,
          students (
            age_group
          ),
          dreyfus_progression (
            current_stage
          )
        ),
        assessments:assessments!student_assessment_attempts_assessment_id_fkey (
          title,
          passing_score,
          module_id,
          modules:modules!assessments_module_id_fkey (
            course_id,
            courses:courses!modules_course_id_fkey (
              id,
              title
            )
          ),
          questions:questions!questions_assessment_id_fkey (
            id,
            sequence,
            question_text,
            question_type,
            points,
            question_metadata
          )
        ),
        student_answers:student_answers!student_answers_attempt_id_fkey (
          id,
          question_id,
          answer_text,
          answer_file_url,
          answer_metadata,
          amount: points_awarded,
          points_awarded,
          graded_at,
          graded_by,
          feedback
        )
      `)
            .eq('id', attemptId)
            .single()

        if (error) throw error
        if (!attempt) throw new Error('Attempt not found')

        // Manual Permission Check
        const isOwner = attempt.user_id === user.id
        if (!isOwner) {
            const { data: roles } = await supabaseAdmin
                .from('profile_roles')
                .select('roles(name)')
                .eq('user_id', user.id)
                .is('deleted_at', null)

            const isTeacher = roles?.some((r: any) => ['teacher', 'admin', 'professional'].includes(r.roles?.name))
            if (!isTeacher) throw new Error('Unauthorized')
        }

        // Helper to get first item if array, or item itself if object
        const assessment = Array.isArray(attempt.assessments) ? attempt.assessments[0] : attempt.assessments
        const foundModule = Array.isArray(assessment?.modules) ? assessment?.modules[0] : assessment?.modules
        const course = Array.isArray(foundModule?.courses) ? foundModule?.courses[0] : foundModule?.courses

        const courseId = course?.id || assessment?.module_id // fallback to module if course not found

        const questions = assessment?.questions?.sort((a: any, b: any) => a.sequence - b.sequence) || []

        // Map answers to questions and sign URLs if needed
        const questionsWithAnswers = await Promise.all(questions.map(async (q: any) => {
            const answer = attempt.student_answers?.find((a: any) => a.question_id === q.id)

            if (answer?.answer_file_url) {
                let filePath = answer.answer_file_url

                if (answer.answer_file_url.startsWith('http')) {
                    try {
                        const urlObj = new URL(answer.answer_file_url)
                        if (urlObj.pathname.includes('assessment-submissions')) {
                            filePath = urlObj.pathname.split('assessment-submissions/')[1]
                        } else if (urlObj.pathname.includes('assessment%20submissions')) {
                            filePath = urlObj.pathname.split('assessment%20submissions/')[1]
                        } else if (urlObj.pathname.includes('assessment submissions')) {
                            filePath = urlObj.pathname.split('assessment submissions/')[1]
                        }

                        if (filePath) filePath = decodeURIComponent(filePath)
                    } catch (e) {
                        console.error('Error parsing file URL:', e)
                    }
                }

                if (filePath) {
                    const adminClient = createAdminClient()

                    // Try to sign with the standard hyphenated bucket
                    const { data: signedData, error: signedError } = await adminClient.storage
                        .from('assessment-submissions')
                        .createSignedUrl(filePath, 60 * 60)

                    if (!signedError && signedData) {
                        answer.answer_file_url = signedData.signedUrl
                    } else {
                        // Fallback
                        const { data: signedDataSpace, error: signedErrorSpace } = await adminClient.storage
                            .from('assessment submissions')
                            .createSignedUrl(filePath, 60 * 60)

                        if (!signedErrorSpace && signedDataSpace) {
                            answer.answer_file_url = signedDataSpace.signedUrl
                        }
                    }
                }
            }

            return {
                ...q,
                answer: answer || null
            }
        }))

        // Helper to get first item if array, or item itself if object
        const profile: any = Array.isArray(attempt.profiles) ? attempt.profiles[0] : attempt.profiles

        let studentName = profile?.full_name || profile?.email || 'Unknown Student'

        if (studentName === 'Unknown Student' && attempt.user_id) {
            const adminClient = createAdminClient()
            const { data: { user: targetUser }, error: userError } = await adminClient.auth.admin.getUserById(attempt.user_id)

            if (!userError && targetUser) {
                studentName = targetUser.user_metadata?.full_name || targetUser.email || 'Unknown Student'
            }
        }

        return {
            data: {
                attempt_id: attempt.id,
                student_name: studentName,
                assessment_id: attempt.assessment_id,
                course_id: courseId,
                student_age_group: (Array.isArray(profile?.students) ? profile?.students[0]?.age_group : profile?.students?.age_group) || 'Unknown',
                student_dreyfus_stage: (Array.isArray(profile?.dreyfus_progression) ? profile?.dreyfus_progression[0]?.current_stage : profile?.dreyfus_progression?.current_stage) || 'Beginner',
                assessment_title: assessment?.title,
                status: attempt.status,
                questions: questionsWithAnswers
            },
            error: null
        }

    } catch (error) {
        console.error('Error fetching attempt details:', error)
        return { data: null, error: 'Failed to fetch assessment details' }
    }
}

export async function getTeacherFeedbackTemplates() {
    const supabase = createSessionClient()
    try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) throw new Error('Unauthorized')

        const { data, error } = await supabase
            .from('teacher_feedback_templates')
            .select('*')
            .eq('teacher_id', user.id)
            .is('deleted_at', null)
            .order('created_at', { ascending: false })

        if (error) throw error
        return { data: data as FeedbackTemplate[], error: null }
    } catch (error) {
        console.error('Error fetching templates:', error)
        return { data: null, error: 'Failed to fetch templates' }
    }
}

export async function createTeacherFeedbackTemplate(template: Omit<FeedbackTemplate, 'id' | 'created_at'>) {
    const supabase = createSessionClient()
    try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) throw new Error('Unauthorized')

        const { data, error } = await supabase
            .from('teacher_feedback_templates')
            .insert({
                teacher_id: user.id,
                template_name: template.template_name,
                template_text: template.template_text
            })
            .select()
            .single()

        if (error) throw error
        return { success: true, data, error: null }
    } catch (error) {
        console.error('Error creating template:', error)
        return { success: false, data: null, error: 'Failed to create template' }
    }
}

export async function deleteTeacherFeedbackTemplate(templateId: string) {
    const supabase = createSessionClient()
    try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) throw new Error('Unauthorized')

        const { error } = await supabase
            .from('teacher_feedback_templates')
            .update({ deleted_at: new Date().toISOString() })
            .eq('id', templateId)
            .eq('teacher_id', user.id)

        if (error) throw error
        return { success: true, error: null }
    } catch (error) {
        console.error('Error deleting template:', error)
        return { success: false, error: 'Failed to delete template' }
    }
}

// ... (existing updateAnswerGrade and finalizeAssessmentGrading functions)
export async function updateAnswerGrade(answerId: string, points: number, feedback: string, shouldRevalidate: boolean = true) {
    const supabase = createSessionClient()
    // ... (rest of the file)

    try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) throw new Error('Unauthorized')

        const { error } = await supabase
            .from('student_answers')
            .update({
                points_awarded: points,
                feedback: feedback,
                graded_by: user.id,
                graded_at: new Date().toISOString(),
                // STORY 5.8: If 0 marks, explicitly mark as incorrect so hints appear on retry.
                // If marks > 0, valid to assume it's "correct enough" (true) or at least not "wrong" (clearing any previous false).
                is_correct: points === 0 ? false : true
            })
            .eq('id', answerId)

        if (error) throw error

        if (shouldRevalidate) {
            revalidatePath('/teacher/grading-queue')
        }
        return { success: true, error: null }
    } catch (error) {
        console.error('Error updating grade:', error)
        return { success: false, error: 'Failed to save grade' }
    }
}

export async function finalizeAssessmentGrading(attemptId: string) {
    const supabase = createAdminClient()

    try {
        // Calculate score using DB function
        const { data: score, error: calcError } = await supabase.rpc('calculate_attempt_score', {
            p_attempt_id: attemptId
        })

        if (calcError) throw calcError

        const { data: attempt, error: fetchError } = await supabase
            .from('student_assessment_attempts')
            .select(`
                user_id, 
                assessment_id, 
                assessments:assessments!student_assessment_attempts_assessment_id_fkey (
                    title, 
                    passing_score,
                    modules:modules!assessments_module_id_fkey (
                        courses:courses!modules_course_id_fkey (
                            id,
                            slug
                        )
                    )
                )
            `)
            .eq('id', attemptId)
            .single()

        if (fetchError || !attempt) {
            console.error('Finalize: Error fetching attempt details:', fetchError)
            throw new Error('Could not fetch assessment details to finalize.')
        }

        const assessment = Array.isArray(attempt.assessments) ? attempt.assessments[0] : attempt.assessments
        const passingScore = assessment?.passing_score || 0
        const passed = (score as number) >= passingScore
        const assessmentTitle = assessment?.title || 'Assessment'

        const foundModule = Array.isArray(assessment?.modules) ? assessment.modules[0] : assessment?.modules
        const course = Array.isArray(foundModule?.courses) ? foundModule.courses[0] : foundModule?.courses
        const courseSlug = course?.slug || 'unknown-course'

        // 3. Update attempt status
        const { data, error: updateError } = await supabase
            .from('student_assessment_attempts')
            .update({
                status: 'graded',
                score: score as number,
                passed: passed
            })
            .eq('id', attemptId)
            .select()

        if (updateError) throw updateError

        // Check if explicit update happened
        if (!data || data.length === 0) {
            console.error('Finalize update matched 0 rows. Possible RLS or ID mismatch.', { attemptId })
            throw new Error('Update failed: Assessment could not be updated.')
        }

        // Trigger notification (Story 5.10)
        if (attempt?.user_id) {
            await notifyAssessmentGraded(
                attempt.user_id,
                assessmentTitle,
                score as number,
                passed,
                `/courses/${courseSlug}/assessments/${attempt.assessment_id}/results/${attemptId}`
            )
        }

        // 4. Sync completion state (triggers certificate if progress is now 100%)
        if (attempt?.user_id && attempt.assessment_id) {
            console.log(`[Grading] Triggering completion sync for user ${attempt.user_id} and assessment ${attempt.assessment_id}`)
            // We need the course_id. We can get it from the attempt we fetched.
            const courseId = course?.id
            if (courseId) {
                await syncCompletionState(attempt.user_id, courseId)
            }
        }

        revalidatePath('/teacher/grading-queue', 'page')
        revalidatePath('/teacher/grading-queue') // Keep original just in case
        return { success: true, error: null }
    } catch (error) {
        console.error('Error finalizing grading:', error)
        return { success: false, error: 'Failed to finalize grading' }
    }
}

export async function exportAssessmentGrades(assessmentId: string) {
    const supabaseSession = createSessionClient()
    const { data: { user } } = await supabaseSession.auth.getUser()

    if (!user) {
        return { data: null, error: 'Unauthorized' }
    }

    const supabaseAdmin = createAdminClient()

    if (!assessmentId || assessmentId === 'unknown') {
        return { data: null, error: 'Invalid assessment ID. Please try refreshing the page.' }
    }

    try {
        const { data: attempts, error } = await supabaseAdmin
            .from('student_assessment_attempts')
            .select(`
                submitted_at,
                score,
                passed,
                status,
                user_id,
                profiles:profiles!student_assessment_attempts_user_id_fkey (
                    full_name,
                    email,
                    students (
                        age_group
                    )
                ),
                assessments:assessments!student_assessment_attempts_assessment_id_fkey (
                    title,
                    passing_score
                )
            `)
            .eq('assessment_id', assessmentId)
            .eq('status', 'graded')
            .is('deleted_at', null)
            .order('submitted_at', { ascending: false })

        if (error) throw error
        if (!attempts) return { data: [], error: null }

        // Flatten data for CSV
        const csvData = attempts.map((attempt: any) => {
            const profile = Array.isArray(attempt.profiles) ? attempt.profiles[0] : attempt.profiles
            const assessment = Array.isArray(attempt.assessments) ? attempt.assessments[0] : attempt.assessments

            return {
                StudentName: profile?.full_name || 'Unknown',
                Email: profile?.email || 'Unknown',
                AgeGroup: (Array.isArray(profile?.students) ? profile?.students[0]?.age_group : profile?.students?.age_group) || 'N/A',
                AssessmentTitle: assessment?.title || 'Unknown',
                SubmittedAt: new Date(attempt.submitted_at).toLocaleString(),
                Score: attempt.score,
                PassingScore: assessment?.passing_score || 0,
                Passed: attempt.passed ? 'Yes' : 'No',
                Status: attempt.status
            }
        })

        return { data: csvData, error: null }

    } catch (error: any) {
        console.error('Error exporting grades:', error)
        return { data: null, error: error.message || 'Failed to export grades' }
    }
}
