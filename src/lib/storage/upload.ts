/**
 * Storage Upload Utilities
 * Epic 3: Content Upload to Supabase Storage
 * Story 3.5: Content Upload
 */

import { supabase } from '@/lib/supabase/client'

// File size limits (in bytes)
export const FILE_SIZE_LIMITS = {
  video: 500 * 1024 * 1024, // 500MB
  document: 50 * 1024 * 1024, // 50MB
  image: 10 * 1024 * 1024, // 10MB
}

// Allowed MIME types
export const ALLOWED_TYPES = {
  video: ['video/mp4', 'video/quicktime', 'video/x-msvideo'],
  document: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'],
  image: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
}

/**
 * Validates file type
 */
export function validateFileType(
  file: File,
  allowedTypes: string[]
): { valid: boolean; error?: string } {
  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `Invalid file type. Supported formats: ${allowedTypes.join(', ')}`,
    }
  }
  return { valid: true }
}

/**
 * Validates file size
 */
export function validateFileSize(
  file: File,
  maxSize: number
): { valid: boolean; error?: string } {
  if (file.size > maxSize) {
    const maxSizeMB = Math.round(maxSize / (1024 * 1024))
    const fileSizeMB = Math.round(file.size / (1024 * 1024))
    return {
      valid: false,
      error: `File size exceeds maximum allowed (${fileSizeMB} MB / ${maxSizeMB} MB max)`,
    }
  }
  return { valid: true }
}

/**
 * Generate unique filename
 */
export function generateUniqueFilename(originalName: string): string {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 10)
  const lastDotIndex = originalName.lastIndexOf('.')
  const extension = lastDotIndex > -1 ? originalName.substring(lastDotIndex) : ''
  const nameWithoutExt = lastDotIndex > -1 ? originalName.substring(0, lastDotIndex) : originalName

  const cleanName = nameWithoutExt
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]/g, '')
    .substring(0, 30)

  return `${cleanName}-${timestamp}-${random}${extension}`
}

/**
 * Upload video
 */
export async function uploadVideo(
  file: File
): Promise<{ path: string; size: number; error?: string }> {
  const typeValidation = validateFileType(file, ALLOWED_TYPES.video)
  if (!typeValidation.valid) {
    return { path: '', size: 0, error: typeValidation.error }
  }

  const sizeValidation = validateFileSize(file, FILE_SIZE_LIMITS.video)
  if (!sizeValidation.valid) {
    return { path: '', size: 0, error: sizeValidation.error }
  }

  try {
    const filename = generateUniqueFilename(file.name)
    const path = `videos/${filename}`

    const { error, data } = await supabase.storage
      .from('course-videos')
      .upload(path, file, { cacheControl: '3600', upsert: false })

    if (error) {
      return { path: '', size: 0, error: error.message }
    }

    return { path: data?.path || path, size: file.size }
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error'
    return { path: '', size: 0, error: errorMessage }
  }
}

/**
 * Upload document
 */
export async function uploadDocument(
  file: File
): Promise<{ path: string; size: number; error?: string }> {
  const typeValidation = validateFileType(file, ALLOWED_TYPES.document)
  if (!typeValidation.valid) {
    return { path: '', size: 0, error: typeValidation.error }
  }

  const sizeValidation = validateFileSize(file, FILE_SIZE_LIMITS.document)
  if (!sizeValidation.valid) {
    return { path: '', size: 0, error: sizeValidation.error }
  }

  try {
    const filename = generateUniqueFilename(file.name)
    const path = `documents/${filename}`

    const { error, data } = await supabase.storage
      .from('course-documents')
      .upload(path, file, { cacheControl: '3600', upsert: false })

    if (error) {
      return { path: '', size: 0, error: error.message }
    }

    return { path: data?.path || path, size: file.size }
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error'
    return { path: '', size: 0, error: errorMessage }
  }
}

/**
 * Upload image
 */
export async function uploadImage(
  file: File,
  bucket: 'course-thumbnails' | 'module-images' = 'course-thumbnails'
): Promise<{ path: string; size: number; error?: string }> {
  const typeValidation = validateFileType(file, ALLOWED_TYPES.image)
  if (!typeValidation.valid) {
    return { path: '', size: 0, error: typeValidation.error }
  }

  const sizeValidation = validateFileSize(file, FILE_SIZE_LIMITS.image)
  if (!sizeValidation.valid) {
    return { path: '', size: 0, error: sizeValidation.error }
  }

  try {
    const filename = generateUniqueFilename(file.name)
    const path = `images/${filename}`

    const { error, data } = await supabase.storage
      .from(bucket)
      .upload(path, file, { cacheControl: '3600', upsert: false })

    if (error) {
      return { path: '', size: 0, error: error.message }
    }

    return { path: data?.path || path, size: file.size }
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error'
    return { path: '', size: 0, error: errorMessage }
  }
}

/**
 * Delete file
 */
export async function deleteStorageFile(
  bucket: string,
  path: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase.storage.from(bucket).remove([path])

    if (error) {
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error'
    return { success: false, error: errorMessage }
  }
}

/**
 * Get public URL
 */
export function getPublicUrl(bucket: string, path: string): string {
  const { data } = supabase.storage.from(bucket).getPublicUrl(path)
  return data?.publicUrl || ''
}

/**
 * Get signed URL
 */
export async function getSignedUrl(
  bucket: string,
  path: string,
  expiresIn: number = 3600
): Promise<{ url: string; error?: string }> {
  try {
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(path, expiresIn)

    if (error) {
      return { url: '', error: error.message }
    }

    return { url: data?.signedUrl || '' }
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error'
    return { url: '', error: errorMessage }
  }
}

/**
 * Get video metadata
 */
export async function getVideoMetadata(
  file: File
): Promise<{ duration?: number; width?: number; height?: number; error?: string }> {
  return new Promise((resolve) => {
    const video = document.createElement('video')
    const objectUrl = URL.createObjectURL(file)

    video.onloadedmetadata = () => {
      URL.revokeObjectURL(objectUrl)
      resolve({
        duration: Math.round(video.duration),
        width: video.videoWidth,
        height: video.videoHeight,
      })
    }

    video.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      resolve({ error: 'Failed to load video metadata' })
    }

    video.src = objectUrl
  })
}
