# Story 3.7: Course Preview & Detail Pages

**Epic:** Epic 3 - Course Content Management & Catalog

**User Story:**
As a **user**, I want **to view detailed course information before enrolling**, So that **I can make an informed decision about whether to enroll**.

## Acceptance Criteria

**Given** I click on a course from catalog
**When** I navigate to `/courses/{slug}`
**Then** I see: Hero section (thumbnail, title, description, badges, enroll CTA), Course overview (full description, learning outcomes, prerequisites), Module list (accordion showing all modules with duration, content type, locked state)
**And** SSR for SEO, loads in < 2 seconds, metadata includes Open Graph tags
**And** Non-authenticated: can view info, enroll redirects to login
**And** Authenticated not enrolled: can view, enroll with prerequisite check
**And** Enrolled: "Continue Course" shown, progress displayed on modules
**And** Prerequisite validation blocks enrollment if incomplete with clear message
**And** Regional content indication shows which regions course targets
**And** Accessibility: semantic HTML, keyboard navigation, ARIA attributes
**And** 404 handling for missing/unpublished courses

## Requirements Covered
- FR13: View course previews with objectives and prerequisites
- FR23: Preview course content before enrollment
- NFR4: Page load performance

## UI Wireframe

```
┌────────────────────────────────────────────────────────────────────────────┐
│  [Logo]  AI Made For All        Courses  Resources  About    [Avatar] [≡]  │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────┐    │
│  │                                                                      │    │
│  │  ┌──────────────────────────────────────────┐                      │    │
│  │  │                                          │   [Novice]            │    │
│  │  │         Course Thumbnail                 │                      │    │
│  │  │           Hero Image                     │   Introduction to    │    │
│  │  │           (Large)                        │   AI Fundamentals    │    │
│  │  │                                          │                      │    │
│  │  └──────────────────────────────────────────┘   [10-13] [14-17]    │    │
│  │                                                                      │    │
│  │  Learn the essential basics of artificial intelligence and         │    │
│  │  discover how AI is shaping our world. Perfect for beginners!      │    │
│  │                                                                      │    │
│  │  👥 1,234 students enrolled  |  ⏱️ 6 weeks  |  📚 12 modules        │    │
│  │                                                                      │    │
│  │  ┌────────────────────────┐  ┌────────────────────────┐            │    │
│  │  │   Enroll in Course     │  │  Save for Later  ♡    │            │    │
│  │  └────────────────────────┘  └────────────────────────┘            │    │
│  │                                                                      │    │
│  └────────────────────────────────────────────────────────────────────┘    │
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │  About This Course                                                   │  │
│  ├──────────────────────────────────────────────────────────────────────┤  │
│  │                                                                      │  │
│  │  This comprehensive introduction to artificial intelligence will   │  │
│  │  guide you through fundamental concepts, real-world applications,  │  │
│  │  and hands-on exercises. You'll learn what AI is, how it works,    │  │
│  │  and how it impacts our daily lives.                               │  │
│  │                                                                      │  │
│  │  By the end of this course, you'll be able to:                     │  │
│  │  • Understand core AI concepts and terminology                     │  │
│  │  • Identify AI applications in everyday technology                 │  │
│  │  • Recognize ethical considerations in AI development              │  │
│  │  • Create simple AI-powered projects                               │  │
│  │                                                                      │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │  Prerequisites                                                       │  │
│  ├──────────────────────────────────────────────────────────────────────┤  │
│  │  ✓ None - This is a beginner-friendly course                       │  │
│  │  ✓ Basic computer literacy recommended                             │  │
│  │  ✓ Curiosity and eagerness to learn!                               │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │  Course Modules                                                      │  │
│  ├──────────────────────────────────────────────────────────────────────┤  │
│  │                                                                      │  │
│  │  ▼ Module 1: What is AI?                           ⏱️ 45 min  [📹] │  │
│  │    │                                                                │  │
│  │    ├─ Introduction to Artificial Intelligence                      │  │
│  │    ├─ History of AI                                                │  │
│  │    ├─ Quiz: AI Basics                                              │  │
│  │    └─ Discussion: AI in Your Life                                  │  │
│  │                                                                      │  │
│  │  ▶ Module 2: How AI Learns                         ⏱️ 60 min  [🔒] │  │
│  │                                                                      │  │
│  │  ▶ Module 3: AI in Everyday Life                   ⏱️ 50 min  [🔒] │  │
│  │                                                                      │  │
│  │  ▶ Module 4: Machine Learning Basics               ⏱️ 70 min  [🔒] │  │
│  │                                                                      │  │
│  │  ▶ Module 5: AI Ethics and Responsibility          ⏱️ 55 min  [🔒] │  │
│  │                                                                      │  │
│  │  ▶ Module 6: Your First AI Project                 ⏱️ 90 min  [🔒] │  │
│  │                                                                      │  │
│  │  [... and 6 more modules]                                          │  │
│  │                                                                      │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │  Regional Availability                                               │  │
│  ├──────────────────────────────────────────────────────────────────────┤  │
│  │  🌍 Available in: North America, Europe, Asia-Pacific               │  │
│  │                                                                      │  │
│  │  Content tailored for regional examples and case studies            │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │  Instructor                                                          │  │
│  ├──────────────────────────────────────────────────────────────────────┤  │
│  │  [Avatar] Dr. Sarah Johnson                                         │  │
│  │           AI Education Specialist                                   │  │
│  │           10+ years teaching AI to students worldwide               │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
│  ┌────────────────────────┐  ┌────────────────────────┐                    │
│  │   Enroll in Course     │  │  ← Back to Catalog     │                    │
│  └────────────────────────┘  └────────────────────────┘                    │
│                                                                              │
└────────────────────────────────────────────────────────────────────────────┘

Enrolled User View (Variation):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Hero Section CTA becomes:
┌────────────────────────┐  ┌────────────────────────┐
│  Continue Course  →    │  │  View Certificate      │
└────────────────────────┘  └────────────────────────┘

Module List shows progress:
▼ Module 1: What is AI?                    [✓ 100%]  ⏱️ 45 min
  ├─ ✓ Introduction to Artificial Intelligence
  ├─ ✓ History of AI
  ├─ ✓ Quiz: AI Basics (Score: 95%)
  └─ ✓ Discussion: AI in Your Life

▼ Module 2: How AI Learns                  [▶ 40%]   ⏱️ 60 min
  ├─ ✓ Understanding Learning Algorithms
  ├─ → Training AI Models (In Progress)
  └─ 🔒 Quiz: Machine Learning

▶ Module 3: AI in Everyday Life            [🔒 0%]   ⏱️ 50 min
```

