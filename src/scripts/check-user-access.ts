
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import path from 'path'
import fs from 'fs'

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })
dotenv.config({ path: path.resolve(process.cwd(), '.env') })

if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error('Missing Supabase environment variables')
    process.exit(1)
}

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
)

async function checkUserAccess() {
    console.log('--- Checking User Access Logic ---')
    const results = []

    // 1. Get all users
    const { data: users, error: userError } = await supabase.auth.admin.listUsers()
    if (userError) {
        console.error('Error fetching users:', userError)
        return
    }

    console.log(`Found ${users.users.length} users. Checking progression for the first 5 active users...`)

    // 1b. Get Stage Requirements
    console.log('Fetching Stage Requirements...')
    const { data: requirements, error: reqError } = await supabase
        .from('dreyfus_stage_requirements')
        .select('*')
        .order('stage')

    if (reqError) console.error('Error fetching requirements:', reqError)
    else console.log('Requirements loaded.')

    for (const user of users.users.slice(0, 5)) {
        const userResult: any = {
            email: user.email,
            id: user.id,
            progression: null,
            requirements: requirements,
            completedCourses: [],
            courses: [],
            assessmentAttempts: []
        }

        // 2. Get Dreyfus Progression
        const { data: progression, error: progError } = await supabase
            .from('dreyfus_progression')
            .select('*')
            .eq('user_id', user.id)
            .single()

        if (progError) {
            userResult.progressionError = progError.message
        } else {
            userResult.progression = progression
        }

        // 2b. Get Assessment Attempts
        const { data: attempts, error: attError } = await supabase
            .from('student_assessment_attempts')
            .select('assessment_id, score, passed, completed_at, assessments(title, course_id, courses(dreyfus_stage))')
            .eq('user_id', user.id)
            .eq('passed', true)

        if (attError) {
            userResult.assessmentError = attError.message
        } else {
            userResult.assessmentAttempts = attempts?.map((a: any) => ({
                title: Array.isArray(a.assessments) ? a.assessments[0]?.title : a.assessments?.title,
                score: a.score,
                stage: Array.isArray(a.assessments) ? a.assessments[0]?.courses?.dreyfus_stage : a.assessments?.courses?.dreyfus_stage,
                completed_at: a.completed_at
            })) || []
        }

        // 3. Get Enrollments (Completed Only)
        const { data: enrollments, error: enrollError } = await supabase
            .from('enrollments')
            .select('course_id, status, courses(title, dreyfus_stage)')
            .eq('user_id', user.id)
            .eq('status', 'completed')

        if (enrollError) {
            userResult.enrollError = enrollError.message
        } else {
            userResult.completedCourses = enrollments?.map((e: any) => {
                const course = Array.isArray(e.courses) ? e.courses[0] : e.courses
                return { title: course?.title, stage: course?.dreyfus_stage, id: e.course_id }
            }) || []
        }

        // 4. Check Locked Status for Intermediate Courses
        const { data: courses, error: courseError } = await supabase
            .from('courses')
            .select('*')
            .order('dreyfus_stage')

        if (courseError) {
            userResult.courseError = courseError.message
        } else {
            const stageHierarchy: Record<string, number> = {
                beginner: 1,
                intermediate: 2,
                competent: 3,
                proficient: 4,
                expert: 5,
            }

            const currentStage = userResult.progression?.current_stage || 'beginner'
            const userStageLevel = stageHierarchy[currentStage] || 1

            for (const course of courses) {
                const courseResult: any = {
                    title: course.title,
                    stage: course.dreyfus_stage,
                    id: course.id
                }

                const courseStageLevel = stageHierarchy[course.dreyfus_stage] || 1
                const isStageLocked = courseStageLevel > userStageLevel

                courseResult.isStageLocked = isStageLocked

                // Check Prereqs
                const { data: prereqs } = await supabase
                    .from('course_prerequisites')
                    .select('prerequisite_course_id')
                    .eq('course_id', course.id)

                const completedCourseIds = new Set(userResult.completedCourses.map((c: any) => c.id))

                courseResult.prereqs = []
                if (prereqs && prereqs.length > 0) {
                    const missingPrereqs = prereqs.filter(p => !completedCourseIds.has(p.prerequisite_course_id))
                    courseResult.prereqs = prereqs.map(p => p.prerequisite_course_id)
                    courseResult.missingPrereqs = missingPrereqs.map(p => p.prerequisite_course_id)
                    courseResult.isPrereqLocked = missingPrereqs.length > 0
                } else {
                    courseResult.isPrereqLocked = false
                }

                courseResult.isLocked = courseResult.isStageLocked || courseResult.isPrereqLocked
                userResult.courses.push(courseResult)
            }
        }
        results.push(userResult)
    }

    fs.writeFileSync('debug-data.json', JSON.stringify(results, null, 2))
    console.log('Results written to debug-data.json')
}

checkUserAccess()
