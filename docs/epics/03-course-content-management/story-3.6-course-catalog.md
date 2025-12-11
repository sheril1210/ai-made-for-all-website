# Story 3.6: Public Course Catalog with SSR

**Epic:** Epic 3 - Course Content Management & Catalog

**User Story:**
As a **user (any role)**, I want **to browse a course catalog**, So that **I can discover courses relevant to my learning goals**.

## Acceptance Criteria

**Given** I navigate to `/courses`
**When** the page loads
**Then** I see SSR catalog with grid layout (3 col desktop, 2 tablet, 1 mobile) showing: thumbnail, title, short description, Dreyfus stage, age groups, enroll/view button, enrollment count
**And** Filtering by: Dreyfus Stage, Age Group, Region (combined with AND logic, persisted in URL)
**And** Sorting by: Most Recent (default), Most Popular, Title A-Z
**And** Real-time search (debounced 300ms) on title and description
**And** Only published, non-deleted courses shown (`status = 'published' AND deleted_at IS NULL`)
**And** Authenticated users see "Continue" for enrolled courses
**And** Non-authenticated users redirected to login on enroll
**And** Performance: SSR/SSG with ISR (60s revalidate), Next.js Image optimization, pagination if >20 courses
**And** Accessibility: keyboard navigation, focus indicators, ARIA labels
**And** Loads in < 2 seconds (NFR4)

## Requirements Covered
- FR12: Browse available courses
- FR13: View course previews
- NFR1, NFR4-5: Page load performance

## UI Wireframe

```
┌────────────────────────────────────────────────────────────────────────────┐
│  [Logo]  AI Made For All        Courses  Resources  About    [Avatar] [≡]  │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────┐        │
│  │                      Explore AI Courses                        │        │
│  │         Discover courses designed for your learning journey    │        │
│  └────────────────────────────────────────────────────────────────┘        │
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │  [🔍] Search courses...                                 [Search]     │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │  Filter by:                                                          │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  Sort by:    │  │
│  │  │ Dreyfus ▼    │  │ Age Group ▼  │  │ Region ▼     │  ┌─────────┐ │  │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  │Recent ▼ │ │  │
│  │  • Novice                                                └─────────┘ │  │
│  │  • Advanced Beginner                                                 │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
│  42 courses found                                                           │
│                                                                              │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐         │
│  │ ┌──────────────┐ │  │ ┌──────────────┐ │  │ ┌──────────────┐ │         │
│  │ │              │ │  │ │              │ │  │ │              │ │         │
│  │ │  Thumbnail   │ │  │ │  Thumbnail   │ │  │ │  Thumbnail   │ │         │
│  │ │   Image      │ │  │ │   Image      │ │  │ │   Image      │ │         │
│  │ │              │ │  │ │              │ │  │ │              │ │         │
│  │ └──────────────┘ │  │ └──────────────┘ │  │ └──────────────┘ │         │
│  │                  │  │                  │  │                  │         │
│  │ [Novice]         │  │ [Adv Beginner]   │  │ [Competent]      │         │
│  │                  │  │                  │  │                  │         │
│  │ Intro to AI      │  │ Machine Learning │  │ Neural Networks  │         │
│  │ Fundamentals     │  │ Basics           │  │ Deep Dive        │         │
│  │                  │  │                  │  │                  │         │
│  │ Learn the basics │  │ Explore ML       │  │ Advanced neural  │         │
│  │ of artificial    │  │ algorithms and   │  │ network concepts │         │
│  │ intelligence...  │  │ applications...  │  │ and practice...  │         │
│  │                  │  │                  │  │                  │         │
│  │ [10-13] [14-17]  │  │ [14-17] [18-22]  │  │ [18-22]          │         │
│  │                  │  │                  │  │                  │         │
│  │ 👥 1,234 enrolled│  │ 👥 856 enrolled  │  │ 👥 342 enrolled  │         │
│  │                  │  │                  │  │                  │         │
│  │ ┌──────────────┐ │  │ ┌──────────────┐ │  │ ┌──────────────┐ │         │
│  │ │   Enroll     │ │  │ │  Continue    │ │  │ │   Enroll     │ │         │
│  │ └──────────────┘ │  │ └──────────────┘ │  │ └──────────────┘ │         │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘         │
│                                                                              │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐         │
│  │ ┌──────────────┐ │  │ ┌──────────────┐ │  │ ┌──────────────┐ │         │
│  │ │              │ │  │ │              │ │  │ │              │ │         │
│  │ │  Thumbnail   │ │  │ │  Thumbnail   │ │  │ │  Thumbnail   │ │         │
│  │ │   Image      │ │  │ │   Image      │ │  │ │   Image      │ │         │
│  │ │              │ │  │ │              │ │  │ │              │ │         │
│  │ └──────────────┘ │  │ └──────────────┘ │  │ └──────────────┘ │         │
│  │ [Course Card]    │  │ [Course Card]    │  │ [Course Card]    │         │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘         │
│                                                                              │
│  ┌──────────────────────────────────────────────┐                          │
│  │     ← Previous    1  2  3  4  5  Next →      │                          │
│  └──────────────────────────────────────────────┘                          │
│                                                                              │
└────────────────────────────────────────────────────────────────────────────┘

Responsive Layouts:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Desktop (3 columns):
┌──────┐ ┌──────┐ ┌──────┐
│Course│ │Course│ │Course│
└──────┘ └──────┘ └──────┘

Tablet (2 columns):
┌──────┐ ┌──────┐
│Course│ │Course│
└──────┘ └──────┘

Mobile (1 column):
┌──────┐
│Course│
└──────┘
│Course│
└──────┘
```

**Key UI Elements:**
- Top navigation bar with branding and user menu
- Hero section with welcoming heading and description
- Prominent search bar with live/debounced search (300ms delay)
- Filter panel with three dropdowns: Dreyfus Stage, Age Group, Region
- Active filter chips displayed below dropdowns
- Sort dropdown with options: Most Recent (default), Most Popular, Title A-Z
- Results count display showing number of courses found
- Responsive grid layout (3 columns desktop, 2 tablet, 1 mobile)
- Course cards featuring:
  - Course thumbnail image (optimized with Next.js Image)
  - Dreyfus stage badge prominently displayed
  - Course title (clear, readable typography)
  - Short description (truncated with ellipsis)
  - Age group badges showing target audience
  - Enrollment count with icon
  - Primary CTA button: "Enroll" (new) or "Continue" (enrolled)
- Different button states for enrolled vs. non-enrolled users
- Pagination controls at bottom (if more than 20 courses)
- Clean white space, warm color accents
- Accessible keyboard navigation and ARIA labels
- SSR/SSG with ISR (60-second revalidation) for performance
- Loading states for search and filter operations

## Implementation Notes
