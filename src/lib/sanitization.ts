/**
 * Content Sanitization Utilities
 * Story 7.10: Q&A Performance & Content Sanitization (NFR22)
 *
 * Provides XSS protection and profanity filtering for user-generated content
 */

import { sanitizeHTML as serverSafeSanitize } from './dompurify-server';
import { Filter } from 'bad-words';

const profanityFilter = new Filter();

/**
 * Sanitize HTML content to prevent XSS attacks
 * Allows only safe HTML tags and attributes.
 * Story 7.10: Unsafe tags and their contents must be completely removed.
 */
export function sanitizeHTML(rawContent: string): string {
  return serverSafeSanitize(rawContent, {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'a', 'ul', 'ol', 'li'],
    ALLOWED_ATTR: ['href', 'rel'],
    ALLOWED_URI_REGEXP: /^https?:\/\//,
    // When KEEP_CONTENT is true, text inside non-allowed tags is kept.
    // For unsafe tags like <script>, we want to ensure their content is NOT kept.
    // We'll use FORBID_TAGS and FORBID_CONTENTS to be explicit.
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form'],
    FORBID_CONTENTS: ['script', 'style', 'iframe', 'object', 'embed', 'form'],
    KEEP_CONTENT: true, 
  });
}

/**
 * Add security attributes to links
 * Prevents tabnabbing and adds nofollow for SEO
 * Story 7.10 requirement
 */
export function securifyLinks(content: string): string {
  // Use a more robust replacement that doesn't double up attributes
  return content.replace(/<a\s+(?:[^>]*?\s+)?href="([^"]*)"([^>]*)>/gi, (match, href, rest) => {
    // If it already has rel, don't add it again or replace it
    if (rest.includes('rel=')) return match;
    return `<a href="${href}" rel="nofollow noopener"${rest}>`;
  });
}

/**
 * Strip all HTML tags from content to return plain text
 * Useful for previews in lists and search results.
 * Now removes unsafe tags AND their contents entirely.
 */
export function stripHTML(html: string): string {
  if (!html) return '';
  
  // First, completely remove tags that should never have their content shown (script, style, etc.)
  let clean = html.replace(/<(script|style|iframe|object|embed|form)\b[^>]*>([\s\S]*?)<\/\1>/gmi, '');
  
  // Then remove any remaining tags but keep their inner content
  return clean
    .replace(/<[^>]*>?/gm, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Check if content contains profanity
 * Returns true if profanity is detected
 */
export function containsProfanity(text: string): boolean {
  return profanityFilter.isProfane(text);
}

/**
 * Clean profanity from text by masking with asterisks
 * Used for 14+ users (stricter blocking for 10-13)
 */
export function maskProfanity(text: string): string {
  return profanityFilter.clean(text);
}

/**
 * Validate and sanitize Q&A content
 * Returns sanitized content or null if invalid
 */
export interface SanitizationResult {
  isValid: boolean;
  sanitized: string;
  errors: string[];
}

export function sanitizeQAContent(
  content: string,
  userAge: number,
  maxLength: number = 2000
): SanitizationResult {
  const errors: string[] = [];

  // Validate length
  if (!content || content.trim().length === 0) {
    errors.push('Content cannot be empty');
  }

  if (content.length > maxLength) {
    errors.push(`Content must be ${maxLength} characters or less`);
  }

  // Check for profanity (age-appropriate)
  if (userAge < 14 && containsProfanity(content)) {
    errors.push('Your content contains inappropriate language. Please revise.');
  }

  // Sanitize HTML
  let sanitized = sanitizeHTML(content);
  sanitized = securifyLinks(sanitized);

  // For 14+ users, mask profanity instead of blocking
  if (userAge >= 14 && containsProfanity(content)) {
    sanitized = maskProfanity(sanitized);
  }

  return {
    isValid: errors.length === 0,
    sanitized,
    errors,
  };
}

/**
 * Rate limiting tracker for spam prevention
 */
interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const rateLimitMap = new Map<string, RateLimitEntry>();

/**
 * Check if user has exceeded rate limit
 * Questions: 10 per hour
 * Replies: 20 per hour
 */
export function checkRateLimit(
  userId: string,
  action: 'question' | 'reply'
): { allowed: boolean; remainingTime?: number } {
  const maxCount = action === 'question' ? 10 : 20;
  const windowMs = 60 * 60 * 1000; // 1 hour
  const key = `${userId}:${action}`;

  const now = Date.now();
  const entry = rateLimitMap.get(key);

  if (!entry || now > entry.resetTime) {
    // Start new window
    rateLimitMap.set(key, {
      count: 1,
      resetTime: now + windowMs,
    });
    return { allowed: true };
  }

  if (entry.count < maxCount) {
    entry.count++;
    return { allowed: true };
  }

  // Rate limit exceeded
  const remainingTime = Math.ceil((entry.resetTime - now) / 1000 / 60); // minutes
  return {
    allowed: false,
    remainingTime,
  };
}

/**
 * Truncate text to specified length with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + '...';
}

/**
 * Convert relative time to human-readable format
 */
export function getRelativeTime(date: Date | string): string {
  const now = new Date();
  const past = new Date(date);
  const diffMs = now.getTime() - past.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return 'just now';
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;

  return past.toLocaleDateString();
}
