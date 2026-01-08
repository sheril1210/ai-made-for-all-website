'use client'

/**
 * Admin: Edit Course Basic Information
 */

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { CourseForm } from '@/components/admin/CourseForm'
import { getCourseById, updateCourse } from '@/lib/db/courses'
import { Button } from '@/components/ui/button'
import { CheckCircle2, ArrowLeft, Settings2 } from 'lucide-react'
import type { UpdateCourseInput, Course } from '@/types/course'

export default function EditCoursePage() {
    const router = useRouter()
    const { courseId } = useParams()
    const [error, setError] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [course, setCourse] = useState<Course | null>(null)
    const [isSuccess, setIsSuccess] = useState(false)

    useEffect(() => {
        async function loadCourse() {
            const { data, error } = await getCourseById(courseId as string)
            if (error) {
                setError(error.message)
            } else {
                setCourse(data)
            }
        }
        loadCourse()
    }, [courseId])

    const handleSubmit = async (data: any) => {
        setIsSubmitting(true)
        setError(null)

        try {
            const updateData: UpdateCourseInput = {
                id: courseId as string,
                ...data,
            }

            const { error: updateError } = await updateCourse(updateData)

            if (updateError) {
                setError(updateError.message)
                setIsSubmitting(false)
                return
            }

            setIsSuccess(true)
            setIsSubmitting(false)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to update course')
            setIsSubmitting(false)
        }
    }

    if (isSuccess) {
        return (
            <div className="min-h-[80vh] flex items-center justify-center px-4">
                <div className="max-w-2xl w-full bg-white rounded-3xl border border-slate-200 shadow-2xl shadow-emerald-500/5 overflow-hidden">
                    <div className="bg-emerald-500 h-2 w-full" />

                    <div className="p-12 text-center space-y-8">
                        <div className="w-24 h-24 bg-emerald-100 rounded-3xl flex items-center justify-center mx-auto shadow-lg shadow-emerald-200 rotate-3">
                            <CheckCircle2 className="text-emerald-500" size={48} />
                        </div>

                        <div className="space-y-2">
                            <h1 className="text-4xl font-black text-slate-900 tracking-tight uppercase italic">
                                Course <span className="text-emerald-500">Updated!</span>
                            </h1>
                            <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">
                                Basic information saved successfully
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                            <Button
                                onClick={() => router.push(`/admin/courses/${courseId}/metadata`)}
                                className="h-16 bg-slate-900 hover:bg-slate-800 text-white font-black uppercase tracking-widest rounded-2xl flex items-center justify-center gap-3 transition-all border-b-4 border-slate-700 active:border-b-0 active:translate-y-1"
                            >
                                <Settings2 size={20} className="text-indigo-400" />
                                Edit Metadata
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => router.push('/admin/courses')}
                                className="h-16 border-2 border-slate-200 hover:border-indigo-600 hover:text-indigo-600 bg-white text-slate-900 font-black uppercase tracking-widest rounded-2xl flex items-center justify-center gap-3 transition-all"
                            >
                                <ArrowLeft size={20} className="text-slate-400" />
                                Back to Courses
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    if (error && !course) {
        return (
            <div className="p-8 text-center space-y-4">
                <p className="text-rose-600 font-bold uppercase tracking-widest">Error Loading Course</p>
                <p className="text-slate-500">{error}</p>
                <Button onClick={() => router.push('/admin/courses')}>Back to Courses</Button>
            </div>
        )
    }

    if (!course) {
        return <div className="p-8 text-center text-slate-400 uppercase font-black tracking-widest animate-pulse">Loading Course Details...</div>
    }

    return (
        <div className="container mx-auto py-8 px-4 max-w-5xl">
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center gap-3">
                    <strong className="font-bold whitespace-nowrap uppercase text-xs">Error: </strong>
                    <span className="text-sm">{error}</span>
                </div>
            )}

            {/* Header & Tabs */}
            <div className="mb-8 space-y-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase italic flex items-center gap-3">
                        <span className="text-indigo-600">Admin:</span> Course Builder
                    </h1>
                    <p className="text-slate-500 font-medium">Course: "{course.title}"</p>
                </div>

                <div className="flex gap-1 border-b border-slate-200 overflow-x-auto">
                    <button className="px-6 py-3 text-indigo-600 font-bold uppercase tracking-widest text-[10px] border-b-2 border-indigo-600">Basic Info</button>
                    <button onClick={() => router.push(`/admin/courses/${courseId}/metadata`)} className="px-6 py-3 text-slate-500 font-bold uppercase tracking-widest text-[10px] border-b-2 border-transparent hover:text-indigo-600 hover:border-slate-300 transition-all">Metadata</button>
                    <button onClick={() => router.push(`/admin/courses/${courseId}/modules`)} className="px-6 py-3 text-slate-500 font-bold uppercase tracking-widest text-[10px] border-b-2 border-transparent hover:text-indigo-600 hover:border-slate-300 transition-all">Modules</button>
                </div>
            </div>

            {/* Basic Edit Wrapper */}
            <CourseForm
                initialData={course}
                onSubmit={handleSubmit}
                onCancel={() => router.push('/admin/courses')}
                isSubmitting={isSubmitting}
                submitLabel="Save Changes"
            />
        </div>
    )
}
