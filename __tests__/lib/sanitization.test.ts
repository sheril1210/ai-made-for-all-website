/**
 * Content Sanitization Tests
 * Story 7.10: Q&A Performance & Content Sanitization
 */

import {
  sanitizeHTML,
  securifyLinks,
  containsProfanity,
  maskProfanity,
  sanitizeQAContent,
  checkRateLimit,
  truncateText,
  getRelativeTime,
} from '@/lib/sanitization';

describe('Content Sanitization', () => {
  describe('sanitizeHTML', () => {
    it('should allow safe HTML tags', () => {
      const input = '<p>Hello <strong>world</strong> <em>test</em></p>';
      const result = sanitizeHTML(input);
      expect(result).toContain('<p>');
      expect(result).toContain('<strong>');
      expect(result).toContain('<em>');
    });

    it('should strip script tags (XSS prevention)', () => {
      const input = '<p>Safe content</p><script>alert("XSS")</script>';
      const result = sanitizeHTML(input);
      expect(result).not.toContain('<script>');
      expect(result).not.toContain('alert');
      expect(result).toContain('Safe content');
    });

    it('should strip iframe tags', () => {
      const input = '<p>Content</p><iframe src="evil.com"></iframe>';
      const result = sanitizeHTML(input);
      expect(result).not.toContain('<iframe>');
      expect(result).not.toContain('evil.com');
    });

    it('should strip object and embed tags', () => {
      const input = '<object data="evil.swf"></object><embed src="bad.swf">';
      const result = sanitizeHTML(input);
      expect(result).not.toContain('<object>');
      expect(result).not.toContain('<embed>');
    });

    it('should allow safe links with https', () => {
      const input = '<a href="https://example.com">Link</a>';
      const result = sanitizeHTML(input);
      expect(result).toContain('<a');
      expect(result).toContain('https://example.com');
    });

    it('should allow code and pre tags', () => {
      const input = '<pre><code>const x = 1;</code></pre>';
      const result = sanitizeHTML(input);
      expect(result).toContain('<code>');
      expect(result).toContain('<pre>');
    });

    it('should strip javascript: URLs', () => {
      const input = '<a href="javascript:alert(1)">Click</a>';
      const result = sanitizeHTML(input);
      expect(result).not.toContain('javascript:');
    });

    it('should allow lists', () => {
      const input = '<ul><li>Item 1</li><li>Item 2</li></ul>';
      const result = sanitizeHTML(input);
      expect(result).toContain('<ul>');
      expect(result).toContain('<li>');
    });
  });

  describe('securifyLinks', () => {
    it('should add security attributes to links', () => {
      const input = '<a href="https://example.com">Link</a>';
      const result = securifyLinks(input);
      expect(result).toContain('rel="nofollow noopener noreferrer"');
      expect(result).toContain('target="_blank"');
    });

    it('should work with multiple links', () => {
      const input = '<a href="https://a.com">A</a> <a href="https://b.com">B</a>';
      const result = securifyLinks(input);
      const matches = result.match(/rel="nofollow noopener noreferrer"/g);
      expect(matches).toHaveLength(2);
    });
  });

  describe('containsProfanity', () => {
    it('should detect profanity', () => {
      const result = containsProfanity('This is a bad word: damn');
      expect(result).toBe(true);
    });

    it('should not flag clean content', () => {
      const result = containsProfanity('This is perfectly clean content');
      expect(result).toBe(false);
    });
  });

  describe('maskProfanity', () => {
    it('should mask profanity with asterisks', () => {
      const input = 'This has a damn word';
      const result = maskProfanity(input);
      expect(result).toContain('*');
      expect(result).not.toContain('damn');
    });

    it('should leave clean content unchanged', () => {
      const input = 'Clean content here';
      const result = maskProfanity(input);
      expect(result).toBe(input);
    });
  });

  describe('sanitizeQAContent', () => {
    it('should validate and sanitize clean content for 14+ users', () => {
      const result = sanitizeQAContent(
        '<p>Great question about <strong>AI</strong>!</p>',
        16,
        2000
      );
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.sanitized).toContain('<strong>');
    });

    it('should block profanity for users under 14', () => {
      const result = sanitizeQAContent('This is damn annoying', 12, 2000);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        'Content contains inappropriate language. Please revise.'
      );
    });

    it('should mask profanity for users 14+', () => {
      const result = sanitizeQAContent('This is damn annoying', 16, 2000);
      expect(result.isValid).toBe(true);
      expect(result.sanitized).toContain('*');
      expect(result.sanitized).not.toContain('damn');
    });

    it('should validate maximum length', () => {
      const longText = 'a'.repeat(2001);
      const result = sanitizeQAContent(longText, 16, 2000);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        'Content must be 2000 characters or less'
      );
    });

    it('should reject empty content', () => {
      const result = sanitizeQAContent('', 16, 2000);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Content cannot be empty');
    });

    it('should strip XSS attacks', () => {
      const result = sanitizeQAContent(
        '<p>Safe</p><script>alert("XSS")</script>',
        16,
        2000
      );
      expect(result.isValid).toBe(true);
      expect(result.sanitized).not.toContain('<script>');
      expect(result.sanitized).toContain('Safe');
    });

    it('should securify links', () => {
      const result = sanitizeQAContent(
        '<a href="https://example.com">Link</a>',
        16,
        2000
      );
      expect(result.isValid).toBe(true);
      expect(result.sanitized).toContain('rel="nofollow noopener noreferrer"');
      expect(result.sanitized).toContain('target="_blank"');
    });
  });

  describe('checkRateLimit', () => {
    it('should allow first action within window', () => {
      const userId = 'test-user-1';
      const result = checkRateLimit(userId, 'question');
      expect(result.allowed).toBe(true);
      expect(result.remainingTime).toBeUndefined();
    });

    it('should track multiple actions within limit', () => {
      const userId = 'test-user-2';
      for (let i = 0; i < 9; i++) {
        const result = checkRateLimit(userId, 'question');
        expect(result.allowed).toBe(true);
      }
    });

    it('should block after exceeding question limit (10/hour)', () => {
      const userId = 'test-user-3';
      // First 10 should pass
      for (let i = 0; i < 10; i++) {
        checkRateLimit(userId, 'question');
      }
      // 11th should fail
      const result = checkRateLimit(userId, 'question');
      expect(result.allowed).toBe(false);
      expect(result.remainingTime).toBeGreaterThan(0);
    });

    it('should have higher limit for replies (20/hour)', () => {
      const userId = 'test-user-4';
      // First 20 should pass
      for (let i = 0; i < 20; i++) {
        const result = checkRateLimit(userId, 'reply');
        expect(result.allowed).toBe(true);
      }
      // 21st should fail
      const result = checkRateLimit(userId, 'reply');
      expect(result.allowed).toBe(false);
    });

    it('should separate limits for questions and replies', () => {
      const userId = 'test-user-5';
      // Max out questions
      for (let i = 0; i < 10; i++) {
        checkRateLimit(userId, 'question');
      }
      // Replies should still be allowed
      const result = checkRateLimit(userId, 'reply');
      expect(result.allowed).toBe(true);
    });
  });

  describe('truncateText', () => {
    it('should not truncate short text', () => {
      const text = 'Short text';
      const result = truncateText(text, 100);
      expect(result).toBe(text);
    });

    it('should truncate long text with ellipsis', () => {
      const text = 'This is a very long text that needs to be truncated';
      const result = truncateText(text, 20);
      expect(result).toHaveLength(23); // 20 + '...'
      expect(result).toEndWith('...');
    });

    it('should handle exact length', () => {
      const text = 'Exactly twenty chars';
      const result = truncateText(text, 20);
      expect(result).toBe(text);
    });
  });

  describe('getRelativeTime', () => {
    it('should return "just now" for very recent times', () => {
      const now = new Date();
      const result = getRelativeTime(now);
      expect(result).toBe('just now');
    });

    it('should return minutes for recent times', () => {
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
      const result = getRelativeTime(fiveMinutesAgo);
      expect(result).toBe('5 minutes ago');
    });

    it('should return hours for times within 24 hours', () => {
      const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
      const result = getRelativeTime(twoHoursAgo);
      expect(result).toBe('2 hours ago');
    });

    it('should return days for recent days', () => {
      const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
      const result = getRelativeTime(threeDaysAgo);
      expect(result).toBe('3 days ago');
    });

    it('should return date string for older times', () => {
      const eightDaysAgo = new Date(Date.now() - 8 * 24 * 60 * 60 * 1000);
      const result = getRelativeTime(eightDaysAgo);
      expect(result).toMatch(/\d{1,2}\/\d{1,2}\/\d{4}/); // Date format
    });

    it('should handle string input', () => {
      const dateString = new Date(Date.now() - 10 * 60 * 1000).toISOString();
      const result = getRelativeTime(dateString);
      expect(result).toBe('10 minutes ago');
    });

    it('should use singular for 1 unit', () => {
      const oneMinuteAgo = new Date(Date.now() - 60 * 1000);
      const result = getRelativeTime(oneMinuteAgo);
      expect(result).toBe('1 minute ago');
    });
  });
});

