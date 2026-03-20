/**
 * Storage Upload Utilities
 * Epic 3: Content Upload to Supabase Storage
 * Story 3.5: Content Upload
 */

import { supabase } from '@/lib/supabase/client'

// File size limits (in bytes) - Story 11.4 Security Hardening
export const FILE_SIZE_LIMITS = {
  video: 100 * 1024 * 1024, // 100MB (NFR23 compliance)
  document: 10 * 1024 * 1024, // 10MB (NFR23 compliance)
  image: 10 * 1024 * 1024, // 10MB
}

// Allowed MIME types - Story 11.4 Security Hardening (NFR23 compliance)
export const ALLOWED_TYPES = {
  video: ['video/mp4'],
  document: [
    'application/pdf', 
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword', 
    'text/plain', 
    'text/vtt'
  ],
  image: ['image/jpeg', 'image/png', 'image/webp'],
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
 * Validates file for a specific context
 */
export function validateFile(
  file: File,
  context: 'course-videos' | 'course-documents' | 'course-thumbnails' | 'module-images'
): { valid: boolean; error?: string } {
  const type = context === 'course-videos' ? 'video' :
    context === 'course-documents' ? 'document' :
      'image';

  const typeValidation = validateFileType(file, ALLOWED_TYPES[type as keyof typeof ALLOWED_TYPES]);
  if (!typeValidation.valid) return typeValidation;

  const sizeValidation = validateFileSize(file, FILE_SIZE_LIMITS[type as keyof typeof FILE_SIZE_LIMITS]);
  if (!sizeValidation.valid) return sizeValidation;

  return { valid: true };
}

/**
 * Formats file size to human readable string
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Delete file wrapper
 */
export async function deleteFile(bucket: string, path: string) {
  return deleteStorageFile(bucket, path);
}

/**
 * Upload video with progress and signal support
 */
export async function uploadVideo(
  file: File,
  courseId: string,
  moduleId: string,
  onUploadProgress?: (progress: number) => void,
  signal?: AbortSignal
): Promise<{ success: boolean; url: string; error?: string }> {
  const validation = validateFile(file, 'course-videos');
  if (!validation.valid) {
    return { success: false, url: '', error: validation.error };
  }

  try {
    const filename = generateUniqueFilename(file.name);
    // Path format: {course_id}/{module_id}/{filename}
    const path = `${courseId}/${moduleId}/${filename}`;

    const { error } = await supabase.storage
      .from('course-videos')
      .upload(path, file, {
        cacheControl: '86400',
        upsert: false,
      });

    if (error) {
      return { success: false, url: '', error: error.message };
    }

    if (typeof onUploadProgress === 'function') {
      onUploadProgress(100);
    }

    // Return the relative path for private storage
    return { success: true, url: path };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    return { success: false, url: '', error: errorMessage };
  }
}

/**
 * Upload caption file (.vtt or .srt)
 * Story 10.4: Accessibility support
 */
export async function uploadCaption(
  file: File,
  courseId: string,
  moduleId: string
): Promise<{ success: boolean; url: string; error?: string }> {
  const extension = file.name.split('.').pop()?.toLowerCase();
  if (extension !== 'vtt' && extension !== 'srt') {
    return { success: false, url: '', error: 'Only .vtt or .srt caption files are supported' };
  }

  try {
    // Consistent path according to Story 10.4 requirements
    const path = `${courseId}/${moduleId}/captions.vtt`;

    const { error } = await supabase.storage
      .from('course-videos')
      .upload(path, file, { 
        cacheControl: '3600', 
        upsert: true,
        contentType: 'text/vtt'
      });

    if (error) {
      return { success: false, url: '', error: error.message };
    }

    return { success: true, url: path };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    return { success: false, url: '', error: errorMessage };
  }
}

/**
 * Upload document
 */
export async function uploadDocument(
  file: File,
  courseId: string,
  moduleId: string
): Promise<{ success: boolean; url: string; error?: string }> {
  const validation = validateFile(file, 'course-documents');
  if (!validation.valid) {
    return { success: false, url: '', error: validation.error };
  }

  try {
    const filename = generateUniqueFilename(file.name);
    // Path format: {course_id}/{module_id}/{filename}
    const path = `${courseId}/${moduleId}/${filename}`;

    const { error } = await supabase.storage
      .from('course-documents')
      .upload(path, file, { cacheControl: '3600', upsert: false });

    if (error) {
      return { success: false, url: '', error: error.message };
    }

    // Return relative path
    return { success: true, url: path };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    return { success: false, url: '', error: errorMessage };
  }
}

/**
 * Upload image
 */
export async function uploadImage(
  file: File,
  moduleId: string,
  bucket: 'course-thumbnails' | 'module-images' = 'course-thumbnails'
): Promise<{ success: boolean; url: string; error?: string }> {
  const validation = validateFile(file, bucket);
  if (!validation.valid) {
    return { success: false, url: '', error: validation.error };
  }

  try {
    const filename = generateUniqueFilename(file.name);
    // For images, we might use different paths. thumbnails usually go by course.
    // For now, let's keep it simple or follow the bucket's need.
    const path = bucket === 'module-images' ? `${moduleId}/${filename}` : filename;

    const { error } = await supabase.storage
      .from(bucket)
      .upload(path, file, { cacheControl: '3600', upsert: false });

    if (error) {
      return { success: false, url: '', error: error.message };
    }

    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(path);

    return { success: true, url: publicUrl };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    return { success: false, url: '', error: errorMessage };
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
