# Story 4.10: Module Progress Visualization

**Epic:** Epic 4 - Learning Module Delivery & Navigation

As a **student**,
I want **clear visualizations of my progress**,
So that **I can see how far I've come and stay motivated**.

**Acceptance Criteria:**

**Given** I am viewing a course or my dashboard
**When** I see progress indicators
**Then** The following visualizations are displayed:

**Course-Level Progress (Dashboard & Course Page):**
- Circular progress indicator or progress bar
- Shows percentage: "65% complete"
- Visual fill (gradient or solid color)
- Completion fraction: "7 of 10 modules completed"
- Animates when progress updates (smooth fill animation per UXR40)

**Module-Level Progress (Course Page):**
- Module list with status indicators:
  - ✅ **Completed modules**: Green checkmark, 100% complete
  - ▶️ **In-progress modules**: Partial fill, percentage shown
  - ⭕ **Not started modules**: Empty circle or grey icon
  - 🔒 **Locked modules**: Lock icon, greyed out
- Progress bar for in-progress modules (horizontal bar showing watch %)

**Module Detail Progress (Module Page):**
- Video progress bar (integrated with video player - Story 4.3)
- Text scroll progress (if text module): "X% read"
- Estimated time remaining: "5 minutes remaining"
- Session time: "You've been learning for 12 minutes"

**Dashboard Progress Summary:**
- "Continue Learning" widget (Story 4.6) shows current module progress
- "My Courses" section shows progress for each enrolled course
- Overall learning progress (all courses aggregated):
  - Total modules completed
  - Total time spent
  - Current Dreyfus stage progress (Epic 6)

**And** Progress bar design (per UXR13, UXR40):
- Smooth fill animation (150-250ms ease-out)
- Warm, supportive colors (blue-green gradient per UXR22)
- Clear percentage labels
- Responsive (scales to container width)
- Accessible (ARIA progressbar role, label, value)

**And** Dreyfus progression visualization (Epic 6 dependency):
- Placeholder in this epic for Dreyfus progress indicator
- Epic 6 will implement full Dreyfus visualizer
- For now: Show current stage as badge ("Beginner", "Intermediate")

**And** Progress celebratio (per UXR18, UXR34):
- When course progress reaches milestones (25%, 50%, 75%, 100%):
  - Animated celebration (confetti, progress bar fills with animation)
  - Encouraging message: "Halfway there!", "Almost done!", "Course completed!"
  - Celebration respects `prefers-reduced-motion` (disable animations if requested per UXR26)

**And** Real-time updates:
- Progress visualizations update immediately after module completion
- React Query optimistic updates or polling (30-60s interval per AR37)
- No page refresh needed to see updated progress

**And** Component structure:
```tsx
// Custom Progress Bar Component
const ProgressBar = ({ percentage, label, animated = true }) => (
  <div className="w-full bg-neutral-200 rounded-full h-4" role="progressbar" aria-valuenow={percentage} aria-valuemin="0" aria-valuemax="100" aria-label={label}>
    <div
      className={`bg-gradient-to-r from-blue-500 to-green-500 h-4 rounded-full ${animated ? 'transition-all duration-300 ease-out' : ''}`}
      style={{ width: `${percentage}%` }}
    >
      <span className="sr-only">{percentage}% complete</span>
    </div>
    <p className="text-sm text-center mt-1">{percentage}% complete</p>
  </div>
);
```

**And** Accessibility:
- Progress bars use ARIA `progressbar` role
- `aria-valuenow`, `aria-valuemin`, `aria-valuemax` attributes
- Screen reader announces percentage
- Color is not the only indicator (percentage text + icons)

**And** Performance:
- Progress calculations are cached (React Query)
- Queries are optimized (indexed columns)
- Progress bars render without layout shift (CLS < 0.1 per NFR8)

---

## UI Wireframe

```
DASHBOARD PROGRESS SUMMARY:
┌──────────────────────────────────────────────────────────────────────┐
│  Your Learning Progress                                             │
│  ─────────────────────                                              │
│                                                                       │
│  ┌──────────────────┐   Overall Statistics                          │
│  │        ◐         │   ━━━━━━━━━━●─────  52% Complete             │
│  │       52%        │                                               │
│  │                  │   23 of 45 modules completed                  │
│  │   CIRCULAR       │   87 hours of learning                        │
│  │   PROGRESS       │   Current Stage: Intermediate 🌿             │
│  │                  │                                               │
│  └──────────────────┘                                               │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘

COURSE PAGE - MODULE LIST:
┌──────────────────────────────────────────────────────────────────────┐
│  Introduction to AI                                                  │
│  ━━━━━━━━━━━━●────────  65% complete (7 of 10 modules)             │
│                                                                       │
│  Modules:                                                            │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │ ✅  Module 1: AI Basics                          100%  12min │    │
│  │     ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━                   │    │
│  ├─────────────────────────────────────────────────────────────┤    │
│  │ ✅  Module 2: Machine Learning                   100%  18min │    │
│  │     ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━                   │    │
│  ├─────────────────────────────────────────────────────────────┤    │
│  │ ▶️  Module 3: Neural Networks                     68%   5min │    │
│  │     ━━━━━━━━━━━━━●────────────────────   (In Progress)     │    │
│  ├─────────────────────────────────────────────────────────────┤    │
│  │ ⭕  Module 4: Deep Learning                        0%  15min │    │
│  │     ────────────────────────────────────                    │    │
│  ├─────────────────────────────────────────────────────────────┤    │
│  │ 🔒  Module 5: Natural Language Processing         0%  20min │    │
│  │     ──────────────────────────────────── (Locked)           │    │
│  └─────────────────────────────────────────────────────────────┘    │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘

MODULE DETAIL PAGE PROGRESS:
┌──────────────────────────────────────────────────────────────────────┐
│  Module 3: Neural Networks                                           │
│  ━━━━━━━━━━━━━●──────────  68% complete                            │
│                                                                       │
│  Video Progress: 12:45 / 18:30 watched                              │
│  ━━━━━━━━━━━━━━━━━●─────────────────────────                       │
│                                                                       │
│  ⏱️  Estimated time remaining: 5 minutes                            │
│  📊  You've been learning for 12 minutes                            │
│                                                                       │
│  [Mark as Complete]                                                  │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘

MILESTONE CELEBRATION:
┌──────────────────────────────────────────────────────────────────────┐
│                          *  *  *                                     │
│                     *          *     *                               │
│                  *                      *                            │
│                                                                       │
│                      🎉  Halfway there! 🎉                          │
│                                                                       │
│            You've completed 50% of this course!                      │
│                     Keep up the great work!                          │
│                                                                       │
│                  *                      *                            │
│                     *          *     *                               │
│                          *  *  *                                     │
└──────────────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Circular progress indicator with percentage (dashboard)
- Horizontal progress bar with gradient fill (blue-green)
- Module list with status icons:
  - ✅ Completed (green checkmark, 100%)
  - ▶️ In Progress (partial fill, percentage shown)
  - ⭕ Not Started (empty circle, 0%)
  - 🔒 Locked (lock icon, greyed out)
- Percentage labels and completion fractions
- Estimated time remaining for each module
- Smooth fill animations (150-250ms ease-out)
- Session time tracker
- Overall statistics summary
- Dreyfus stage indicator
- Milestone celebrations (25%, 50%, 75%, 100%)
- Confetti animation for achievements
- Accessible ARIA progressbar attributes
- Responsive design (scales to container)
- Respects prefers-reduced-motion

---
