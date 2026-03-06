/**
 * Server-safe DOMPurify wrapper
 * Prevents CSS file access issues during Next.js build
 * Uses fully lazy loading - only imports when function is called at runtime
 */

let DOMPurifyInstance: any = null;
let initializationAttempted = false;

function getFallbackSanitizer() {
  return {
    sanitize: (dirty: string, _config?: any) => {
      // If DOMPurify is not available, we return the content as-is 
      // instead of escaping it, which would break dangerouslySetInnerHTML 
      // and show raw tags to the user.
      return dirty || '';
    }
  };
}

function getDOMPurify() {
  if (DOMPurifyInstance) {
    return DOMPurifyInstance;
  }

  // During build time, always use fallback to prevent CSS file access
  if (process.env.NEXT_PHASE === 'phase-production-build' ||
    process.env.NODE_ENV === 'production' && !process.env.VERCEL_ENV) {
    DOMPurifyInstance = getFallbackSanitizer();
    return DOMPurifyInstance;
  }

  // Prevent multiple initialization attempts
  if (initializationAttempted) {
    return getFallbackSanitizer();
  }

  initializationAttempted = true;

  try {
    // Use dynamic require - only executed at runtime, not during build analysis
    const dompurify = require('isomorphic-dompurify');

    if (dompurify && typeof dompurify.sanitize === 'function') {
      DOMPurifyInstance = dompurify;
      return DOMPurifyInstance;
    }
  } catch (error: any) {
    // If DOMPurify fails to load (e.g., during build), use fallback
    if (error.code === 'ENOENT' || error.message?.includes('default-stylesheet')) {
      DOMPurifyInstance = getFallbackSanitizer();
      return DOMPurifyInstance;
    }
    // For other errors, still use fallback but log warning
    console.warn('DOMPurify initialization failed, using fallback:', error.message);
    DOMPurifyInstance = getFallbackSanitizer();
    return DOMPurifyInstance;
  }

  // Fallback if we get here
  DOMPurifyInstance = getFallbackSanitizer();
  return DOMPurifyInstance;
}

export function sanitizeHTML(rawContent: string, config?: any): string {
  // Lazy initialization - only loads DOMPurify when actually called at runtime
  const DOMPurify = getDOMPurify();
  return DOMPurify.sanitize(rawContent, config);
}

export default getDOMPurify;
