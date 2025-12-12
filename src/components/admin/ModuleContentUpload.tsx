/**
 * Module Content Upload Component
 * Epic 3: Story 3.5 - Content Upload to Supabase Storage
 *
 * Allows administrators to:
 * - Upload primary video content with progress tracking
 * - Add/edit text content with rich text editor
 * - Upload supplementary files (PDFs, docs)
 * - Manage uploaded files
 */

'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import type { Module, ModuleFile } from '@/types/course'
import {
  uploadVideo,
  uploadDocument,
  validateFile,
  formatFileSize,
  deleteFile,
} from '@/lib/storage/upload'
import { updateModule } from '@/lib/db/modules'
import {
  getModuleFiles,
  addModuleFile,
  deleteModuleFile,
} from '@/lib/db/module-files'

interface ModuleContentUploadProps {
  module: Module
  onUpdate: () => void
}

export function ModuleContentUpload({
  module,
  onUpdate,
}: ModuleContentUploadProps) {
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [videoUploadProgress, setVideoUploadProgress] = useState(0)
  const [videoError, setVideoError] = useState<string | null>(null)
  const [isUploadingVideo, setIsUploadingVideo] = useState(false)
  const [textContent, setTextContent] = useState('')
  const [supplementaryFiles, setSupplementaryFiles] = useState<ModuleFile[]>([])
  const [isLoadingFiles, setIsLoadingFiles] = useState(false)
  const videoInputRef = useRef<HTMLInputElement>(null)
  const docInputRef = useRef<HTMLInputElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    loadSupplementaryFiles()
  }, [module.id])

  const loadSupplementaryFiles = async () => {
    setIsLoadingFiles(true)
    const { data } = await getModuleFiles(module.id)
    setSupplementaryFiles(data)
    setIsLoadingFiles(false)
  }

  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file
    const validation = validateFile(file, 'course-videos')
    if (!validation.valid) {
      setVideoError(validation.error || 'Invalid file')
      return
    }

    setVideoFile(file)
    setVideoError(null)
  }

  const handleVideoUpload = async () => {
    if (!videoFile) return

    setIsUploadingVideo(true)
    setVideoError(null)
    abortControllerRef.current = new AbortController()

    try {
      const result = await uploadVideo(
        videoFile,
        (progress) => setVideoUploadProgress(progress),
        abortControllerRef.current.signal
      )

      if (!result.success) {
        setVideoError(result.error || 'Upload failed')
        return
      }

      // Update module with video URL
      await updateModule({
        id: module.id,
        content_url: result.url,
      })

      setVideoFile(null)
      setVideoUploadProgress(0)
      onUpdate()
    } catch (error) {
      setVideoError(
        error instanceof Error ? error.message : 'Upload failed'
      )
    } finally {
      setIsUploadingVideo(false)
      abortControllerRef.current = null
    }
  }

  const handleCancelUpload = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      setIsUploadingVideo(false)
      setVideoFile(null)
      setVideoUploadProgress(0)
    }
  }

  const handleReplaceVideo = () => {
    videoInputRef.current?.click()
  }

  const handleDocumentSelect = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || [])

    for (const file of files) {
      // Validate file
      const validation = validateFile(file, 'course-documents')
      if (!validation.valid) {
        alert(validation.error)
        continue
      }

      // Upload file
      const result = await uploadDocument(file)

      if (!result.success) {
        alert(result.error || 'Upload failed')
        continue
      }

      // Add to module_files
      await addModuleFile({
        module_id: module.id,
        file_name: file.name,
        file_url: result.url || '',
        file_size: file.size,
        file_type: file.type,
      })
    }

    // Reload files
    await loadSupplementaryFiles()

    // Reset input
    if (docInputRef.current) {
      docInputRef.current.value = ''
    }
  }

  const handleDeleteFile = async (fileId: string, fileUrl: string) => {
    if (!confirm('Are you sure you want to delete this file?')) return

    // Delete from database
    await deleteModuleFile(fileId)

    // Delete from storage
    await deleteFile('course-documents', fileUrl)

    // Reload files
    await loadSupplementaryFiles()
  }

  return (
    <div className="space-y-6">
      {/* Primary Video Content */}
      <Card className="p-6">
        <div className="space-y-4">
          <div>
            <Label className="text-base font-semibold">
              Primary Video Content
            </Label>
            <p className="mt-1 text-sm text-gray-500">
              Upload the main video for this module
            </p>
          </div>

          {/* Current Video */}
          {module.content_url && !videoFile && (
            <div className="rounded-lg border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Video uploaded</p>
                  <p className="text-sm text-gray-500">
                    Storage: {module.content_url}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleReplaceVideo}
                >
                  Replace
                </Button>
              </div>
            </div>
          )}

          {/* Upload Zone */}
          {!module.content_url && !videoFile && !isUploadingVideo && (
            <div
              className="rounded-lg border-2 border-dashed border-gray-300 p-12 text-center hover:border-gray-400 cursor-pointer"
              onClick={() => videoInputRef.current?.click()}
            >
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
              <p className="mt-2 text-sm text-gray-600">
                Drag video file here or click to browse
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Supported: MP4, MOV, AVI • Max: 500 MB
              </p>
            </div>
          )}

          {/* Selected File */}
          {videoFile && !isUploadingVideo && (
            <div className="rounded-lg border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{videoFile.name}</p>
                  <p className="text-sm text-gray-500">
                    {formatFileSize(videoFile.size)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setVideoFile(null)}
                  >
                    Cancel
                  </Button>
                  <Button size="sm" onClick={handleVideoUpload}>
                    Upload
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Upload Progress */}
          {isUploadingVideo && (
            <div className="rounded-lg border border-gray-200 p-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="font-medium">{videoFile?.name}</p>
                  <button
                    onClick={handleCancelUpload}
                    className="text-sm text-gray-500 hover:text-gray-700"
                  >
                    Cancel
                  </button>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${videoUploadProgress}%` }}
                  />
                </div>
                <p className="text-sm text-gray-500">
                  {videoUploadProgress}% complete
                </p>
              </div>
            </div>
          )}

          {/* Error */}
          {videoError && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-4">
              <p className="text-sm text-red-700">{videoError}</p>
            </div>
          )}

          <input
            ref={videoInputRef}
            type="file"
            accept="video/mp4,video/quicktime,video/x-msvideo"
            onChange={handleVideoSelect}
            className="hidden"
          />

          <p className="text-sm text-blue-600">
            Video will be stored in Supabase bucket: course-videos (private)
          </p>
        </div>
      </Card>

      {/* Text Content */}
      <Card className="p-6">
        <div className="space-y-4">
          <div>
            <Label className="text-base font-semibold">
              Text Content (Optional)
            </Label>
            <p className="mt-1 text-sm text-gray-500">
              Add supplementary text content or instructions
            </p>
          </div>

          <textarea
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
            placeholder="Enter text content here..."
            rows={10}
            className="w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />

          <p className="text-sm text-gray-500">
            Rich text editor integration coming soon
          </p>
        </div>
      </Card>

      {/* Supplementary Files */}
      <Card className="p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-base font-semibold">
                Supplementary Files
              </Label>
              <p className="mt-1 text-sm text-gray-500">
                Upload PDFs, documents, or other files
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => docInputRef.current?.click()}
            >
              + Add File
            </Button>
          </div>

          {/* File List */}
          {isLoadingFiles ? (
            <p className="text-sm text-gray-500">Loading files...</p>
          ) : supplementaryFiles.length === 0 ? (
            <div className="rounded-lg border-2 border-dashed border-gray-300 p-8 text-center">
              <p className="text-sm text-gray-500">
                No files uploaded yet. Click "Add File" to upload.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {supplementaryFiles.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between rounded-lg border border-gray-200 p-3"
                >
                  <div className="flex items-center gap-3">
                    <svg
                      className="h-8 w-8 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                      />
                    </svg>
                    <div>
                      <p className="font-medium">{file.file_name}</p>
                      <p className="text-sm text-gray-500">
                        {formatFileSize(file.file_size)} •{' '}
                        {new Date(file.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteFile(file.id, file.file_url)}
                  >
                    Delete
                  </Button>
                </div>
              ))}
            </div>
          )}

          <input
            ref={docInputRef}
            type="file"
            accept=".pdf,.doc,.docx,.txt"
            multiple
            onChange={handleDocumentSelect}
            className="hidden"
          />

          <div className="space-y-1 text-sm text-gray-600">
            <p>Files are stored in: course-documents (private)</p>
            <p>Enrolled students can download these files</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
