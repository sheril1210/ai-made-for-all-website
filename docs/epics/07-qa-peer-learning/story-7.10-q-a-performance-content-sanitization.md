# Story 7.10: Q&A Performance & Content Sanitization

**Epic:** Epic 7 - Course-Level Q&A & Peer Learning

As a **developer**,
I want **Q&A queries to be optimized and content to be sanitized for security**,
So that **discussions load quickly and the platform is protected from XSS attacks**.

**Acceptance Criteria:**

**Given** Q&A features are in use
**When** A user posts or views content
**Then** The following optimizations and security measures are applied:

**1. Content Sanitization (NFR22):**
- Use DOMPurify library (or similar) to sanitize HTML input
```javascript
import DOMPurify from 'isomorphic-dompurify';

const sanitizedBody = DOMPurify.sanitize(rawBody, {
  ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'a', 'ul', 'ol', 'li'],
  ALLOWED_ATTR: ['href', 'rel'],
  ALLOWED_URI_REGEXP: /^https?:\/\//,
});
```
- Strip all `<script>`, `<iframe>`, `<object>`, `<embed>` tags
- Add `rel="nofollow noopener"` to all links (SEO + security)
- Validate URLs in links (must be http:// or https://)

**2. Profanity Filter (Age-Appropriate Content, FR60):**
- Integrate profanity filter library (e.g., `bad-words` npm package)
- Block questions/replies containing profanity
- Show error: "Your content contains inappropriate language. Please revise."
- Optional: Mask profanity with asterisks for 14+ users (stricter for 10-13)

**3. Database Indexes:**
- Index on `qa_questions.course_id` (filter by course)
- Index on `qa_questions.status` (moderation queue queries)
- Composite index on `qa_questions(course_id, status, deleted_at)`
- Index on `qa_replies.question_id` (fetch replies for thread)
- Full-text search index on `qa_questions.title` and `body` (for search)

**4. Query Optimization:**
- Paginate Q&A lists (20 questions per page)
- Lazy load replies (load on question view, not in list)
- Use React Query caching (staleTime: 60 seconds)
- Database: Use `SELECT` with specific columns (not `SELECT *`)

**5. Rate Limiting:**
- API rate limit: Max 10 questions per user per hour (prevent spam)
- API rate limit: Max 20 replies per user per hour
- Exceeded limit: Error message "You're posting too quickly. Please wait a moment."

**6. Monitoring (NFR24):**
- Log all moderation actions to Sentry or Supabase logs
- Alert admins if:
  - Flagging rate spikes (possible content issue or coordinated attack)
  - Rejection rate > 50% (possible policy confusion)
  - Moderation queue backlog > 50 items (need more moderators)

---
