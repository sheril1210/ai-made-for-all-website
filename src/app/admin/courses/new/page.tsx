'use client'

/**
 * Admin: Create New Course Page
 * Story 3.2: Admin Course Creation Interface
 */

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CourseForm } from '@/components/admin/CourseForm'
import { createCourse } from '@/lib/db/courses'
import { Button } from '@/components/ui/button'
import { CheckCircle2, ArrowLeft, Edit3 } from 'lucide-react'
import type { CreateCourseInput, Course } from '@/types/course'

export default function NewCoursePage() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [createdCourse, setCreatedCourse] = useState<Course | null>(null)

  const handleSubmit = async (data: CreateCourseInput) => {
    setIsSubmitting(true)
    setError(null)

    try {
      const { data: course, error: createError } = await createCourse(data)

      if (createError) {
        setError(createError.message)
        setIsSubmitting(false)
        return
      }

      if (course) {
        setCreatedCourse(course)
        setIsSubmitting(false)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create course')
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    router.push('/admin/courses')
  }

  if (createdCourse) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <div className="max-w-2xl w-full bg-white rounded-3xl border border-slate-200 shadow-2xl shadow-emerald-500/5 overflow-hidden">
          <div className="bg-emerald-500 h-2 w-full" />

          <div className="p-12 text-center space-y-8">
            <div className="w-24 h-24 bg-emerald-100 rounded-3xl flex items-center justify-center mx-auto shadow-lg shadow-emerald-200 rotate-3 transition-transform hover:rotate-0">
              <CheckCircle2 className="text-emerald-500" size={48} />
            </div>

            <div className="space-y-2">
              <h1 className="text-4xl font-black text-slate-900 tracking-tight uppercase italic">
                Course <span className="text-emerald-500">Created!</span>
              </h1>
              <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">
                Successfully added to the platform
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-100 p-6 rounded-2xl">
              <p className="text-sm font-medium text-slate-600">
                You can now add metadata, modules, and content to your course.
                The course has been created as a <span className="font-black text-slate-900 underline decoration-indigo-400 capitalize">{createdCourse.status}</span>.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
              <Button
                onClick={() => router.push(`/admin/courses/${createdCourse.id}/edit`)}
                className="h-16 bg-slate-900 hover:bg-slate-800 text-white font-black uppercase tracking-widest rounded-2xl flex items-center justify-center gap-3 transition-all border-b-4 border-slate-700 active:border-b-0 active:translate-y-1"
              >
                <Edit3 size={20} className="text-indigo-400" />
                Continue to Edit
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

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      {error && (
        <div
          className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6 flex items-center gap-3"
          role="alert"
        >
          <strong className="font-bold whitespace-nowrap">Error: </strong>
          <span>{error}</span>
        </div>
      )}

      <CourseForm
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isSubmitting={isSubmitting}
      />
    </div>
  )
}
