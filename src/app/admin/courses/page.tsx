'use client'

/**
 * Admin: Course Management Dashboard
 * Story 3.10: Course Publishing & Versioning
 */

// Prevent static generation - requires admin authentication
export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  listCourses,
  deleteCourse,
  publishCourse,
  archiveCourse,
  unpublishCourse,
  restoreCourse,
  validateCourseForPublishing
} from '@/lib/db/courses'
import type { Course, CourseStatus, ValidationResult } from '@/types/course'
import {
  PublishValidationModal,
  PublishConfirmationModal,
  ArchiveConfirmationModal,
  UnpublishConfirmationModal,
  SoftDeleteConfirmationModal
} from '@/components/admin/CoursePublishModals'
import { AlertTriangle, Archive, CheckCircle, Edit, Eye, FileText, Globe, MoreHorizontal, RefreshCcw, Trash2 } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function AdminCoursesPage() {
  const router = useRouter()
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'draft' | 'published' | 'archived' | 'deleted'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [actionLoading, setActionLoading] = useState(false)

  // Modals state
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null)
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null)

  const [showPublishValidation, setShowPublishValidation] = useState(false)
  const [showPublishConfirmation, setShowPublishConfirmation] = useState(false)
  const [showArchiveConfirmation, setShowArchiveConfirmation] = useState(false)
  const [showUnpublishConfirmation, setShowUnpublishConfirmation] = useState(false)
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false)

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

  const handlePublishClick = async (course: Course) => {
    setSelectedCourse(course)
    const validation = await validateCourseForPublishing(course.id)
    setValidationResult(validation)

    if (validation.valid) {
      setShowPublishConfirmation(true)
    } else {
      setShowPublishValidation(true)
    }
  }

  const handlePublishConfirm = async () => {
    if (!selectedCourse) return
    setActionLoading(true)
    const { success, error } = await publishCourse(selectedCourse.id)
    setActionLoading(false)

    if (success) {
      setShowPublishConfirmation(false)
      loadCourses()
    } else {
      alert(`Failed to publish: ${error?.message}`)
    }
  }

  const handleArchiveClick = (course: Course) => {
    setSelectedCourse(course)
    setShowArchiveConfirmation(true)
  }

  const handleArchiveConfirm = async () => {
    if (!selectedCourse) return
    setActionLoading(true)
    const { success, error } = await archiveCourse(selectedCourse.id)
    setActionLoading(false)

    if (success) {
      setShowArchiveConfirmation(false)
      loadCourses()
    } else {
      alert(`Failed to archive: ${error?.message}`)
    }
  }

  const handleUnpublishClick = (course: Course) => {
    setSelectedCourse(course)
    setShowUnpublishConfirmation(true)
  }

  const handleUnpublishConfirm = async () => {
    if (!selectedCourse) return
    setActionLoading(true)
    const { success, error } = await unpublishCourse(selectedCourse.id)
    setActionLoading(false)

    if (success) {
      setShowUnpublishConfirmation(false)
      loadCourses()
    } else {
      alert(`Failed to unpublish: ${error?.message}`)
    }
  }

  const handleSoftDeleteClick = (course: Course) => {
    setSelectedCourse(course)
    setShowDeleteConfirmation(true)
  }

  const handleSoftDeleteConfirm = async () => {
    if (!selectedCourse) return
    setActionLoading(true)
    const { success, error } = await deleteCourse(selectedCourse.id)
    setActionLoading(false)

    if (success) {
      setShowDeleteConfirmation(false)
      loadCourses()
    } else {
      alert(`Failed to delete: ${error?.message}`)
    }
  }

  const handleRestore = async (course: Course) => {
    if (!confirm(`Are you sure you want to restore "${course.title}"?`)) return

    const { success, error } = await restoreCourse(course.id)
    if (success) {
      loadCourses()
    } else {
      alert(`Failed to restore: ${error?.message}`)
    }
  }

  const getStatusBadgeClass = (status: string) => {
    if (filter === 'deleted') return 'bg-red-100 text-red-800'
    switch (status) {
      case 'draft':
        return 'bg-gray-100 text-gray-800'
      case 'published':
        return 'bg-green-100 text-green-800'
      case 'archived':
        return 'bg-amber-100 text-amber-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="container mx-auto py-8 px-4 font-sans">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Course Management</h1>
          <p className="text-gray-500 mt-1">Manage, publish, and track your courses.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/admin/users">
            <Button variant="outline" size="sm">
              User Management
            </Button>
          </Link>
          <Button onClick={() => router.push('/admin/courses/new')} className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm">
            + New Course
          </Button>
        </div>
      </div>

      {/* Tabs & Filters */}
      <div className="mb-6 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <div className="flex bg-gray-100 p-1 rounded-lg self-start">
            {[
              { id: 'all', label: 'All Courses' },
              { id: 'draft', label: 'Draft' },
              { id: 'published', label: 'Published' },
              { id: 'archived', label: 'Archived' },
              { id: 'deleted', label: 'Deleted' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id as any)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${filter === tab.id
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-4 w-4 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>
        </div>
      </div>

      {/* Course List */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading courses...</p>
        </div>
      ) : courses.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-16 text-center">
            <div className="mx-auto h-12 w-12 text-gray-400 mb-4 bg-gray-50 rounded-full flex items-center justify-center">
              <FileText className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">No courses found</h3>
            <p className="text-gray-500 mt-1 mb-6">
              {filter === 'deleted'
                ? 'No deleted courses found.'
                : searchQuery
                  ? 'No courses match your search.'
                  : 'Get started by creating a new course.'}
            </p>
            {filter !== 'deleted' && !searchQuery && (
              <Button onClick={() => router.push('/admin/courses/new')}>
                Create Your First Course
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {courses.map((course) => (
            <Card key={course.id} className="group hover:shadow-md transition-shadow duration-200 border-gray-200">
              <CardContent className="p-5">
                <div className="flex gap-5 items-start">
                  {/* Thumbnail */}
                  <div className="w-32 h-20 rounded-md bg-gray-100 flex-shrink-0 overflow-hidden border border-gray-200 relative">
                    {course.thumbnail_url ? (
                      <img src={course.thumbnail_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300">
                        <FileText className="h-8 w-8" />
                      </div>
                    )}
                    {filter === 'deleted' && (
                      <div className="absolute inset-0 bg-red-900/10 flex items-center justify-center">
                        <span className="bg-red-100 text-red-800 text-[10px] uppercase font-bold px-2 py-0.5 rounded">Deleted</span>
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="text-lg font-semibold text-gray-900 truncate group-hover:text-indigo-600 transition-colors">
                        {course.title}
                      </h3>
                      {filter !== 'deleted' && (
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium uppercase tracking-wide ${getStatusBadgeClass(course.status)}`}>
                          {course.status}
                        </span>
                      )}
                    </div>

                    <div className="flex text-xs text-gray-500 space-x-4 mb-3">
                      <span>{(course as any).module_count || 0} modules</span>
                      <span className="text-gray-300">•</span>
                      <span>{(course as any).enrollment_count || 0} enrollments</span>
                      <span className="text-gray-300">•</span>
                      <span>Updated {new Date(course.updated_at).toLocaleDateString()}</span>
                    </div>

                    <div className="flex gap-2">
                      {/* Contextual Badges/Notes */}
                      {course.status === 'draft' && filter !== 'deleted' && (
                        <div className="text-xs text-amber-600 flex items-center gap-1">
                          <AlertTriangle className="h-3 w-3" />
                          Unpublished
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-center">
                    {filter === 'deleted' ? (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRestore(course)}
                          className="text-green-600 hover:text-green-700 hover:bg-green-50"
                        >
                          <RefreshCcw className="h-4 w-4 mr-1.5" /> Restore
                        </Button>
                      </>
                    ) : (
                      <>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem onClick={() => router.push(`/admin/courses/${course.id}/edit`)}>
                              <Edit className="mr-2 h-4 w-4" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => router.push(`/courses/${course.slug}`)}>
                              <Eye className="mr-2 h-4 w-4" /> Preview
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />

                            {course.status === 'draft' && (
                              <DropdownMenuItem onClick={() => handlePublishClick(course)}>
                                <Globe className="mr-2 h-4 w-4" /> Publish
                              </DropdownMenuItem>
                            )}

                            {course.status === 'published' && (
                              <>
                                <DropdownMenuItem onClick={() => handleUnpublishClick(course)}>
                                  <AlertTriangle className="mr-2 h-4 w-4" /> Unpublish
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleArchiveClick(course)}>
                                  <Archive className="mr-2 h-4 w-4" /> Archive
                                </DropdownMenuItem>
                              </>
                            )}

                            {course.status === 'archived' && (
                              <DropdownMenuItem onClick={() => handlePublishClick(course)}>
                                <Globe className="mr-2 h-4 w-4" /> Republish
                              </DropdownMenuItem>
                            )}

                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => handleSoftDeleteClick(course)}
                              className="text-red-600 focus:text-red-600 focus:bg-red-50"
                            >
                              <Trash2 className="mr-2 h-4 w-4" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>

                        <div className="hidden md:flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => router.push(`/admin/courses/${course.id}/edit`)}
                          >
                            Edit
                          </Button>

                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => router.push(`/courses/${course.slug}`)}
                          >
                            Preview
                          </Button>

                          {course.status === 'draft' ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handlePublishClick(course)}
                              className="border-indigo-200 text-indigo-600 hover:bg-indigo-50"
                            >
                              Publish
                            </Button>
                          ) : course.status === 'published' ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleUnpublishClick(course)}
                            >
                              Unpublish
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handlePublishClick(course)}
                            >
                              Republish
                            </Button>
                          )}

                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleSoftDeleteClick(course)}
                          >
                            Delete
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modals */}
      {selectedCourse && validationResult && (
        <PublishValidationModal
          isOpen={showPublishValidation}
          onClose={() => setShowPublishValidation(false)}
          course={selectedCourse}
          validation={validationResult}
          onEdit={() => router.push(`/admin/courses/${selectedCourse.id}/edit`)}
        />
      )}

      {selectedCourse && (
        <>
          <PublishConfirmationModal
            isOpen={showPublishConfirmation}
            onClose={() => setShowPublishConfirmation(false)}
            onConfirm={handlePublishConfirm}
            loading={actionLoading}
            course={selectedCourse}
          />

          <ArchiveConfirmationModal
            isOpen={showArchiveConfirmation}
            onClose={() => setShowArchiveConfirmation(false)}
            onConfirm={handleArchiveConfirm}
            loading={actionLoading}
            course={selectedCourse}
            activeEnrollments={(selectedCourse as any).enrollment_count}
          />

          <UnpublishConfirmationModal
            isOpen={showUnpublishConfirmation}
            onClose={() => setShowUnpublishConfirmation(false)}
            onConfirm={handleUnpublishConfirm}
            loading={actionLoading}
            course={selectedCourse}
            activeEnrollments={(selectedCourse as any).enrollment_count}
            onArchive={() => {
              setShowUnpublishConfirmation(false);
              setShowArchiveConfirmation(true);
            }}
          />

          <SoftDeleteConfirmationModal
            isOpen={showDeleteConfirmation}
            onClose={() => setShowDeleteConfirmation(false)}
            onConfirm={handleSoftDeleteConfirm}
            loading={actionLoading}
            course={selectedCourse}
            activeEnrollments={(selectedCourse as any).enrollment_count}
          />
        </>
      )}

    </div>
  )
}
