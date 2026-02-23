'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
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
import { toast } from 'sonner'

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
}

export function CourseHero({ course, isEnrolled, isAuthenticated, initialError, isLocked, requirements }: CourseHeroProps) {
    // Map error codes to messages
    const getErrorMessage = (code?: string) => {
        if (code === 'no-modules') return "This course is currently under development and has no content available yet."
        return null
    }

    const [isEnrolling, setIsEnrolling] = useState(false)
    const [enrollError, setEnrollError] = useState<string | null>(null)
    const [enrollSuccess, setEnrollSuccess] = useState<string | null>(null)
    const [warnings, setWarnings] = useState<string[]>([])
    const [showWarningModal, setShowWarningModal] = useState(false)
    const [showErrorModal, setShowErrorModal] = useState(false)
    const [showReqModal, setShowReqModal] = useState(false)
    const [pendingRedirect, setPendingRedirect] = useState<string | null>(null)
    const [isSaved, setIsSaved] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const router = useRouter()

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
            if (msg) setEnrollError(msg)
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

    const handleEnroll = async () => {
        if (isLocked) {
            setShowReqModal(true)
            return
        }

        if (!isAuthenticated) {
            router.push(`/login?redirect=/courses/${course.slug}`)
            return
        }

        setIsEnrolling(true)
        setEnrollError(null)
        setEnrollSuccess(null)

        try {
            const result = await enrollInCourse(course.id, course.slug)
            if (!result.success) {
                setEnrollError(result.message || 'Enrollment failed')
                setIsEnrolling(false)
            } else {
                setEnrollSuccess(result.message || 'Successfully enrolled!')

                if (result.warnings && result.warnings.length > 0) {
                    setWarnings(result.warnings)
                    setPendingRedirect(result.redirectUrl || `/courses/${course.slug}`)
                    setShowWarningModal(true)
                    setIsEnrolling(false)
                } else {
                    // Redirect immediately if no warnings
                    setTimeout(() => {
                        router.push(result.redirectUrl || `/courses/${course.slug}`)
                        router.refresh()
                    }, 1500)
                }
            }
        } catch (err) {
            setEnrollError('An unexpected error occurred.')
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
                        <Image
                            src={course.thumbnail_url}
                            alt={course.title}
                            fill
                            unoptimized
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
                        {isEnrolled ? (
                            <Button asChild className="h-14 px-8 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest rounded-2xl transition-all shadow-xl shadow-indigo-200 group">
                                <Link href={`/courses/${course.slug}/learn`}>
                                    Go to Classroom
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

                    {enrollError && (
                        <div className="mt-4 animate-shake">
                            <AccessibleAlert
                                type="error"
                                message={enrollError}
                                onClose={() => setEnrollError(null)}
                            />
                        </div>
                    )}

                    {enrollSuccess && (
                        <div className="mt-4 transition-all animate-in fade-in slide-in-from-top-2">
                            <AccessibleAlert
                                type="success"
                                message={enrollSuccess}
                            />
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-2 text-center animate-pulse">Redirecting you to the first module...</p>
                        </div>
                    )}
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
        </section>
    )
}
