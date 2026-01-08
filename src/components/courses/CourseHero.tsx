'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Course, DreyfusStage } from '@/types/course'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Users, Clock, BookOpen, Heart, Play, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { enrollInCourse } from '@/lib/actions/enrollment'
import { AccessibleModal, AccessibleAlert } from '@/components/ui/AccessibleModal'

interface CourseHeroProps {
    course: Course
    isEnrolled: boolean
    isAuthenticated: boolean
    initialError?: string
}

export function CourseHero({ course, isEnrolled, isAuthenticated, initialError }: CourseHeroProps) {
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
    const [pendingRedirect, setPendingRedirect] = useState<string | null>(null)
    const router = useRouter()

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

    const handleEnroll = async () => {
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

    return (
        <section className="relative overflow-hidden rounded-[2.5rem] bg-white border border-slate-100 shadow-2xl transition-all hover:border-indigo-100">
            {/* ... rest of jsx ... */}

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
                            className="object-cover transition-transform duration-700 group-hover:scale-110"
                            priority
                        />
                    ) : (
                        <div className="flex h-full items-center justify-center text-slate-300">
                            <BookOpen size={64} />
                        </div>
                    )}
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
                    {!isEnrolled && (
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="w-16 h-16 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-indigo-600 shadow-xl cursor-not-allowed">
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
                                "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border-transparent",
                                dreyfusColors[course.dreyfus_stage as keyof typeof dreyfusColors] || 'bg-slate-100 text-slate-600'
                            )}
                        >
                            {course.dreyfus_stage}
                        </Badge>
                        {course.age_group.map((group) => (
                            <Badge key={group} variant="outline" className="text-[10px] font-black uppercase tracking-widest border-slate-200 text-slate-500">
                                {group}
                            </Badge>
                        ))}
                    </div>

                    <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 leading-[1.1]">
                        {course.title}
                    </h1>

                    <p className="text-base text-slate-500 font-medium leading-relaxed italic border-l-4 border-indigo-100 pl-4">
                        {course.short_description}
                    </p>

                    <div className="flex flex-wrap items-center gap-6 py-2 border-y border-slate-50">
                        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-400">
                            <Users size={16} className="text-indigo-400" />
                            <span>1,234 enrolled</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-400">
                            <Clock size={16} className="text-indigo-400" />
                            <span>6 Weeks</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-400">
                            <BookOpen size={16} className="text-indigo-400" />
                            <span>12 Modules</span>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                        {isEnrolled ? (
                            <Button asChild className="h-14 px-8 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest rounded-2xl transition-all shadow-xl shadow-indigo-200 group">
                                <Link href={`/courses/${course.slug}/learn`}>
                                    Enroll Now
                                    <Play size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </Button>
                        ) : (
                            <Button
                                onClick={handleEnroll}
                                disabled={isEnrolling}
                                className="h-14 px-8 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest rounded-2xl transition-all shadow-xl shadow-indigo-200"
                            >
                                {isEnrolling ? 'Enrolling...' : 'Enroll Now'}
                            </Button>
                        )}

                        <Button variant="outline" className="h-14 px-8 border-slate-200 text-slate-600 font-black uppercase tracking-widest rounded-2xl hover:bg-slate-50 hover:border-slate-300 transition-all">
                            <Heart size={18} className="mr-2" />
                            Save for Later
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
                        <Button onClick={handleConfirmWarning} className="bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest rounded-xl px-6">
                            Understood, Continue
                        </Button>
                    </div>
                </div>
            </AccessibleModal>
        </section>
    )
}
