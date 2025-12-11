# Story 7.2: Post Question Interface with Content Sanitization

**Epic:** Epic 7 - Course-Level Q&A & Peer Learning

As a **student**,
I want **to post questions in course Q&A sections**,
So that **I can get help when confused and learn from others**.

**Acceptance Criteria:**

**Given** I am enrolled in a course
**When** I navigate to `/courses/{course_id}/qa` or the "Q&A" tab in course view
**Then** I see:
- List of existing approved questions (if any)
- "Ask a Question" button (prominent, accessible)

**When** I click "Ask a Question"
**Then** A modal or dedicated page opens with a form:
- Title input (required, max 200 characters)
  - Placeholder: "What's your question?"
- Body textarea (required, rich text editor or plain text, max 2000 characters)
  - Placeholder: "Provide details to help others understand your question..."
- Module selector (optional dropdown): "Which module is this about?"
- "Post Question" and "Cancel" buttons

**When** I type in the title or body
**Then** Character count indicator appears (e.g., "150 / 200 characters")

**When** I click "Post Question"
**Then** Validation occurs:
  - Title is not empty and ≤ 200 chars
  - Body is not empty and ≤ 2000 chars
  - Content is sanitized to prevent XSS (NFR22):
    - Strip `<script>` tags
    - Strip `<iframe>` tags
    - Allow safe HTML: `<p>`, `<br>`, `<strong>`, `<em>`, `<a>` (with `rel="nofollow"`)
    - Use DOMPurify library or similar

**And** Question is created:
- `qa_questions` record inserted with:
  - `status = 'pending_moderation'` (all questions require approval before public display)
  - `user_id = current_user_id`
  - `course_id`, `module_id`, `title`, `body`
- Success message: "Your question has been submitted for review. It will appear shortly after moderation."
- Modal closes, user returns to Q&A list

**When** Question is pending moderation
**Then** I can see my own pending questions in "My Questions" section with status badge: "⏳ Pending Review"

**And** Age-appropriate moderation (FR60):
- For users aged 10-13: All questions require moderation before display (strict)
- For users aged 14+: Questions may auto-approve if user has good history (optional future enhancement)

**And** Notification for teacher/moderator (FR108):
- When question is posted, teacher receives notification: "New question in {course_title} requires review."

## UI Wireframe

```
+------------------------------------------------------------------+
|                    POST A QUESTION (Modal)                       |
+------------------------------------------------------------------+
| [X Close]                                                        |
|                                                                  |
| Title *                                                          |
| +--------------------------------------------------------------+ |
| | What's your question?                                        | |
| +--------------------------------------------------------------+ |
|                                               150 / 200 characters|
|                                                                  |
| Description *                                                    |
| +--------------------------------------------------------------+ |
| | Provide details to help others understand your question...   | |
| |                                                              | |
| |                                                              | |
| |                                                              | |
| +--------------------------------------------------------------+ |
|                                              800 / 2000 characters|
|                                                                  |
| Related Module (Optional)                                        |
| +--------------------------------------------------------------+ |
| | [Select Module          v]                                   | |
| +--------------------------------------------------------------+ |
|                                                                  |
|                                                                  |
|                                    [Cancel]  [Post Question]    |
+------------------------------------------------------------------+
```

**Key UI Elements:**
- Modal overlay with close button
- Title input field (required, 200 char max) with character counter
- Rich text editor for question body (required, 2000 char max) with counter
- Optional module selector dropdown
- Cancel and Post Question action buttons
- Real-time character count indicators
- Validation messages appear inline on submit
- Success message: "Your question has been submitted for review"

### Mobile Layout (375px)

```
+----------------------------------+
|  POST A QUESTION          [X]    |
+----------------------------------+
|                                  |
| Title *                          |
| +------------------------------+ |
| | What's your question?        | |
| +------------------------------+ |
|                    150 / 200     |
|                                  |
| Description *                    |
| +------------------------------+ |
| | Provide details...           | |
| |                              | |
| |                              | |
| |                              | |
| +------------------------------+ |
|                   800 / 2000     |
|                                  |
| Related Module (Optional)        |
| +------------------------------+ |
| | [Select Module          v]   | |
| +------------------------------+ |
|                                  |
| [Cancel]      [Post Question]   |
|                                  |
+----------------------------------+
```