describe('XSS Attack Prevention', () => {
  const xssPayloads = [
    '<script>alert("XSS")</script>',
    '<img src=x onerror=alert("XSS")>',
    '<svg onload=alert("XSS")>',
    '"><script>alert(String.fromCharCode(88,83,83))</script>',
    '<iframe src="javascript:alert(\'XSS\')">',
    '<object data="data:text/html;base64,PHNjcmlwdD5hbGVydCgnWFNTJyk8L3NjcmlwdD4=">',
    '<embed src="data:text/html;base64,PHNjcmlwdD5hbGVydCgnWFNTJyk8L3NjcmlwdD4=">',
    '<link rel="stylesheet" href="javascript:alert(\'XSS\')">',
    '<style>@import\'javascript:alert("XSS")\';</style>',
    '<meta http-equiv="refresh" content="0;url=javascript:alert(\'XSS\')">',
  ];

  xssPayloads.forEach((payload, index) => {
    it(`should block XSS payload #${index + 1}: ${payload.substring(0, 30)}...`, () => {
      const result = sanitizeHTML(payload);
      expect(result).not.toContain('<script>');
      expect(result).not.toContain('javascript:');
      expect(result).not.toContain('onerror');
      expect(result).not.toContain('onload');
      expect(result).not.toContain('alert');
    });
  });

  it('should prevent XSS in sanitizeQAContent', () => {
    xssPayloads.forEach((payload) => {
      const result = sanitizeQAContent(payload, 16, 2000);
      expect(result.sanitized).not.toContain('<script>');
      expect(result.sanitized).not.toContain('javascript:');
      expect(result.sanitized).not.toContain('alert');
    });
  });
});

describe('Edge Cases', () => {
  it('should handle null input gracefully', () => {
    const result = sanitizeQAContent(null as any, 16, 2000);
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Content cannot be empty');
  });

  it('should handle undefined input', () => {
    const result = sanitizeQAContent(undefined as any, 16, 2000);
    expect(result.isValid).toBe(false);
  });

  it('should handle whitespace-only content', () => {
    const result = sanitizeQAContent('   \n\t   ', 16, 2000);
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Content cannot be empty');
  });

  it('should handle Unicode characters', () => {
    const input = '<p>Hello 世界! 🌍 Emoji test</p>';
    const result = sanitizeQAContent(input, 16, 2000);
    expect(result.isValid).toBe(true);
    expect(result.sanitized).toContain('世界');
    expect(result.sanitized).toContain('🌍');
  });

  it('should handle nested tags', () => {
    const input = '<p><strong><em>Nested</em></strong></p>';
    const result = sanitizeHTML(input);
    expect(result).toContain('<strong>');
    expect(result).toContain('<em>');
  });

  it('should handle malformed HTML', () => {
    const input = '<p>Unclosed paragraph';
    const result = sanitizeHTML(input);
    expect(result).toBeTruthy();
  });
});
