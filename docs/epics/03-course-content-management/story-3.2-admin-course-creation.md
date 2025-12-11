# Story 3.2: Admin Course Creation Interface

**Epic:** Epic 3 - Course Content Management & Catalog

**User Story:**
As an **administrator**, I want **to create new courses with basic information**, So that **I can begin building course content for the platform**.

## Acceptance Criteria

**Given** I am logged in as an admin
**When** I navigate to `/admin/courses/new`
**Then** I see a course creation form with: Title, Slug (auto-generated), Short Description, Description (rich text), Thumbnail upload, Status dropdown
**And** Slug is auto-generated from title and validated for uniqueness
**And** Thumbnail uploads to Supabase Storage `course-thumbnails/` bucket
**And** On submit, course is created with `status = 'draft'` and redirects to edit page
**And** Form validation ensures required fields and accessibility

## Requirements Covered
- FR79: Admins can create courses
- FR81: Define course metadata

## UI Wireframe

```
┌────────────────────────────────────────────────────────────────────────────┐
│  [Logo]  AI Made For All  [Admin]  Dashboard  Courses  Users  Settings [≡] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │  Admin / Courses / New Course                                        │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │                    Create New Course                                   ││
│  └────────────────────────────────────────────────────────────────────────┘│
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │                                                                        ││
│  │  Basic Information                                                     ││
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  ││
│  │                                                                        ││
│  │  Course Title *                                                        ││
│  │  ┌──────────────────────────────────────────────────────────┐         ││
│  │  │ Introduction to AI Fundamentals                          │         ││
│  │  └──────────────────────────────────────────────────────────┘         ││
│  │  [i] This will be the main title displayed to students                ││
│  │                                                                        ││
│  │  URL Slug *                                                            ││
│  │  ┌──────────────────────────────────────────────────────────┐         ││
│  │  │ intro-to-ai-fundamentals                                 │ [↻]     ││
│  │  └──────────────────────────────────────────────────────────┘         ││
│  │  [i] Auto-generated from title. Edit to customize URL.                ││
│  │  Preview: /courses/intro-to-ai-fundamentals                           ││
│  │                                                                        ││
│  │  Short Description *                                                   ││
│  │  ┌──────────────────────────────────────────────────────────┐         ││
│  │  │ Learn the essential basics of artificial intelligence    │         ││
│  │  │ and discover how AI is shaping our world.                │         ││
│  │  └──────────────────────────────────────────────────────────┘         ││
│  │  120 / 150 characters                                                 ││
│  │  [i] Shown in course catalog cards                                    ││
│  │                                                                        ││
│  │  Full Description *                                                    ││
│  │  ┌──────────────────────────────────────────────────────────┐         ││
│  │  │ [B] [I] [U] [•] [#] [Link] [Image]                      │         ││
│  │  ├──────────────────────────────────────────────────────────┤         ││
│  │  │                                                          │         ││
│  │  │ This comprehensive introduction to artificial           │         ││
│  │  │ intelligence will guide you through fundamental         │         ││
│  │  │ concepts, real-world applications, and hands-on         │         ││
│  │  │ exercises...                                             │         ││
│  │  │                                                          │         ││
│  │  │                                                          │         ││
│  │  └──────────────────────────────────────────────────────────┘         ││
│  │  [i] Rich text editor for detailed course information                 ││
│  │                                                                        ││
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  ││
│  │                                                                        ││
│  │  Course Thumbnail *                                                    ││
│  │                                                                        ││
│  │  ┌──────────────────┐                                                 ││
│  │  │                  │                                                 ││
│  │  │   [Preview]      │   ┌────────────────────────────┐               ││
│  │  │   Image or       │   │  Choose File               │               ││
│  │  │   Placeholder    │   └────────────────────────────┘               ││
│  │  │                  │                                                 ││
│  │  └──────────────────┘   [i] Recommended: 1200x630px                  ││
│  │                          Max size: 5MB, JPG/PNG                       ││
│  │                                                                        ││
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  ││
│  │                                                                        ││
│  │  Course Status *                                                       ││
│  │  ┌────────────────────┐                                               ││
│  │  │ Draft          ▼   │                                               ││
│  │  └────────────────────┘                                               ││
│  │  Options: Draft, Published, Archived                                  ││
│  │  [i] Draft courses are only visible to admins                         ││
│  │                                                                        ││
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  ││
│  │                                                                        ││
│  │  [validation error message area]                                      ││
│  │                                                                        ││
│  │  ┌─────────────────────┐  ┌──────────────────┐  ┌─────────────┐     ││
│  │  │  Create Course      │  │  Save as Draft   │  │  Cancel     │     ││
│  │  └─────────────────────┘  └──────────────────┘  └─────────────┘     ││
│  │                                                                        ││
│  └────────────────────────────────────────────────────────────────────────┘│
│                                                                              │
└────────────────────────────────────────────────────────────────────────────┘

After Course Creation - Redirect to Edit Page:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

┌────────────────────────────────────────────────────────────────────────────┐
│  [✓] Course Created Successfully!                                          │
│                                                                              │
│  You can now add metadata, modules, and content to your course.            │
│  ┌─────────────────────────┐  ┌────────────────────────┐                  │
│  │  Continue to Edit       │  │  Back to Courses       │                  │
│  └─────────────────────────┘  └────────────────────────┘                  │
└────────────────────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Admin navigation bar with clear admin indicator and menu items
- Breadcrumb navigation showing current location (Admin > Courses > New Course)
- Page heading with clear purpose ("Create New Course")
- Form organized into logical sections with dividers
- Basic Information section:
  - Course title input (required field marked with *)
  - URL slug with auto-generation from title and refresh button
  - Slug preview showing full URL path
  - Short description with character counter (150 char limit)
  - Helper text explaining where short description appears
  - Full description with rich text editor toolbar (bold, italic, bullets, links, images)
  - Helper text for each field explaining its purpose
- Thumbnail upload section:
  - Visual preview area showing current/placeholder image
  - File upload button
  - Technical specifications (dimensions, file size, formats)
  - Helper text with recommendations
- Course status dropdown (Draft/Published/Archived)
  - Default: Draft
  - Helper text explaining visibility rules
- Form validation error display area
- Three action buttons with clear hierarchy:
  - Primary: "Create Course" (creates and redirects to edit page)
  - Secondary: "Save as Draft" (saves without redirecting)
  - Tertiary: "Cancel" (returns to course list)
- Success notification after creation
- Redirect options to continue editing or return to list
- Clean, spacious admin interface with consistent spacing
- Clear visual hierarchy with section dividers
- Accessibility: proper labels, ARIA attributes, keyboard navigation
- Form autosave indicators (optional enhancement)
- Responsive layout adapting to different screen sizes

## Implementation Notes
