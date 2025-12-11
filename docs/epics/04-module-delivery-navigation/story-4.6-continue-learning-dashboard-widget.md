# Story 4.6: "Continue Learning" Dashboard Widget

**Epic:** Epic 4 - Learning Module Delivery & Navigation

As a **student**,
I want **a "Continue Learning" button on my dashboard**,
So that **I can resume my last course with one click**.

**Acceptance Criteria:**

**Given** I am logged in as a student
**When** I view my dashboard (`/dashboard/student`)
**Then** I see a "Continue Learning" widget prominently displayed:

**Widget Location:**
- Top of dashboard (hero section)
- Large, prominent CTA button
- Above course list and other dashboard content

**Widget Content:**
- **If I have in-progress courses:**
  - Course thumbnail (of last accessed course)
  - Course title
  - Module title (of last accessed module)
  - Progress indicator: "Module X of Y" or "X% complete"
  - "Continue Learning" button (primary CTA)
  - Visual bookmark or indicator showing my position

- **If I have no in-progress courses:**
  - Empty state: "Start learning today!"
  - "Browse Courses" button
  - Illustration or placeholder

**Widget Behavior:**
- Clicking "Continue Learning":
  - Navigates directly to my last accessed module
  - URL: `/courses/{last-course-slug}/modules/{last-module-slug}`
  - No intermediate steps (zero-thought continuation per UXR11)

**And** Last accessed module logic:
- Query `module_progress` for my user:
  - `ORDER BY last_accessed_at DESC LIMIT 1`
  - Returns the most recently accessed module
- If last module was completed:
  - Show next incomplete module in the same course
  - If course complete: Show next incomplete course
  - If all complete: Show congratulations + "Start New Course" CTA

**And** Multiple in-progress courses:
- If I have multiple in-progress courses:
  - Widget shows the most recently accessed course/module
  - "My Courses" section below shows all in-progress courses
  - Each course card has its own "Continue" button

**And** Widget updates:
- Real-time updates when I complete a module (React Query polling or optimistic updates)
- When I navigate away from a module, dashboard is updated on return
- No stale data (cache invalidation after progress updates)

**And** UX Design (per UXR20):
- Giant "Continue Learning" button (visually prominent)
- Warm, encouraging design (not cold or corporate)
- "Picking up where I left off is easy" feeling
- Visual continuity (thumbnail, progress bar)

**And** Accessibility:
- "Continue Learning" button is keyboard accessible (first tab stop)
- ARIA label: "Continue learning {course name}, Module {number}"
- Screen reader announces current progress
- Focus indicator clearly visible

**And** Performance:
- Dashboard loads in < 2 seconds (NFR1)
- Last accessed module query is fast (indexed)
- Widget is SSR or statically generated with client-side updates

**And** Empty states:
- If I've never started a course: "Start your learning journey"
- If I've completed all courses: "You're all caught up! Browse new courses."

---

## UI Wireframe

```
┌──────────────────────────────────────────────────────────────────────┐
│  Student Dashboard                                                   │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │                    CONTINUE LEARNING                            │ │
│  │                                                                  │ │
│  │  ┌──────────┐  Introduction to Artificial Intelligence         │ │
│  │  │          │                                                   │ │
│  │  │  COURSE  │  Module 3: Neural Networks                       │ │
│  │  │  THUMB   │                                                   │ │
│  │  │  IMAGE   │  ━━━━━━━━━━━●─────────────  65% complete         │ │
│  │  │          │  Module 7 of 10                                  │ │
│  │  │          │                                                   │ │
│  │  └──────────┘  [ Continue Learning → ]                         │ │
│  │                                                                  │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
│  My Courses                                                          │
│  ─────────                                                           │
│                                                                       │
│  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐        │
│  │  [Thumbnail]   │  │  [Thumbnail]   │  │  [Thumbnail]   │        │
│  │                │  │                │  │                │        │
│  │  Python Basics │  │  Data Science  │  │  Web Dev 101   │        │
│  │  ━━●───── 35% │  │  ━━━●──── 12% │  │  ━━━━━━●─ 98% │        │
│  │  [Continue]    │  │  [Continue]    │  │  [Continue]    │        │
│  └────────────────┘  └────────────────┘  └────────────────┘        │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘

EMPTY STATE (No Courses):
┌──────────────────────────────────────────────────────────────────────┐
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │                                                                  │ │
│  │                       📚                                        │ │
│  │                                                                  │ │
│  │              Start your learning journey!                       │ │
│  │                                                                  │ │
│  │        Explore our courses and begin learning today.           │ │
│  │                                                                  │ │
│  │              [ Browse Courses ]                                 │ │
│  │                                                                  │ │
│  └─────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Large hero section at top of dashboard (prominent placement)
- Course thumbnail image for visual continuity
- Course title and current module name
- Progress bar showing percentage complete
- Module count indicator (e.g., "Module 7 of 10")
- Giant "Continue Learning" primary CTA button
- Warm, encouraging design aesthetic
- Below: "My Courses" section showing all in-progress courses
- Each course card has its own "Continue" button
- Progress bars for each course
- Empty state with illustration and "Browse Courses" CTA
- Zero-click continuation - direct link to last module
- First keyboard tab stop for accessibility

---
