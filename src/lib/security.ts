/**
 * Security utilities for OWASP Top 10 compliance
 */

import { sanitizeHTML as serverSafeSanitize } from './dompurify-server';

/**
 * Sanitize user input to prevent XSS attacks
 */
export function sanitizeInput(input: string): string {
  if (!input) return '';

  return serverSafeSanitize(input, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
    KEEP_CONTENT: true,
  });
}

/**
 * Sanitize HTML content with safe tags allowed
 */
export function sanitizeHtml(html: string): string {
  if (!html) return '';

  return serverSafeSanitize(html, {
    ALLOWED_TAGS: [
      'p', 'br', 'strong', 'em', 'u', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'ul', 'ol', 'li', 'blockquote', 'a', 'img', 'code', 'pre', 'hr',
    ],
    ALLOWED_ATTR: ['href', 'title', 'target', 'src', 'alt', 'class'],
    ALLOW_UNKNOWN_PROTOCOLS: false,
  });
}

/**
 * Validate file type by MIME type
 */
const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png',
  'image/jpeg',
  'video/mp4',
];

const FILE_TYPE_LIMITS = {
  'application/pdf': 10485760,
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 10485760,
  'image/png': 10485760,
  'image/jpeg': 10485760,
  'video/mp4': 104857600,
};

/**
 * Validate file for upload security
 */
export function validateFileUpload(file: File) {
  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'File type not allowed. Allowed types: PDF, DOCX, PNG, JPG, MP4',
    };
  }

  const maxSize = FILE_TYPE_LIMITS[file.type as keyof typeof FILE_TYPE_LIMITS];
  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'File size exceeds limit',
    };
  }

  return { valid: true };
}

/**
 * Rate limiting helper for API routes
 */
const rateLimitStore = new Map();

export function checkRateLimit(
  identifier: string,
  maxRequests: number = 100,
  windowMs: number = 60000
): boolean {
  const now = Date.now();
  const record = rateLimitStore.get(identifier);

  if (!record || now > record.resetTime) {
    rateLimitStore.set(identifier, { count: 1, resetTime: now + windowMs });
    return true;
  }

  record.count++;
  if (record.count > maxRequests) {
    return false;
  }

  return true;
}

/**
 * Generate Content Security Policy nonce for inline scripts
 */
export function generateCSPNonce(): string {
  return Buffer.from(Math.random().toString()).toString('base64');
}

/**
 * Validate and sanitize SQL input to prevent injection
 * (Basic escaping for strings, use parameterized queries where possible)
 */
export function escapeSqlInput(input: string): string {
  if (!input) return '';
  return input
    .replace(/'/g, "''")
    .replace(/\\/g, '\\\\');
}

/**
 * Validate password strength
 */
export function validatePasswordStrength(password: string) {
  const issues: string[] = [];

  if (password.length < 8) {
    issues.push('Password must be at least 8 characters');
  }

  if (!/[A-Z]/.test(password)) {
    issues.push('Password must contain an uppercase letter');
  }

  if (!/[a-z]/.test(password)) {
    issues.push('Password must contain a lowercase letter');
  }

  if (!/[0-9]/.test(password)) {
    issues.push('Password must contain a number');
  }

  const score = 5 - issues.length;

  return {
    valid: issues.length === 0,
    score: Math.max(0, score),
    issues,
  };
}
