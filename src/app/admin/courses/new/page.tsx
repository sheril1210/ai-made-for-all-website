'use client'

/**
 * Admin: Create New Course Page
 * Story 3.2: Admin Course Creation Interface
 */

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CourseForm } from '@/components/admin/CourseForm'
import { createCourse } from '@/lib/db/courses'
import type { CreateCourseInput } from '@/types/course'

export default function NewCoursePage() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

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
        // Success - redirect to course edit page
        router.push(`/admin/courses/${course.id}/edit`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create course')
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    router.push('/admin/courses')
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Create New Course</h1>
        <p className="text-gray-600 mt-2">
          Admin / Courses / New Course
        </p>
      </div>

      {error && (
        <div
          className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6"
          role="alert"
        >
          <strong className="font-bold">Error: </strong>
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
