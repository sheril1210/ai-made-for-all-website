'use client'

/**
 * Course Creation Form Component
 * Story 3.2: Admin Course Creation Interface
 */

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { generateSlug, isSlugUnique } from '@/lib/db/courses'
import { uploadImage, validateFile } from '@/lib/storage/upload'
import { RichTextEditor } from '@/components/ui/RichTextEditor'
import { RefreshCw, Upload, X, CheckCircle2, LayoutDashboard, ChevronDown, Globe, MapPin } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { CreateCourseInput, DreyfusStage, CourseStatus } from '@/types/course'
import { useRouter } from 'next/navigation'

interface CourseFormProps {
  initialData?: any
  onSubmit: (data: CreateCourseInput) => Promise<void>
  onCancel: () => void
  isSubmitting?: boolean
  submitLabel?: string
}

export function CourseForm({ initialData, onSubmit, onCancel, isSubmitting, submitLabel }: CourseFormProps) {
  const router = useRouter()
  const [title, setTitle] = useState(initialData?.title || '')
  const [slug, setSlug] = useState(initialData?.slug || '')
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(!!initialData?.slug)
  const [slugError, setSlugError] = useState<string | null>(null)
  const [shortDescription, setShortDescription] = useState(initialData?.short_description || '')
  const [description, setDescription] = useState(initialData?.description || '')
  const [dreyfusStage, setDreyfusStage] = useState<DreyfusStage>(initialData?.dreyfus_stage || 'beginner')
  const [status, setStatus] = useState<CourseStatus>(initialData?.status || 'draft')
  const [ageGroup, setAgeGroup] = useState<string[]>(initialData?.age_group || [])
  const [region, setRegion] = useState<string[]>(initialData?.region || ['Global'])

  // Thumbnail state
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null)
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(initialData?.thumbnail_url || null)
  const [isUploadingThumbnail, setIsUploadingThumbnail] = useState(false)
  const [thumbnailError, setThumbnailError] = useState<string | null>(null)

  const thumbnailInputRef = useRef<HTMLInputElement>(null)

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
      if (slug && (!initialData || slug !== initialData.slug)) {
        const isUnique = await isSlugUnique(slug)
        setSlugError(isUnique ? null : 'This slug is already taken')
      }
    }
    const timeoutId = setTimeout(checkSlug, 500)
    return () => clearTimeout(timeoutId)
  }, [slug, initialData])

  // Sync state with initialData if it changes
  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '')
      setSlug(initialData.slug || '')
      setShortDescription(initialData.short_description || '')
      setDescription(initialData.description || '')
      setDreyfusStage(initialData.dreyfus_stage || 'beginner')
      setStatus(initialData.status || 'draft')
      setAgeGroup(initialData.age_group || [])
      setRegion(initialData.region || [])
      setThumbnailPreview(initialData.thumbnail_url || null)
      setThumbnailFile(null)
    }
  }, [initialData])

  const handleShortDescriptionChange = (value: string) => {
    setShortDescription(value.slice(0, 150))
  }

  const handleSlugChange = (value: string) => {
    setSlugManuallyEdited(true)
    setSlug(value)
  }

  const regenerateSlug = () => {
    setSlugManuallyEdited(false)
    setSlug(generateSlug(title))
  }

  const handleThumbnailSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const validation = validateFile(file, 'course-thumbnails')
    if (!validation.valid) {
      setThumbnailError(validation.error || 'Invalid file')
      return
    }

    setThumbnailFile(file)
    setThumbnailError(null)

    // Create preview
    const reader = new FileReader()
    reader.onloadend = () => {
      setThumbnailPreview(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleRemoveThumbnail = () => {
    setThumbnailFile(null)
    setThumbnailPreview(null)
    if (thumbnailInputRef.current) thumbnailInputRef.current.value = ''
  }

  const handleSubmit = async (e: React.FormEvent, forcedStatus?: CourseStatus) => {
    e.preventDefault()

    if (slugError) return

    setIsUploadingThumbnail(true)
    let finalThumbnailUrl = initialData?.thumbnail_url || null

    if (thumbnailFile) {
      const uploadResult = await uploadImage(thumbnailFile, 'course-thumbnails')
      if (uploadResult.success) {
        finalThumbnailUrl = uploadResult.url
      } else {
        setThumbnailError(uploadResult.error || 'Failed to upload thumbnail')
        setIsUploadingThumbnail(false)
        return
      }
    } else if (thumbnailPreview === null) {
      finalThumbnailUrl = null
    }

    const formData: CreateCourseInput = {
      title,
      slug,
      description,
      short_description: shortDescription,
      dreyfus_stage: dreyfusStage,
      status: forcedStatus || status,
      thumbnail_url: finalThumbnailUrl,
      age_group: ageGroup,
      region: region,
    }

    if (initialData?.id) {
      await onSubmit({ ...formData, id: initialData.id } as any)
    } else {
      await onSubmit(formData)
    }
    setIsUploadingThumbnail(false)
  }

  const isValid = title.trim() && slug.trim() && !slugError && description.trim() && shortDescription.trim()

  return (
    <form className="max-w-5xl mx-auto space-y-8 pb-24 px-4 sm:px-6">
      <div className="bg-white/50 backdrop-blur-sm border rounded-2xl shadow-sm overflow-hidden border-slate-200">
        <div className="bg-slate-50 border-b border-slate-200 px-8 py-6">
          <nav className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2" aria-label="Breadcrumb">
            Admin / Courses / <span className="text-indigo-600">{initialData ? 'Edit Course' : 'New Course'}</span>
          </nav>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase italic">
            {initialData ? 'Edit' : 'Create'} <span className="text-indigo-600">{initialData ? 'Course Details' : 'New Course'}</span>
          </h1>
        </div>

        <div className="p-8 space-y-12">
          {/* Basic Information Section */}
          <section className="space-y-8">
            <div className="space-y-2">
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-900 flex items-center gap-3">
                Basic Information
                <div className="flex-1 h-px bg-slate-100"></div>
              </h3>
              <p className="text-xs text-slate-500 font-medium tracking-tight">Essential course details for the catalog.</p>
            </div>

            <div className="grid gap-8">
              <div className="space-y-3">
                <Label htmlFor="title" className="text-xs font-black uppercase tracking-widest text-slate-700">
                  Course Title <span className="text-indigo-600">*</span>
                </Label>
                <Input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Introduction to AI Fundamentals"
                  required
                  className="h-12 border-slate-200 focus:ring-4 focus:ring-indigo-500/10 rounded-xl font-bold bg-white"
                />
                <div className="flex items-start gap-2 text-xs text-slate-400 font-medium italic bg-slate-50/50 p-2 rounded-lg border border-slate-100">
                  <RefreshCw size={12} className="mt-0.5 text-slate-300" />
                  <span>[i] This will be the main title displayed to students in search results and catalogs.</span>
                </div>
              </div>

              <div className="space-y-3">
                <Label htmlFor="slug" className="text-xs font-black uppercase tracking-widest text-slate-700">
                  URL Slug <span className="text-indigo-600">*</span>
                </Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      id="slug"
                      type="text"
                      value={slug}
                      onChange={(e) => handleSlugChange(e.target.value)}
                      placeholder="intro-to-ai-fundamentals"
                      required
                      className={`h-12 border-slate-200 focus:ring-4 focus:ring-indigo-500/10 rounded-xl font-bold bg-white pr-10 ${slugError ? 'border-red-500 bg-red-50/30' : ''}`}
                    />
                    {slug && !slugError && (
                      <CheckCircle2 size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-500" />
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={regenerateSlug}
                    className="h-12 w-12 p-0 flex items-center justify-center border-slate-200 hover:border-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                    title="Regenerate slug"
                    aria-label="Regenerate slug from title"
                  >
                    <RefreshCw size={18} className="text-slate-500 group-hover:text-indigo-600" />
                  </Button>
                </div>
                {slugError && <p className="text-xs text-red-500 font-black uppercase tracking-widest px-2">{slugError}</p>}

                <div className="bg-indigo-50/30 border border-indigo-100 p-4 rounded-xl space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="p-1 bg-indigo-100 rounded text-indigo-600">
                      <LayoutDashboard size={12} />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-700">URL Preview</span>
                  </div>
                  <p className="text-xs font-bold text-slate-600 break-all">
                    /courses/<span className="text-indigo-600">{slug || 'your-slug'}</span>
                  </p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Auto-generated from title. Edit to customize URL.</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center px-1">
                  <Label htmlFor="short-description" className="text-xs font-black uppercase tracking-widest text-slate-700">
                    Short Description <span className="text-indigo-600">*</span>
                  </Label>
                  <span className={`text-[10px] font-black uppercase tracking-widest ${shortDescription.length > 140 ? 'text-orange-600' : 'text-slate-400'}`}>
                    {shortDescription.length} / 150
                  </span>
                </div>
                <textarea
                  id="short-description"
                  value={shortDescription}
                  onChange={(e) => handleShortDescriptionChange(e.target.value)}
                  placeholder="Provide a concise summary of the course for catalog cards..."
                  className="w-full h-24 p-4 border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all resize-none font-medium text-sm bg-white"
                  required
                />
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest px-1">[i] Shown in course catalog cards</p>
              </div>

              <div className="space-y-3">
                <Label htmlFor="description" className="text-xs font-black uppercase tracking-widest text-slate-700">
                  Full Description <span className="text-indigo-600">*</span>
                </Label>
                <div className="rounded-xl overflow-hidden border border-slate-200 bg-white">
                  <RichTextEditor
                    value={description}
                    onChange={setDescription}
                    placeholder="Describe the course content in detail, including learning objectives, prerequisites, etc."
                    minHeight="300px"
                  />
                </div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest px-1">[i] Rich text editor for detailed course information</p>
              </div>


            </div>
          </section>

          <div className="h-px bg-slate-100"></div>

          {/* Thumbnail Section */}
          <section className="space-y-8">
            <div className="space-y-2">
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-900 flex items-center gap-3">
                Course Thumbnail
                <div className="flex-1 h-px bg-slate-100"></div>
              </h3>
              <p className="text-xs text-slate-500 font-medium tracking-tight">Main cover image for the course catalog.</p>
            </div>

            <div className="flex flex-col md:flex-row gap-8 items-start">
              <div className="w-full md:w-80 aspect-video bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden relative group transition-colors hover:border-indigo-300">
                {thumbnailPreview ? (
                  <>
                    <img src={thumbnailPreview} alt="Thumbnail preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={handleRemoveThumbnail}
                      className="absolute top-3 right-3 p-2 bg-slate-900/80 text-white rounded-xl backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-rose-600"
                    >
                      <X size={16} />
                    </button>
                  </>
                ) : (
                  <div className="text-center p-6 space-y-4">
                    <div className="w-16 h-16 bg-white border border-slate-100 rounded-2xl flex items-center justify-center mx-auto text-slate-300 shadow-sm shadow-slate-200/50">
                      <Upload size={24} />
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-slate-400 font-black uppercase tracking-widest">No Selection</p>
                      <p className="text-[10px] text-slate-300 font-bold">1200 x 630 RECOMMENDED</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-6">
                <input
                  ref={thumbnailInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleThumbnailSelect}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => thumbnailInputRef.current?.click()}
                  className="h-12 border-slate-200 hover:border-indigo-600 hover:bg-indigo-50 px-8 rounded-xl transition-all font-bold text-slate-700"
                >
                  <Upload size={16} className="mr-2" />
                  Choose File
                </Button>

                <div className="bg-slate-50 border border-slate-100 p-6 rounded-2xl space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Technical Specs</span>
                  </div>
                  <ul className="text-[10px] text-slate-400 space-y-2 font-black uppercase tracking-widest">
                    <li className="flex items-center gap-2">
                      <div className="w-1 h-1 bg-indigo-500 rounded-full" />
                      Max size: 5MB
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-1 h-1 bg-indigo-500 rounded-full" />
                      Formats: JPG, PNG, WebP
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-1 h-1 bg-indigo-500 rounded-full" />
                      Aspect Ratio: 16:9
                    </li>
                  </ul>
                </div>
                {thumbnailError && <p className="text-xs text-rose-500 font-black uppercase tracking-widest px-2">{thumbnailError}</p>}
              </div>
            </div>
          </section>

        </div>

        <div className="bg-slate-900 p-8 flex flex-wrap gap-4 items-center justify-between">
          <div className="flex gap-4 flex-1 md:flex-none">
            <Button
              type="submit"
              onClick={(e) => handleSubmit(e, status)}
              disabled={!isValid || isSubmitting || isUploadingThumbnail}
              className="h-14 px-10 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest rounded-xl shadow-xl shadow-indigo-500/20 disabled:bg-slate-700 disabled:shadow-none transition-all order-1 flex-1 md:flex-none border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1"
              aria-busy={isSubmitting || isUploadingThumbnail}
            >
              {isSubmitting || isUploadingThumbnail ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Processing
                </div>
              ) : submitLabel || 'Create Course'}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={(e) => handleSubmit(e, 'draft')}
              disabled={!isValid || isSubmitting || isUploadingThumbnail}
              className="h-14 px-10 border-2 border-white/10 hover:border-indigo-400 hover:text-indigo-400 bg-white/5 text-slate-300 font-black uppercase tracking-widest rounded-xl transition-all order-2 flex-1 md:flex-none"
            >
              Save as Draft
            </Button>
          </div>

          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            disabled={isSubmitting || isUploadingThumbnail}
            className="h-14 px-8 text-slate-500 hover:text-white hover:bg-white/5 font-black uppercase tracking-widest rounded-xl transition-all order-3 flex-1 md:flex-none"
          >
            Cancel
          </Button>
        </div>
      </div>
    </form>
  )
}
