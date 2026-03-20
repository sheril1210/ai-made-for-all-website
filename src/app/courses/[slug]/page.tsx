
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import { createServerComponentClient } from '@/lib/supabase/server'
import { getCourseBySlug, listCourses } from '@/lib/db/courses'
import { getModulesByCourseId } from '@/lib/db/modules'
import { getAssessmentsByCourseId, getAssessmentsByIds, checkCourseAssessmentsPassed } from '@/lib/db/assessments'
import { isUserEnrolledInCourse } from '@/lib/db/enrollments'
import { getCourseProgress } from '@/lib/db/progress'
import { getCoursePrerequisites } from '@/lib/db/course-prerequisites'
import { CourseHero } from '@/components/courses/CourseHero'
import { CourseOverview } from '@/components/courses/CourseOverview'
import { ModuleAccordion } from '@/components/courses/ModuleAccordion'
import { RegionalAvailability } from '@/components/courses/RegionalAvailability'
import { InstructorBio } from '@/components/courses/InstructorBio'
import { ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import { CourseTabs } from '@/components/courses/CourseTabs'
import { QASection } from '@/components/courses/QASection'
import '../courses.css'

interface PageProps {
    params: {
        slug: string
    }
    searchParams?: {
        error?: string
    }
}

export const revalidate = 3600; // Recache every hour (NFR18)

export async function generateStaticParams() {
    const { data: courses } = await listCourses({ status: 'published' });
    return (courses || []).map((course) => ({
        slug: course.slug,
    }));
}

export async function generateMetadata({ params }: PageProps) {
    const { data: course } = await getCourseBySlug(params.slug)

    if (!course) return {}

    return {
        title: `${course.title} | AI Made For All`,
        description: course.short_description,
        openGraph: {
            title: course.title,
            description: course.short_description,
            images: course.thumbnail_url ? [course.thumbnail_url] : [],
            type: 'article',
        },
    }
}

export default async function CourseDetailPage({ params, searchParams }: PageProps) {
    const cookieStore = cookies()
    const supabase = createServerComponentClient(cookieStore)

    // 1. Fetch Course Data
    const { data: course, error: courseError } = await getCourseBySlug(params.slug, supabase)

    if (courseError || !course) {
        notFound()
    }

    // Only allow viewing published courses (unless admin)
    const { data: { session } } = await supabase.auth.getSession()
    const user = session?.user

    // Fetch roles for admin check
    let isAdmin = false
    if (user) {
        const { data: roles } = await supabase.rpc('get_user_roles', { p_user_id: user.id })
        const userRoleNames = Array.isArray(roles) ? roles.map((r: { role_name: string }) => r.role_name) : []
        isAdmin = userRoleNames.includes('admin') || user.email === 'sherilaimadeforall@gmail.com'
    }

    if (course.status !== 'published' && !isAdmin) {
        notFound()
    }

    // 2. Fetch enrollment status
    let enrollmentData = null
    if (user) {
        const { enrolled, enrollment } = await isUserEnrolledInCourse(user.id, course.id, supabase)
        if (enrolled) {
            enrollmentData = enrollment || null
        }
    }

    // 3. Fetch modules, prerequisites, progress, and assessments in parallel
    const [modulesRes, prerequisites, moduleProgressRes, assessmentsRes, progressionRes, stageReqsRes] = await Promise.all([
        getModulesByCourseId(course.id, supabase),
        getCoursePrerequisites(course.id, supabase),
        user ? getCourseProgress(user.id, course.id, supabase) : Promise.resolve({ data: [] }),
        getAssessmentsByCourseId(course.id, supabase),
        user ? supabase.from('dreyfus_progression').select('current_stage').eq('user_id', user.id).maybeSingle() : Promise.resolve({ data: null }),
        supabase.from('dreyfus_stage_requirements').select('stage, required_courses, required_assessments')
    ])

    const progression = progressionRes.data
    const stageRequirements = stageReqsRes.data || []

    // 4. Determine lock state
    const stageHierarchy: Record<string, number> = {
        beginner: 1,
        intermediate: 2,
        competent: 3,
        proficient: 4,
        expert: 5,
    }

    const userStageLevel = progression ? (stageHierarchy[progression.current_stage] || 1) : 1

    // Effective user level includes consideration for existing enrollments
    let effectiveStageLevel = userStageLevel
    if (user) {
        // Fetch user's other enrollments to see if they've already bypassed stages
        const { data: userEnrollments } = await supabase
            .from('enrollments')
            .select('course_id, status')
            .eq('user_id', user.id)
            .is('deleted_at', null)

        if (userEnrollments && userEnrollments.length > 0) {
            const enrolledCourseIds = userEnrollments.map(e => e.course_id)
            const { data: enrolledStages } = await supabase
                .from('courses')
                .select('dreyfus_stage')
                .in('id', enrolledCourseIds)

            enrolledStages?.forEach(c => {
                const level = stageHierarchy[c.dreyfus_stage as string] || 1
                if (level > effectiveStageLevel) {
                    effectiveStageLevel = level
                }
            })
        }
    }

    const courseStageLevel = stageHierarchy[course.dreyfus_stage as string] || 1
    const isEnrolled = !!enrollmentData
    const isCompleted = enrollmentData?.status === 'completed'



    // BETTER Prerequisite check (using previously fetched enrollments or RPC)
    const { data: completedPrereqs } = user ? await supabase.rpc('has_completed_prerequisites', {
        p_user_id: user.id,
        p_course_id: course.id
    }) : { data: true }

    const isStageLocked = courseStageLevel > effectiveStageLevel && !isEnrolled && !isCompleted
    const isLocked = !isAdmin && !isEnrolled && !isCompleted && (!completedPrereqs || isStageLocked)

    // 5. Fetch Assessment Status for User
    let assessmentsPassed = false
    let hasCertificate = false

    if (user) {
        // Check if all assessments are passed
        const { passedAll } = await checkCourseAssessmentsPassed(course.id, user.id, supabase)
        assessmentsPassed = passedAll

        // Check if a certificate already exists
        const { data: certificate } = await supabase
            .from('certificates')
            .select('id')
            .eq('user_id', user.id)
            .eq('course_id', course.id)
            .is('deleted_at', null)
            .maybeSingle()

        hasCertificate = !!certificate
    }

    const assessmentStatusMap: Record<string, { status: string; score: number | null }> = {}

    if (user) {
        const { data: attempts } = await supabase
            .from('student_assessment_attempts')
            .select('assessment_id, status, score')
            .eq('user_id', user.id)
            .in('status', ['submitted', 'graded'])
            .is('deleted_at', null)

        if (attempts) {
            attempts.forEach(attempt => {
                assessmentStatusMap[attempt.assessment_id] = {
                    status: attempt.status,
                    score: attempt.score
                }
            })
        }
    }

    const modules = modulesRes.data || []
    const moduleProgress = moduleProgressRes.data || []
    const assessments = assessmentsRes.data || []






    // If we have user attempts, check if any assessments are missing (archived)
    if (user && Object.keys(assessmentStatusMap).length > 0) {
        const attemptedAssessmentIds = Object.keys(assessmentStatusMap)
        const loadedAssessmentIds = new Set(assessments.map(a => a.id))

        const missingAssessmentIds = attemptedAssessmentIds.filter(id => !loadedAssessmentIds.has(id))

        if (missingAssessmentIds.length > 0) {
            const { data: archivedAssessments } = await getAssessmentsByIds(missingAssessmentIds, supabase)
            if (archivedAssessments && archivedAssessments.length > 0) {
                // Add them to the list so they appear in the UI
                assessments.push(...archivedAssessments)
            }
        }
    }

    // 6. Fetch Student Data for Enrollment Checks
    let userAgeGroup = null
    if (user) {
        const { data: student } = await supabase
            .from('students')
            .select('age_group')
            .eq('id', user.id)
            .maybeSingle()
        userAgeGroup = student?.age_group || null
    }

    return (
        <div className="course-detail-container min-h-screen">
            <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8 relative z-10">
                <Link
                    href="/courses"
                    className="inline-flex items-center gap-3 text-xs font-black uppercase tracking-widest text-slate-500 hover:text-indigo-600 transition-all group"
                >
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white shadow-sm border border-slate-100 group-hover:border-indigo-200 group-hover:bg-indigo-50 transition-all">
                        <ChevronLeft size={18} />
                    </div>
                    Back to Catalog
                </Link>
            </div>

            <main className="mx-auto max-w-7xl px-4 pb-32 sm:px-6 lg:px-8">
                <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-12">


                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-12">
                        <CourseHero
                            course={course}
                            isEnrolled={!!enrollmentData}
                            isAuthenticated={!!user}
                            initialError={searchParams?.error}
                            isLocked={isLocked}
                            requirements={stageRequirements.find(r => r.stage === course.dreyfus_stage)}
                            assessmentsPassed={assessmentsPassed}
                            hasCertificate={hasCertificate}
                            isCompleted={isCompleted}
                            userAgeGroup={userAgeGroup}
                            userStage={progression?.current_stage || 'beginner'}
                            modules={modules}
                        />

                        <CourseTabs
                            overviewContent={
                                <div className="space-y-12">
                                    <CourseOverview
                                        course={course}
                                        prerequisites={prerequisites}
                                    />

                                    <ModuleAccordion
                                        modules={modules}
                                        assessments={assessments}
                                        isEnrolled={!!enrollmentData}
                                        enrollment={enrollmentData}
                                        courseSlug={course.slug}
                                        moduleProgress={moduleProgress}
                                        assessmentStatusMap={assessmentStatusMap}
                                    />
                                </div>
                            }
                            qaContent={
                                <QASection courseId={course.id} courseSlug={course.slug} />
                            }
                            canAccessQA={isAdmin || (!!user && course.created_by === user.id) || !!enrollmentData}
                        />
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-8">
                        <RegionalAvailability regions={course.region} />
                        <InstructorBio instructorId={course.created_by} />

                        {/* Quick Actions (Sticky on scroll could be added later) */}
                        <div className="sticky top-8 p-6 rounded-3xl bg-white/50 backdrop-blur-xl border border-white/20 shadow-xl overflow-hidden group">
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 to-purple-50/50 opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="relative z-10 space-y-4">
                                <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Summary</h3>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm font-medium">
                                        <span className="text-slate-500">Modules</span>
                                        <span className="text-slate-900">{modules.length}</span>
                                    </div>
                                    <div className="flex justify-between text-sm font-medium">
                                        <span className="text-slate-500">Duration</span>
                                        <span className="text-slate-900">
                                            {modules.reduce((acc, m) => acc + (m.estimated_duration || 0), 0)} mins
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
