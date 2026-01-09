/**
 * Module Creation & Organization Component
 * Epic 3: Story 3.4
 *
 * Allows administrators to:
 * - Create modules with title, slug, description, content type, duration
 * - Reorder modules via drag-and-drop
 * - Edit and delete modules
 * - Soft delete with sequence recalculation
 */

'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { Module, ContentType, CreateModuleInput } from '@/types/course'
import {
  getModulesByCourseId,
  createModule,
  updateModule,
  deleteModule,
  reorderModules,
} from '@/lib/db/modules'
import { generateSlug } from '@/lib/db/courses'

interface ModuleManagerProps {
  courseId: string
}

export function ModuleManager({ courseId }: ModuleManagerProps) {
  const [modules, setModules] = useState<Module[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingModule, setEditingModule] = useState<Module | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<Module | null>(null)
  const [draggedModule, setDraggedModule] = useState<Module | null>(null)

  useEffect(() => {
    loadModules()
  }, [courseId])

  const loadModules = async () => {
    setIsLoading(true)
    const { data } = await getModulesByCourseId(courseId)
    setModules(data)
    setIsLoading(false)
  }

  const handleAddModule = () => {
    setEditingModule(null)
    setShowAddModal(true)
  }

  const handleEditModule = (module: Module) => {
    setEditingModule(module)
    setShowAddModal(true)
  }

  const handleSaveModule = async (moduleData: CreateModuleInput) => {
    try {
      if (editingModule) {
        await updateModule({ ...moduleData, id: editingModule.id })
      } else {
        await createModule(moduleData)
      }
      setShowAddModal(false)
      setEditingModule(null)
      await loadModules()
    } catch (error) {
      console.error('Failed to save module:', error)
    }
  }

  const handleDeleteModule = async (module: Module) => {
    setDeleteConfirm(module)
  }

  const confirmDelete = async () => {
    if (!deleteConfirm) return

    try {
      await deleteModule(deleteConfirm.id, courseId)
      setDeleteConfirm(null)
      await loadModules()
    } catch (error) {
      console.error('Failed to delete module:', error)
    }
  }

  const handleDragStart = (module: Module) => {
    setDraggedModule(module)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = async (targetModule: Module) => {
    if (!draggedModule || draggedModule.id === targetModule.id) return

    const draggedIndex = modules.findIndex((m) => m.id === draggedModule.id)
    const targetIndex = modules.findIndex((m) => m.id === targetModule.id)

    const newModules = [...modules]
    newModules.splice(draggedIndex, 1)
    newModules.splice(targetIndex, 0, draggedModule)

    // Update sequences - reorderModules expects just the module IDs in order
    const moduleIds = newModules.map((m) => m.id)

    setModules(newModules)
    await reorderModules(courseId, moduleIds)
    setDraggedModule(null)
  }

  const getTotalDuration = () => {
    return modules.reduce((sum, m) => sum + (m.estimated_duration || 0), 0)
  }

  if (isLoading) {
    return (
      <div className="flex justify-center p-8">
        <div className="text-gray-500">Loading modules...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Course Modules</h2>
          <p className="text-sm text-gray-500">
            Drag to reorder • Click to edit
          </p>
        </div>
        <Button onClick={handleAddModule}>+ Add Module</Button>
      </div>

      {/* Module List */}
      {modules.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-gray-500">No modules yet. Add your first module to get started.</p>
          <Button className="mt-4" onClick={handleAddModule}>
            Add First Module
          </Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {modules.map((module) => (
            <Card
              key={module.id}
              draggable
              onDragStart={() => handleDragStart(module)}
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(module)}
              className={`p-4 cursor-move hover:shadow-md transition-shadow ${
                draggedModule?.id === module.id ? 'opacity-50' : ''
              }`}
            >
              <div className="flex items-start gap-4">
                {/* Drag Handle */}
                <div className="flex-shrink-0 pt-1">
                  <svg
                    className="h-6 w-6 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 8h16M4 16h16"
                    />
                  </svg>
                </div>

                {/* Module Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-500">
                      {module.sequence}.
                    </span>
                    <h3 className="font-semibold text-lg">{module.title}</h3>
                  </div>
                  <div className="mt-1 flex items-center gap-4 text-sm text-gray-500">
                    <span>Type: {module.content_type}</span>
                    <span>•</span>
                    <span>Duration: {module.estimated_duration || 0} min</span>
                    <span>•</span>
                    <span>Slug: {module.slug}</span>
                  </div>
                  {module.description && (
                    <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                      {module.description}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex-shrink-0 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEditModule(module)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteModule(module)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Summary */}
      {modules.length > 0 && (
        <Card className="p-4 bg-blue-50">
          <p className="text-sm text-blue-700">
            Total Duration: {getTotalDuration()} minutes • {modules.length}{' '}
            module{modules.length !== 1 ? 's' : ''}
          </p>
        </Card>
      )}

      {/* Add/Edit Modal */}
      {showAddModal && (
        <ModuleFormModal
          courseId={courseId}
          module={editingModule}
          onSave={handleSaveModule}
          onCancel={() => {
            setShowAddModal(false)
            setEditingModule(null)
          }}
        />
      )}

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <DeleteConfirmModal
          module={deleteConfirm}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteConfirm(null)}
        />
      )}
    </div>
  )
}

interface ModuleFormModalProps {
  courseId: string
  module: Module | null
  onSave: (moduleData: CreateModuleInput) => void
  onCancel: () => void
}

function ModuleFormModal({
  courseId,
  module,
  onSave,
  onCancel,
}: ModuleFormModalProps) {
  const [title, setTitle] = useState(module?.title || '')
  const [slug, setSlug] = useState(module?.slug || '')
  const [description, setDescription] = useState(module?.description || '')
  const [contentType, setContentType] = useState<ContentType>(
    module?.content_type || 'video'
  )
  const [estimatedDuration, setEstimatedDuration] = useState(
    module?.estimated_duration?.toString() || ''
  )
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleTitleChange = (value: string) => {
    setTitle(value)
    if (!module) {
      // Auto-generate slug for new modules
      setSlug(generateSlug(value))
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const newErrors: Record<string, string> = {}

    if (!title.trim()) {
      newErrors.title = 'Title is required'
    }

    if (!slug.trim()) {
      newErrors.slug = 'Slug is required'
    }

    if (estimatedDuration && isNaN(Number(estimatedDuration))) {
      newErrors.duration = 'Duration must be a number'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    onSave({
      course_id: courseId,
      title,
      slug,
      description: description || undefined,
      content_type: contentType,
      estimated_duration: estimatedDuration
        ? Number(estimatedDuration)
        : undefined,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">
              {module ? 'Edit Module' : 'Add New Module'}
            </h2>
            <button
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-600"
              aria-label="Close"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Title */}
            <div>
              <Label htmlFor="module-title">
                Module Title <span className="text-red-500">*</span>
              </Label>
              <Input
                id="module-title"
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g., Understanding Machine Learning Basics"
                className="mt-1"
                required
              />
              {errors.title && (
                <p className="mt-1 text-sm text-red-600">{errors.title}</p>
              )}
            </div>

            {/* Slug */}
            <div>
              <Label htmlFor="module-slug">
                Slug (URL-friendly identifier) <span className="text-red-500">*</span>
              </Label>
              <Input
                id="module-slug"
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="ml-basics"
                className="mt-1"
                required
              />
              <p className="mt-1 text-sm text-gray-500">
                Auto-generated from title. Must be unique within course.
              </p>
              {errors.slug && (
                <p className="mt-1 text-sm text-red-600">{errors.slug}</p>
              )}
            </div>

            {/* Content Type */}
            <div>
              <Label htmlFor="content-type">
                Content Type <span className="text-red-500">*</span>
              </Label>
              <select
                id="content-type"
                value={contentType}
                onChange={(e) => setContentType(e.target.value as ContentType)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                required
              >
                <option value="video">Video</option>
                <option value="text">Text</option>
                <option value="mixed">Mixed (Video + Text)</option>
              </select>
            </div>

            {/* Duration */}
            <div>
              <Label htmlFor="estimated-duration">
                Estimated Duration (minutes) <span className="text-red-500">*</span>
              </Label>
              <Input
                id="estimated-duration"
                type="number"
                value={estimatedDuration}
                onChange={(e) => setEstimatedDuration(e.target.value)}
                placeholder="25"
                min="1"
                className="mt-1"
                required
              />
              {errors.duration && (
                <p className="mt-1 text-sm text-red-600">{errors.duration}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <Label htmlFor="module-description">Description</Label>
              <textarea
                id="module-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Learn the fundamental concepts of machine learning..."
                rows={4}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
              <Button type="submit">
                {module ? 'Update Module' : 'Create Module'}
              </Button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  )
}

interface DeleteConfirmModalProps {
  module: Module
  onConfirm: () => void
  onCancel: () => void
}

function DeleteConfirmModal({
  module,
  onConfirm,
  onCancel,
}: DeleteConfirmModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <Card className="w-full max-w-md">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-shrink-0">
              <svg
                className="h-6 w-6 text-red-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-bold">Delete Module?</h2>
          </div>

          <div className="mb-6 space-y-2">
            <p>Are you sure you want to delete this module?</p>
            <div className="rounded-md bg-gray-100 p-3">
              <p className="font-medium">{module.title}</p>
              <p className="text-sm text-gray-600">
                Duration: {module.estimated_duration} minutes
              </p>
            </div>
            <div className="space-y-1 text-sm text-gray-600">
              <p>⚠ This will soft-delete the module (deleted_at = now())</p>
              <p>⚠ Module sequences will be automatically recalculated</p>
              <p>⚠ Student progress data will be retained</p>
            </div>
            <p className="text-sm text-blue-600">
              The module can be restored from the Deleted tab if needed
            </p>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button onClick={onConfirm} className="bg-red-600 hover:bg-red-700">
              Delete Module
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
