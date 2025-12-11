# Story 4.4: Sequential Module Navigation

**Epic:** Epic 4 - Learning Module Delivery & Navigation

As a **student**,
I want **to navigate through modules in sequence**,
So that **I can progress through the course in the intended learning path**.

**Acceptance Criteria:**

**Given** I am viewing a module in a course
**When** I navigate between modules
**Then** I see navigation controls:

**Previous Module Button:**
- Visible if current module is not the first module (sequence > 1)
- Shows previous module title on hover (tooltip)
- Keyboard shortcut: Left arrow key
- Clicking navigates to previous module URL
- URL format: `/courses/{course-slug}/modules/{prev-module-slug}`

**Next Module Button:**
- Visible if current module is not the last module
- Shows next module title on hover (tooltip)
- Keyboard shortcut: Right arrow key
- Clicking navigates to next module URL
- Prominent "Continue to Next Module" CTA if current module is completed

**And** Sequential access enforcement:
- Modules must be accessed in sequence order (1, 2, 3...)
- I cannot skip ahead to module N+2 if module N is incomplete
- If I try to access a locked module directly (via URL):
  - I see a lock icon and message: "Complete previous modules to unlock"
  - Link to the next incomplete module: "Continue with Module X"
  - Breadcrumb shows my position in the course

**And** Module list sidebar:
- Shows all modules in the course
- Displays completion status:
  - ✅ Completed modules (green checkmark)
  - ▶️ Current module (highlighted, bold)
  - 🔒 Locked modules (greyed out, lock icon)
  - ⭕ Incomplete modules (no icon, clickable if unlocked)
- Clicking a module navigates to it (if unlocked)
- Locked modules show tooltip: "Complete Module X first"

**And** Course progress indicator:
- At top of module page or sidebar
- Shows: "Module X of Y" or "X% complete"
- Progress bar showing overall course completion
- Clicking progress bar navigates to course overview

**And** Automatic progression:
- When I complete the current module (assessment passed or content viewed):
  - "Next Module" button becomes prominent with animation
  - Optional: Auto-redirect to next module after 3 seconds (with cancel option)
  - Success message: "Module completed! Continue to Module X?"

**And** Module completion criteria:
- For video modules: Watch >= 90% of video (or mark as complete manually)
- For text modules: Scroll to bottom (or mark as complete manually)
- For modules with assessments: Pass the assessment (Epic 5)
- "Mark as Complete" button available for manual completion (if enabled)

**And** URL state management:
- Module URLs are clean and SEO-friendly: `/courses/ai-basics/modules/intro-to-ai`
- Browser back/forward buttons work correctly
- Refreshing page maintains state (SSR or client-side routing)
- Deep linking works (can share module URL with enrolled users)

**And** Accessibility:
- Keyboard navigation (Tab, Enter, Arrow keys)
- Screen reader announces module transitions
- Focus management when navigating
- Skip links ("Skip to next module")

**And** Performance:
- Module navigation is instant (< 100ms)
- Preload next module content in background (optional)
- No page refresh (SPA navigation with Next.js App Router)

---
