'use client'

/**
 * Course Creation Form Component
 * Story 3.2: Admin Course Creation Interface
 */

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { generateSlug, isSlugUnique } from '@/lib/db/courses'
import type { CreateCourseInput, DreyfusStage, CourseStatus } from '@/types/course'

interface CourseFormProps {
  onSubmit: (data: CreateCourseInput) => Promise<void>
  onCancel: () => void
  isSubmitting?: boolean
}

export function CourseForm({ onSubmit, onCancel, isSubmitting }: CourseFormProps) {
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false)
  const [slugError, setSlugError] = useState<string | null>(null)
  const [shortDescription, setShortDescription] = useState('')
  const [description, setDescription] = useState('')
  const [dreyfusStage, setDreyfusStage] = useState<DreyfusStage>('beginner')
  const [status, setStatus] = useState<CourseStatus>('draft')
  const [charCount, setCharCount] = useState(0)

  // Auto-generate slug from title
  useEffect(() => {
    if (!slugManuallyEdited && title) {
      const generatedSlug = generateSlug(title)
      setSlug(generatedSlug)
    }
  }, [title, slugManuallyEdited])

  // Validate slug uniqueness
  useEffect(() => {
    const checkSlug = async () => {
      if (slug) {
        const isUnique = await isSlugUnique(slug)
        setSlugError(isUnique ? null : 'This slug is already taken')
      }
    }
    const timeoutId = setTimeout(checkSlug, 500)
    return () => clearTimeout(timeoutId)
  }, [slug])

  const handleShortDescriptionChange = (value: string) => {
    if (value.length <= 150) {
      setShortDescription(value)
      setCharCount(value.length)
    }
  }

  const handleSlugChange = (value: string) => {
    setSlugManuallyEdited(true)
    setSlug(value)
  }

  const regenerateSlug = () => {
    setSlugManuallyEdited(false)
    setSlug(generateSlug(title))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (slugError) {
      return
    }

    const formData: CreateCourseInput = {
      title,
      slug,
      description,
      short_description: shortDescription,
      dreyfus_stage: dreyfusStage,
      status,
    }

    await onSubmit(formData)
  }

  const isValid = title.trim() && slug.trim() && !slugError

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Create New Course</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">
                Course Title <span className="text-red-500">*</span>
              </Label>
              <Input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Introduction to AI Fundamentals"
                required
                aria-describedby="title-help"
              />
              <p id="title-help" className="text-sm text-gray-500">
                This will be the main title displayed to students
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">
                URL Slug <span className="text-red-500">*</span>
              </Label>
              <div className="flex gap-2">
                <Input
                  id="slug"
                  type="text"
                  value={slug}
                  onChange={(e) => handleSlugChange(e.target.value)}
                  placeholder="intro-to-ai-fundamentals"
                  required
                  aria-describedby="slug-help"
                  className={slugError ? 'border-red-500' : ''}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={regenerateSlug}
                  disabled={!title}
                  aria-label="Regenerate slug from title"
                >
                  ↻
                </Button>
              </div>
              {slugError && (
                <p className="text-sm text-red-500">{slugError}</p>
              )}
              <p id="slug-help" className="text-sm text-gray-500">
                Auto-generated from title. Edit to customize URL.
                <br />
                Preview: /courses/{slug || 'your-slug'}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="short-description">
                Short Description <span className="text-red-500">*</span>
              </Label>
              <textarea
                id="short-description"
                value={shortDescription}
                onChange={(e) => handleShortDescriptionChange(e.target.value)}
                placeholder="Learn the essential basics of artificial intelligence and discover how AI is shaping our world."
                className="w-full px-3 py-2 border rounded-md min-h-[80px] focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-describedby="short-description-help"
              />
              <div className="flex justify-between text-sm text-gray-500">
                <p id="short-description-help">Shown in course catalog cards</p>
                <p>{charCount} / 150 characters</p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">
                Full Description <span className="text-red-500">*</span>
              </Label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="This comprehensive introduction to artificial intelligence will guide you through fundamental concepts, real-world applications, and hands-on exercises..."
                className="w-full px-3 py-2 border rounded-md min-h-[200px] focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-describedby="description-help"
              />
              <p id="description-help" className="text-sm text-gray-500">
                Rich text editor for detailed course information
              </p>
            </div>
          </div>

          {/* Course Metadata */}
          <div className="space-y-4 pt-4 border-t">
            <div className="space-y-2">
              <Label htmlFor="dreyfus-stage">
                Dreyfus Stage <span className="text-red-500">*</span>
              </Label>
              <select
                id="dreyfus-stage"
                value={dreyfusStage}
                onChange={(e) => setDreyfusStage(e.target.value as DreyfusStage)}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="competent">Competent</option>
                <option value="proficient">Proficient</option>
                <option value="expert">Expert</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">
                Course Status <span className="text-red-500">*</span>
              </Label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as CourseStatus)}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
              <p className="text-sm text-gray-500">
                Draft courses are only visible to admins
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4">
            <Button
              type="submit"
              disabled={!isValid || isSubmitting}
              className="flex-1"
            >
              {isSubmitting ? 'Creating...' : 'Create Course'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  )
}