### Component Mapping (shadcn/ui)

- **Modal Container:** `<Dialog>` with `<DialogContent>`
- **Close Button:** `<DialogClose>` (X icon)
- **Title Input:** `<Input type="text" maxLength={200}>`
- **Character Counter:** Custom `<span className="text-sm text-muted-foreground">`
- **Description Textarea:** `<Textarea maxLength={2000}>` with auto-resize
- **Module Selector:** `<Select>` with `<SelectTrigger>` and `<SelectContent>`
- **Cancel Button:** `<Button variant="outline">`
- **Post Button:** `<Button variant="default">`

### State Variants

**Validation Error State:**
```
+------------------------------------------------------------------+
|                    POST A QUESTION (Modal)                       |
+------------------------------------------------------------------+
| [X Close]                                                        |
|                                                                  |
| Title *                                                          |
| +--------------------------------------------------------------+ |
| |                                                              | |
| +--------------------------------------------------------------+ |
| ⚠️ Title is required                                             |
|                                                     0 / 200 characters
|                                                                  |
| Description *                                                    |
| +--------------------------------------------------------------+ |
| | This is a short description                                  | |
| +--------------------------------------------------------------+ |
| ⚠️ Description must be at least 20 characters      35 / 2000 characters
|                                                                  |
| Related Module (Optional)                                        |
| +--------------------------------------------------------------+ |
| | [Select Module          v]                                   | |
| +--------------------------------------------------------------+ |
|                                                                  |
|                                    [Cancel]  [Post Question]    |
+------------------------------------------------------------------+
```

**Success State:**
```
+------------------------------------------------------------------+
|                    ✓ QUESTION SUBMITTED                          |
+------------------------------------------------------------------+
|                                                                  |
|  Your question has been submitted for review.                   |
|  It will appear in the Q&A section after moderation.            |
|                                                                  |
|  ⏳ Pending Review                                               |
|                                                                  |
|  You can view your pending questions in the "My Questions"      |
|  section.                                                       |
|                                                                  |
|                              [View My Questions]  [Close]       |
|                                                                  |
+------------------------------------------------------------------+
```

**Loading State (Submitting):**
```
+------------------------------------------------------------------+
|                    POST A QUESTION (Modal)                       |
+------------------------------------------------------------------+
| [X Close - disabled]                                             |
|                                                                  |
| Title *                                                          |
| +--------------------------------------------------------------+ |
| | How do neural networks learn?                                | |
| +--------------------------------------------------------------+ |
|                                               150 / 200 characters|
|                                                                  |
| Description *                                                    |
| +--------------------------------------------------------------+ |
| | I understand the basic concept but...                        | |
| +--------------------------------------------------------------+ |
|                                              800 / 2000 characters|
|                                                                  |
| Related Module (Optional)                                        |
| +--------------------------------------------------------------+ |
| | Module 3: Neural Networks                                    | |
| +--------------------------------------------------------------+ |
|                                                                  |
|                         [Cancel]  [⏳ Posting...]               |
|                                                                  |
+------------------------------------------------------------------+
```

### Navigation Flow

- **Entry Points:**
  - Course Q&A page → "Ask a Question" button
  - Q&A list empty state → "Post your first question" CTA

- **Exit Points:**
  - Success → Redirects to Q&A list with pending filter
  - Cancel → Returns to Q&A list
  - Close (X) → Returns to Q&A list

- **Related Screens:**
  - Story 7.3: Q&A Search & Browse (parent page)
  - Story 7.5: Teacher Q&A Moderation (where question appears for review)

### Accessibility Notes

- Modal traps focus (cannot tab out)
- Close button has `aria-label="Close dialog"`
- Character counters announced by screen readers
- Error messages have `role="alert"`
- Form labels properly associated with inputs

---
