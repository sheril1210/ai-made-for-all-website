/**
 * DOMPurify wrapper
 * Provides a unified way to sanitize content on both client and server
 */
import DOMPurify from 'isomorphic-dompurify';

export function sanitizeHTML(rawContent: string, config?: any): string {
  if (!rawContent) return '';
  
  // Use DOMPurify.sanitize - isomorphic-dompurify handles both environments
  return DOMPurify.sanitize(rawContent, config) as unknown as string;
}

export default sanitizeHTML;
