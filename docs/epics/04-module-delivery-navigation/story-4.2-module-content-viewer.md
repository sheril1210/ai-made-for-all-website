# Story 4.2: Module Content Viewer

**Epic:** Epic 4 - Learning Module Delivery & Navigation

As a **student**,
I want **to view module content in a clean, focused layout**,
So that **I can learn without distractions**.

**Acceptance Criteria:**

**Given** I am enrolled in a course
**When** I navigate to `/courses/{course-slug}/modules/{module-slug}`
**Then** I see a module content page with:

**Page Layout:**
- Clean, focused design (minimal distractions)
- Left sidebar (optional, collapsible):
  - Course title
  - Module list (with completion checkmarks)
  - Current module highlighted
- Main content area:
  - Module title (H1)
  - Module description (if provided)
  - Primary content (video or text)
  - Supplementary files (if any) - download links
- Right sidebar (optional):
  - Progress indicator for current module
  - Estimated time remaining
  - "Mark as Complete" button

**Content Display (Based on content_type):**
- If `content_type = 'video'`:
  - Video player (Story 4.3)
  - Video title and description below
- If `content_type = 'text'`:
  - Rich text content rendered as HTML
  - Proper typography (readable font, line spacing)
  - Code blocks with syntax highlighting (if applicable)
  - Embedded images (from Supabase Storage)
- If `content_type = 'mixed'`:
  - Video at top
  - Text content below video
  - Both are part of the learning experience

**And** Regional content is displayed:
- If module has `regional_content` (from Epic 3, Story 3.9):
  - Regional examples are shown in sequence
  - User's region preference determines order (UAE/India examples first)
  - Global examples always shown

**And** Supplementary files are displayed:
- If module has files in `module_files` table:
  - List of downloadable files (PDFs, documents)
  - File name, type icon, file size
  - Download button for each file
  - Files are served from Supabase Storage with authenticated access

**And** Page loads quickly (NFR2):
- Initial load < 2 seconds
- Video/images lazy-loaded
- Text content rendered immediately (SSR or client-side)
- Progress indicator shows loading state

**And** Navigation controls:
- "Previous Module" button (if not first module)
- "Next Module" button (if not last module)
- Breadcrumb: Course > Module
- "Back to Course" link

**And** Progress tracking starts:
- When page loads, a `learning_session` record is created (session_start = now())
- `module_progress` record is created or updated:
  - `status = 'in_progress'` (if not already completed)
  - `last_accessed_at = now()`
  - `started_at = now()` (if first time)
- Session tracking runs in background (Story 4.5)

**And** Access control:
- I must be enrolled in the course to access modules
- If not enrolled: Redirect to course page with "Enroll to access" message
- If module is locked (sequential access): Show "Complete previous modules first"

**And** Accessibility:
- Semantic HTML (proper heading hierarchy)
- Keyboard navigation (skip to content, navigate between modules)
- ARIA labels for interactive elements
- Screen reader friendly
- Focus indicators

**And** Responsive design:
- Desktop: Full layout with sidebars
- Tablet: Collapsible sidebars
- Mobile: Stack layout, hamburger menu for module list

---

## UI Wireframe

```
┌─────────────────────────────────────────────────────────────────────────┐
│ Header: AI Made For All                    [User Menu] [Notifications]  │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌──────────────┐  ┌─────────────────────────────────┐  ┌────────────┐ │
│  │              │  │                                 │  │            │ │
│  │  COURSE      │  │   Module Title (H1)             │  │  PROGRESS  │ │
│  │  SIDEBAR     │  │   ─────────────────             │  │            │ │
│  │              │  │                                 │  │   ●─────   │ │
│  │  Course:     │  │   Short module description text │  │   65%      │ │
│  │  Intro to AI │  │                                 │  │            │ │
│  │              │  │   ┌───────────────────────────┐ │  │  Module 3  │ │
│  │  Modules:    │  │   │                           │ │  │  of 10     │ │
│  │  ✓ 1. Basics │  │   │   VIDEO PLAYER            │ │  │            │ │
│  │  ✓ 2. ML     │  │   │                           │ │  │  Time:     │ │
│  │  ▶ 3. Neural │  │   │   [▶ Play]  [🔊] [⚙️]    │ │  │  5 mins    │ │
│  │    Networks  │  │   │                           │ │  │  left      │ │
│  │  ⭕ 4. Deep  │  │   │   ━━━━━━━━━○──────────    │ │  │            │ │
│  │    Learning  │  │   │   12:45 / 18:30           │ │  │  [Mark     │ │
│  │  🔒 5. NLP   │  │   └───────────────────────────┘ │  │   Complete]│ │
│  │              │  │                                 │  │            │ │
│  │  [Collapse]  │  │   Supplementary Materials       │  └────────────┘ │
│  │              │  │   📄 Module Notes.pdf (2.1 MB)  │                 │
│  └──────────────┘  │   📊 Slides.pdf (5.3 MB)        │                 │
│                    │   [Download]    [Download]      │                 │
│                    │                                 │                 │
│                    │   [← Previous Module]           │                 │
│                    │          [Next Module →]        │                 │
│                    │                                 │                 │
│                    └─────────────────────────────────┘                 │
│                                                                          │
│  Breadcrumb: Home > Courses > Intro to AI > Module 3                   │
└─────────────────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Left sidebar with collapsible course/module navigation
- Module completion status indicators (✓ completed, ▶ current, ⭕ not started, 🔒 locked)
- Main content area with module title and description
- Video player with standard controls (play, volume, settings, progress bar)
- Supplementary files section with download buttons
- Right sidebar showing progress percentage and estimated time
- "Mark as Complete" action button
- Previous/Next module navigation
- Breadcrumb navigation for context

---
