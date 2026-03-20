'use client'

import React, { useState, useEffect, useTransition } from 'react'
import { ResponsiveImage } from '@/components/ui/ResponsiveImage'

import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Course, DreyfusStage, CourseWithDetails } from '@/types/course'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Users, Clock, BookOpen, Heart, Play, CheckCircle2, Lock, Info } from 'lucide-react'
import { cn } from '@/lib/utils'
import { enrollInCourse } from '@/lib/actions/enrollment'
import { toggleSaveCourse, getIsCourseSaved } from '@/lib/actions/save-course'
import { AccessibleModal, AccessibleAlert } from '@/components/ui/AccessibleModal'
import { manualTriggerCertificateAction } from '@/lib/actions/certificates'
import { toast } from 'sonner'
import { Loader2, Award } from 'lucide-react'

interface CourseHeroProps {
    course: CourseWithDetails | any
    isEnrolled: boolean
    isAuthenticated: boolean
    initialError?: string
    isLocked?: boolean
    requirements?: {
        required_courses: number
        required_assessments: number
    }
    assessmentsPassed?: boolean
    hasCertificate?: boolean
    isCompleted?: boolean
    userAgeGroup?: string | null
    userStage?: string
    modules?: any[]
}


export function CourseHero({
    course,
    isEnrolled,
    isAuthenticated,
    initialError,
    isLocked,
    requirements,
    assessmentsPassed,
    hasCertificate,
    isCompleted,
    userAgeGroup,
    userStage = 'beginner',
    modules = []
}: CourseHeroProps) {
    // Map error codes to messages
    const getErrorMessage = (code?: string) => {
        if (code === 'no-modules') return "This course is currently under development and has no content available yet."
        return null
    }

    const [isEnrolling, setIsEnrolling] = useState(false)
    const [isPending, startTransition] = useTransition()
    const [warnings, setWarnings] = useState<string[]>([])

    const [showConfirmModal, setShowConfirmModal] = useState(false)
    const [showSuccessModal, setShowSuccessModal] = useState(false)
    const [showWarningModal, setShowWarningModal] = useState(false)
    const [showErrorModal, setShowErrorModal] = useState(false)
    const [showReqModal, setShowReqModal] = useState(false)
    const [pendingRedirect, setPendingRedirect] = useState<string | null>(null)
    const [enrollResult, setEnrollResult] = useState<{ message?: string; redirectUrl?: string | null } | null>(null)
    const [isSaved, setIsSaved] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [isEnrolledLocal, setIsEnrolledLocal] = useState(isEnrolled)
    const router = useRouter()

    useEffect(() => {
        if (isEnrolled) {
            setIsEnrolledLocal(true)
        }
    }, [isEnrolled])

    useEffect(() => {
        if (isAuthenticated && course.id) {
            getIsCourseSaved(course.id).then(setIsSaved)
        }
    }, [isAuthenticated, course.id])

    useEffect(() => {
        if (initialError === 'no-modules') {
            setShowErrorModal(true)
        } else if (initialError) {
            const msg = getErrorMessage(initialError)
            if (msg) toast.error(msg)
        }

    }, [initialError])

    const dreyfusColors = {
        beginner: 'bg-blue-100 text-blue-800',
        intermediate: 'bg-indigo-100 text-indigo-800',
        competent: 'bg-purple-100 text-purple-800',
        proficient: 'bg-pink-100 text-pink-800',
        expert: 'bg-red-100 text-red-800',
    }

    const stageHierarchy: Record<string, string> = {
        'intermediate': 'Beginner',
        'competent': 'Intermediate',
        'proficient': 'Competent',
        'expert': 'Proficient'
    }

    const prevStage = stageHierarchy[course.dreyfus_stage] || 'lower level'

    const handleEnroll = () => {
        if (isLocked) {
            setShowReqModal(true)
            return
        }

        if (!isAuthenticated) {
            router.push(`/login?redirect=/courses/${course.slug}`)
            return
        }

        setShowConfirmModal(true)
    }

    useEffect(() => {
        return () => { } // Clean up if needed
    }, [])

    const executeEnrollment = async () => {
        setIsEnrolling(true)

        try {
            const result = await enrollInCourse(course.id, course.slug)
            if (!result.success) {
                toast.error(result.message || 'Enrollment failed')
            } else {
                setEnrollResult(result)
                setShowConfirmModal(false)

                if (result.warnings && result.warnings.length > 0) {
                    toast.success(result.message || 'Successfully enrolled!')
                    setWarnings(result.warnings)
                    setPendingRedirect(result.redirectUrl)
                    setShowWarningModal(true)
                } else {
                    setIsEnrolledLocal(true)
                    setShowSuccessModal(true)
                    // Note: We've removed revalidatePath from the server action
                    // to prevent immediate page re-render that might reset state.
                }
            }
        } catch (err) {
            toast.error('An unexpected error occurred.')
        } finally {
            setIsEnrolling(false)
        }
    }

    const handleStartLearning = () => {
        setShowSuccessModal(false)

        // Now we manually refresh/revalidate to ensure the rest of the page 
        // (like ModuleAccordion) updates to the enrolled state.
        if (enrollResult?.redirectUrl) {
            startTransition(() => {
                router.push(enrollResult.redirectUrl!)
                router.refresh()
            })
        } else {
            router.refresh()
        }
    }

    const handleGenerateCertificate = async (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setIsEnrolling(true) // Reuse isEnrolling as a general loading state for hero actions

        try {
            const result = await manualTriggerCertificateAction(course.id)
            if (result.success) {
                toast.success(`Success! Certificate for ${course.title} generated.`)
                router.push('/my-learning/certificates')
            } else if (result.assessmentsPending) {
                toast.error(result.error || 'Please pass all assessments first.')
            } else {
                toast.error(result.error || 'Failed to generate certificate.')
            }
        } catch (error) {
            toast.error('An error occurred while generating your certificate.')
        } finally {
            setIsEnrolling(false)
        }
    }

    const handleConfirmWarning = () => {
        setShowWarningModal(false)
        if (pendingRedirect) {
            router.push(pendingRedirect)
            router.refresh()
        }
    }

    const handleSaveForLater = async () => {
        if (!isAuthenticated) {
            router.push(`/login?redirect=/courses/${course.slug}`)
            return
        }

        setIsSaving(true)
        try {
            const result = await toggleSaveCourse(course.id, course.slug)
            if (result.success) {
                setIsSaved(result.isSaved || false)
                toast.success(result.message)
            } else {
                toast.error(result.message)
            }
        } catch (error) {
            toast.error('An unexpected error occurred.')
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <section className={cn(
            "relative overflow-hidden rounded-[2.5rem] bg-white border border-slate-100 shadow-2xl transition-all hover:border-indigo-100",
            isLocked && "opacity-90"
        )}>
            {/* Error Modal for No Content */}
            <AccessibleModal
                isOpen={showErrorModal}
                onClose={() => setShowErrorModal(false)}
                title="Course Content Unavailable"
            >
                <div className="space-y-4">
                    <div className="flex items-center gap-4 text-rose-600 bg-rose-50 p-4 rounded-2xl border border-rose-100">
                        <div className="p-2 bg-rose-100 rounded-lg">
                            <BookOpen size={24} />
                        </div>
                        <div className="space-y-1">
                            <p className="font-black uppercase tracking-tight text-sm">Under Development</p>
                            <p className="text-sm font-medium text-rose-800">
                                This course does not have any modules published yet.
                            </p>
                        </div>
                    </div>
                    <p className="text-slate-500 text-sm leading-relaxed">
                        The "Start Learning" flow cannot proceed because there is no content to display.
                        Please contact the course administrator to add modules.
                    </p>
                    <div className="flex justify-end pt-4">
                        <Button
                            onClick={() => setShowErrorModal(false)}
                            className="bg-slate-900 text-white font-bold rounded-xl"
                        >
                            Close
                        </Button>
                    </div>
                </div>
            </AccessibleModal>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 sm:p-10">
                {/* Left: Thumbnail and Meta */}
                <div className="relative aspect-video w-full overflow-hidden rounded-3xl bg-slate-100 shadow-inner group">
                    {course.thumbnail_url ? (
                        <ResponsiveImage
                            src={course.thumbnail_url}
                            alt={course.title}
                            fill
                            className={cn(
                                "object-cover transition-transform duration-700",
                                !isLocked && "group-hover:scale-110"
                            )}
                            priority
                        />

                    ) : (
                        <div className="flex h-full items-center justify-center text-slate-300">
                            <BookOpen size={64} />
                        </div>
                    )}
                    <div className={cn(
                        "absolute inset-0 transition-colors",
                        isLocked ? "bg-black/40 backdrop-blur-[2px]" : "bg-black/20 group-hover:bg-black/10"
                    )} />

                    {isLocked ? (
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="bg-white/95 p-5 rounded-full shadow-2xl">
                                <Lock className="h-10 w-10 text-slate-700" />
                            </div>
                        </div>
                    ) : !isEnrolled && (
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="w-16 h-16 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-indigo-600 shadow-xl cursor-pointer">
                                <Play fill="currentColor" size={24} className="ml-1" />
                            </div>
                        </div>
                    )}
                </div>

                {/* Right: Info and CTAs */}
                <div className="flex flex-col justify-center space-y-6">
                    <div className="flex flex-wrap items-center gap-3">
                        <Badge
                            variant="secondary"
                            className={cn(
                                "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border-transparent flex items-center gap-1.5",
                                isLocked
                                    ? "bg-slate-200 text-slate-600 border border-slate-300"
                                    : dreyfusColors[course.dreyfus_stage as keyof typeof dreyfusColors] || 'bg-slate-100 text-slate-600'
                            )}
                        >
                            {isLocked && <Lock size={12} />}
                            {isLocked ? `${course.dreyfus_stage} Required` : course.dreyfus_stage}
                        </Badge>
                        {course.age_group.map((group: string) => (
                            <Badge key={group} variant="outline" className="text-[10px] font-black uppercase tracking-widest border-slate-200 text-slate-500">
                                {group}
                            </Badge>
                        ))}
                    </div>

                    <h1 className={cn(
                        "text-3xl sm:text-4xl font-black tracking-tight leading-[1.1]",
                        isLocked ? "text-slate-500" : "text-slate-900"
                    )}>
                        {course.title}
                    </h1>

                    <p className={cn(
                        "text-base font-medium leading-relaxed italic border-l-4 border-indigo-100 pl-4",
                        isLocked ? "text-slate-400" : "text-slate-500"
                    )}>
                        {course.short_description}
                    </p>

                    <div className="flex flex-wrap items-center gap-6 py-2 border-y border-slate-50">
                        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-400">
                            <Users size={16} className="text-indigo-400" />
                            <span>{course.enrollment_count?.toLocaleString() || '0'} enrolled</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-400">
                            <Clock size={16} className="text-indigo-400" />
                            <span>Self-Paced</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-400">
                            <BookOpen size={16} className="text-indigo-400" />
                            <span>Certified</span>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                        {(isEnrolled || isEnrolledLocal) ? (
                            <Button asChild className="h-14 px-8 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest rounded-2xl transition-all shadow-xl shadow-indigo-200 group">
                                <Link href={`/courses/${course.slug}/learn`}>
                                    Continue Learning
                                    <Play size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </Button>
                        ) : (
                            <Button
                                onClick={handleEnroll}
                                disabled={isEnrolling}
                                className={cn(
                                    "h-14 px-8 font-black uppercase tracking-widest rounded-2xl transition-all shadow-xl",
                                    isLocked
                                        ? "bg-slate-100 text-slate-400 border border-slate-200 shadow-none cursor-not-allowed"
                                        : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-200"
                                )}
                            >
                                {isLocked ? (
                                    <>
                                        <Lock size={18} className="mr-2" />
                                        Locked
                                    </>
                                ) : isEnrolling ? 'Enrolling...' : 'Enroll Now'}
                            </Button>
                        )}

                        {isCompleted && (
                            hasCertificate ? (
                                <Button asChild className="h-14 px-8 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-widest rounded-2xl transition-all shadow-xl shadow-emerald-200 group">
                                    <Link href="/my-learning/certificates">
                                        View Certificate
                                        <Award size={18} className="ml-2" />
                                    </Link>
                                </Button>
                            ) : assessmentsPassed ? (
                                <Button
                                    onClick={handleGenerateCertificate}
                                    disabled={isEnrolling}
                                    className="h-14 px-8 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-black uppercase tracking-widest rounded-2xl transition-all shadow-xl shadow-indigo-200"
                                >
                                    {isEnrolling ? (
                                        <Loader2 className="h-5 w-5 animate-spin" />
                                    ) : (
                                        <>
                                            Get Certificate
                                            <Award size={18} className="ml-2" />
                                        </>
                                    )}
                                </Button>
                            ) : (
                                <Button
                                    disabled
                                    className="h-14 px-8 bg-slate-100 text-slate-400 border border-slate-200 font-black uppercase tracking-widest rounded-2xl cursor-not-allowed"
                                    title="Please pass all assessments to earn your certificate"
                                >
                                    <Award size={18} className="mr-2 opacity-50" />
                                    Assessment Pending
                                </Button>
                            )
                        )}

                        <Button
                            variant="outline"
                            className={cn(
                                "h-14 px-8 border-slate-200 font-black uppercase tracking-widest rounded-2xl transition-all",
                                isSaved ? "bg-indigo-50 border-indigo-200 text-indigo-600" : "text-slate-600 hover:bg-slate-50 hover:border-slate-300"
                            )}
                            onClick={() => isLocked ? setShowReqModal(true) : handleSaveForLater()}
                            disabled={isSaving}
                        >
                            {isLocked ? (
                                <>
                                    <Info size={18} className="mr-2" />
                                    Requirements
                                </>
                            ) : (
                                <>
                                    <Heart size={18} className={cn("mr-2", isSaved && "fill-indigo-600")} />
                                    {isSaving ? 'Updating...' : isSaved ? 'Saved' : 'Save for Later'}
                                </>
                            )}
                        </Button>
                    </div>

                </div>

            </div>

            <AccessibleModal
                isOpen={showReqModal}
                onClose={() => setShowReqModal(false)}
                title="Stage Requirements"
            >
                <div className="space-y-6">
                    <div className="flex items-center gap-4 p-4 rounded-2xl bg-indigo-50 border border-indigo-100">
                        <div className="p-2 bg-indigo-100 rounded-xl text-indigo-600">
                            <Lock size={24} />
                        </div>
                        <div>
                            <p className="text-xs font-black uppercase tracking-widest text-indigo-400 mb-1">Unlocking Stage</p>
                            <h4 className="text-lg font-black text-indigo-900 uppercase tracking-tight leading-none">
                                {course.dreyfus_stage}
                            </h4>
                        </div>
                    </div>

                    <p className="text-sm text-slate-600 font-medium leading-relaxed">
                        To unlock <span className="text-indigo-600 font-bold">{course.dreyfus_stage}</span> level courses, you need to reach the {course.dreyfus_stage} stage in your learning journey.
                    </p>

                    <div className="grid grid-cols-1 gap-4">
                        <div className="flex items-center gap-3 p-4 rounded-2xl border border-slate-100 bg-white shadow-sm">
                            <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-slate-50 text-slate-400">
                                <BookOpen size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Courses Needed</p>
                                <p className="text-sm font-bold text-slate-900">
                                    Complete {requirements?.required_courses || 2} {prevStage} courses
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 p-4 rounded-2xl border border-slate-100 bg-white shadow-sm">
                            <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-slate-50 text-slate-400">
                                <CheckCircle2 size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Assessments Needed</p>
                                <p className="text-sm font-bold text-slate-900">
                                    Pass {requirements?.required_assessments || 4} assessments
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end pt-2">
                        <Button
                            onClick={() => setShowReqModal(false)}
                            className="bg-slate-900 text-white font-black uppercase tracking-widest rounded-xl h-12 px-8 shadow-lg shadow-slate-200"
                        >
                            Got it
                        </Button>
                    </div>
                </div>
            </AccessibleModal>

            <AccessibleModal
                isOpen={showWarningModal}
                onClose={() => setShowWarningModal(false)}
                title="Course Appropriateness Warning"
            >
                <div className="space-y-4">
                    <p className="text-slate-600 font-medium">
                        We've identified a few things you should know before starting this course:
                    </p>
                    <ul className="space-y-2">
                        {warnings.map((warning, index) => (
                            <li key={index} className="flex gap-3 p-3 rounded-2xl bg-orange-50 border border-orange-100 text-orange-800 text-sm font-bold">
                                <span className="shrink-0 text-orange-400 font-black">!</span>
                                {warning}
                            </li>
                        ))}
                    </ul>
                    <p className="text-slate-500 text-sm italic">
                        You can still proceed with the enrollment, but these factors might affect your learning experience.
                    </p>
                    <div className="flex justify-end gap-3 pt-4">
                        <Button variant="outline" onClick={() => setShowWarningModal(false)} className="rounded-xl font-bold">
                            Review Course
                        </Button>
                        <Button onClick={handleConfirmWarning} className="bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest rounded-xl px-6 shadow-lg shadow-indigo-200">
                            Understood, Continue
                        </Button>
                    </div>
                </div>
            </AccessibleModal>

            {/* Enrollment Confirmation Modal */}
            <AccessibleModal
                isOpen={showConfirmModal}
                onClose={() => setShowConfirmModal(false)}
                title={`Enroll in ${course.title}?`}
            >
                <div className="space-y-6">
                    <div className="space-y-3">
                        <p className="text-slate-600 font-medium">You're about to enroll in:</p>
                        <ul className="space-y-2 pb-4 border-b border-slate-100">
                            <li className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                <div className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                                Course: {course.title}
                            </li>
                            <li className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                <div className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                                Duration: {modules.reduce((acc: number, m: any) => acc + (m.estimated_duration || 0), 0)} mins
                            </li>
                            <li className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                <div className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                                Level: {course.dreyfus_stage}
                            </li>
                            <li className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                <div className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                                Age Group: {course.age_group.join(', ')}
                            </li>
                        </ul>
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-center gap-3 text-emerald-600">
                            <CheckCircle2 size={18} />
                            <span className="text-sm font-bold">Prerequisites: Met</span>
                        </div>
                        <div className={cn(
                            "flex items-center gap-3",
                            course.age_group.includes(userAgeGroup) ? "text-emerald-600" : "text-amber-600"
                        )}>
                            {course.age_group.includes(userAgeGroup) ? <CheckCircle2 size={18} /> : <Info size={18} />}
                            <span className="text-sm font-bold">
                                {course.age_group.includes(userAgeGroup)
                                    ? "Age Appropriate: Suitable for your age group"
                                    : `Age Note: Optimized for ${course.age_group.join(', ')}`}
                            </span>
                        </div>
                        <div className={cn(
                            "flex items-center gap-3",
                            userStage === course.dreyfus_stage ? "text-emerald-600" : "text-amber-600"
                        )}>
                            {userStage === course.dreyfus_stage ? <CheckCircle2 size={18} /> : <Info size={18} />}
                            <span className="text-sm font-bold">
                                {userStage === course.dreyfus_stage
                                    ? "Dreyfus Stage: Matches your current level"
                                    : `Level Note: Target is ${course.dreyfus_stage}`}
                            </span>
                        </div>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-2xl space-y-2">
                        <p className="text-xs font-black uppercase tracking-widest text-slate-400">Once enrolled, you'll have access to:</p>
                        <ul className="grid grid-cols-1 gap-1">
                            {['Full course modules', 'Assessments & quizzes', 'Certificate upon completion', 'Progress tracking'].map(item => (
                                <li key={item} className="text-[11px] font-bold text-slate-600 flex items-center gap-2">
                                    <div className="h-1 w-1 rounded-full bg-slate-300" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <Button variant="outline" onClick={() => setShowConfirmModal(false)} className="rounded-xl font-bold h-12 px-6">
                            Cancel
                        </Button>
                        <Button
                            onClick={executeEnrollment}
                            disabled={isEnrolling || isPending}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest rounded-xl px-8 h-12 shadow-lg shadow-indigo-200"
                        >
                            {(isEnrolling || isPending) ? <Loader2 className="animate-spin" /> : "Enroll & Start Now"}
                        </Button>
                    </div>
                </div>
            </AccessibleModal>

            {/* Enrollment Success Modal */}
            <AccessibleModal
                isOpen={showSuccessModal}
                onClose={handleStartLearning}
                title="Successfully Enrolled!"
            >
                <div className="space-y-6 text-center py-4">
                    <div className="mx-auto w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 mb-2">
                        <CheckCircle2 size={48} />
                    </div>

                    <div className="space-y-2">
                        <h3 className="text-xl font-black text-slate-900 leading-tight">
                            You're now enrolled in<br />{course.title}
                        </h3>
                        <p className="text-slate-500 font-medium">
                            Ready to start your learning journey?
                        </p>
                    </div>

                    <div className="space-y-4 pt-4">
                        <Button
                            onClick={handleStartLearning}
                            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest rounded-2xl px-8 h-16 shadow-xl shadow-indigo-200 group"
                        >
                            Start Learning Now
                            <Play size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
                        </Button>

                        <button
                            onClick={() => {
                                setShowSuccessModal(false)
                                router.push('/dashboard/student')
                            }}
                            className="text-sm font-bold text-slate-400 hover:text-indigo-500 transition-colors uppercase tracking-widest"
                        >
                            Go to My Dashboard
                        </button>
                    </div>
                </div>
            </AccessibleModal>
        </section>
    )
}