**Key UI Elements:**
- Top navigation bar with site-wide menu and user account
- Hero section featuring:
  - Large, prominent course thumbnail image
  - Dreyfus stage badge (Novice, Advanced Beginner, etc.)
  - Course title with clear hierarchy
  - Age group badges showing target audience
  - Compelling course description/tagline
  - Course stats: enrollment count, duration, module count
  - Primary CTA: "Enroll in Course" (or "Continue Course" if enrolled)
  - Secondary action: "Save for Later" with heart icon
- "About This Course" section with full description and learning outcomes
- "Prerequisites" section showing requirements with checkmarks
- Expandable module list (accordion pattern) displaying:
  - Module title, duration, content type icons
  - Expanded view shows lesson breakdown
  - Lock icon for unavailable modules
  - Progress indicators for enrolled users (checkmarks, percentages)
  - Current lesson indicator with arrow for enrolled users
- "Regional Availability" section with globe icon and regions
- Optional instructor bio section
- Bottom action buttons: Primary enroll/continue and back to catalog link
- Different UI states for:
  - Non-authenticated users (redirect to login on enroll)
  - Authenticated but not enrolled (show enroll with prerequisite check)
  - Enrolled users (show progress, continue button, unlocked modules)
- SSR for SEO with Open Graph metadata
- Clean, spacious layout with clear content hierarchy
- Warm, supportive color scheme

## Implementation Notes
