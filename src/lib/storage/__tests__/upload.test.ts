/**
 * Tests for Storage Upload Utilities
 * Story 3.5: Content Upload to Supabase Storage
 */

import {
  validateFileType,
  validateFileSize,
  generateUniqueFilename,
  FILE_SIZE_LIMITS,
  ALLOWED_TYPES,
} from '@/lib/storage/upload'

describe('Storage Upload Utilities', () => {
  describe('validateFileType', () => {
    it('should validate video file types', () => {
      const videoFile = new File(['test'], 'video.mp4', { type: 'video/mp4' })
      const result = validateFileType(videoFile, ALLOWED_TYPES.video)
      expect(result.valid).toBe(true)
    })

    it('should reject invalid video types', () => {
      const invalidFile = new File(['test'], 'doc.pdf', { type: 'application/pdf' })
      const result = validateFileType(invalidFile, ALLOWED_TYPES.video)
      expect(result.valid).toBe(false)
      expect(result.error).toContain('Invalid file type')
    })
  })

  describe('validateFileSize', () => {
    it('should validate files within size limit', () => {
      const file = new File(['x'.repeat(1024)], 'test.txt')
      const result = validateFileSize(file, FILE_SIZE_LIMITS.document)
      expect(result.valid).toBe(true)
    })

    it('should reject files exceeding size limit', () => {
      const largeFile = new File(['x'.repeat(51 * 1024 * 1024)], 'large.txt')
      const result = validateFileSize(largeFile, FILE_SIZE_LIMITS.document)
      expect(result.valid).toBe(false)
    })
  })

  describe('generateUniqueFilename', () => {
    it('should generate unique filenames', () => {
      const name1 = generateUniqueFilename('test.mp4')
      const name2 = generateUniqueFilename('test.mp4')
      expect(name1).not.toBe(name2)
    })

    it('should preserve file extension', () => {
      const result = generateUniqueFilename('myfile.pdf')
      expect(result.endsWith('.pdf')).toBe(true)
    })

    it('should handle files without extensions', () => {
      const result = generateUniqueFilename('filename')
      expect(result.length).toBeGreaterThan(0)
    })
  })
})
