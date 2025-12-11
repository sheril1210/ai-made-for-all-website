'use client'

/**
 * Admin: Course Management Dashboard
 * Story 3.10: Course Publishing & Versioning
 */

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { listCourses } from '@/lib/db/courses'
import type { Course } from '@/types/course'

export default function AdminCoursesPage() {
  const router = useRouter()
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'draft' | 'published' | 'archived'>('all')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    loadCourses()
  }, [filter, searchQuery])

  const loadCourses = async () => {
    setLoading(true)
    const { data } = await listCourses({
      status: filter === 'all' ? undefined : filter,
      search: searchQuery || undefined,
    })
    setCourses(data)
    setLoading(false)
  }

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'draft':
        return 'bg-gray-200 text-gray-800'
      case 'published':
        return 'bg-green-200 text-green-800'
      case 'archived':
        return 'bg-yellow-200 text-yellow-800'
      default:
        return 'bg-gray-200 text-gray-800'
    }
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Course Management</h1>
        <Button onClick={() => router.push('/admin/courses/new')}>
          + New Course
        </Button>
      </div>

      {/* Filters */}
      <div className="mb-6 space-y-4">
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded ${
              filter === 'all'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-700'
            }`}
          >
            All Courses
          </button>
          <button
            onClick={() => setFilter('draft')}
            className={`px-4 py-2 rounded ${
              filter === 'draft'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-700'
            }`}
          >
            Draft
          </button>
          <button
            onClick={() => setFilter('published')}
            className={`px-4 py-2 rounded ${
              filter === 'published'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-700'
            }`}
          >
            Published
          </button>
          <button
            onClick={() => setFilter('archived')}
            className={`px-4 py-2 rounded ${
              filter === 'archived'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-700'
            }`}
          >
            Archived
          </button>
        </div>

        <input
          type="text"
          placeholder="Search courses..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Course List */}
      {loading ? (
        <div className="text-center py-8">Loading courses...</div>
      ) : courses.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-gray-500">No courses found</p>
            <Button
              onClick={() => router.push('/admin/courses/new')}
              className="mt-4"
            >
              Create Your First Course
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {courses.map((course) => (
            <Card key={course.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold">{course.title}</h3>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium uppercase ${getStatusBadgeClass(
                          course.status
                        )}`}
                      >
                        {course.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">
                      {course.short_description || 'No description'}
                    </p>
                    <div className="flex gap-4 text-sm text-gray-500">
                      <span>
                        Last edited:{' '}
                        {new Date(course.updated_at).toLocaleDateString()}
                      </span>
                      {course.published_at && (
                        <span>
                          Published:{' '}
                          {new Date(course.published_at).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        router.push(`/admin/courses/${course.id}/edit`)
                      }
                    >
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push(`/courses/${course.slug}`)}
                    >
                      Preview
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
