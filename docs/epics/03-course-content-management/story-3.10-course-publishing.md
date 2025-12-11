# Story 3.10: Course Publishing & Versioning

**Epic:** Epic 3 - Course Content Management & Catalog

**User Story:**
As an **administrator**, I want **to publish courses and manage draft/published states**, So that **I can prepare content privately before making it available to learners**.

## Acceptance Criteria

**Given** I am editing a course
**When** I manage course status
**Then** Draft state: `status = 'draft'`, not visible in public catalog, admins can preview
**And** Publishing: validates (title, description, ≥1 module, content_url set, metadata complete), on pass sets `status = 'published'` and `published_at = now()`, appears in catalog immediately
**And** Archiving: `status = 'archived'`, removed from catalog, existing enrollments remain active, new enrollments blocked
**And** Status transitions: Draft→Published, Published→Archived, Archived→Published, any→Draft
**And** Versioning: updates tracked via `updated_at`, no formal versions for MVP
**And** Impact: archived courses accessible to enrolled students, soft-deleted courses lose access
**And** RLS: public sees published only, admins see all
**And** Admin list shows: title, status badges, enrollment count, last updated, actions (edit, preview, publish/archive, soft delete)
**And** Soft delete: `deleted_at = now()`, hidden except admin "Deleted" tab, restorable by setting `deleted_at = NULL`

## Requirements Covered
- FR85: Publish and unpublish courses
- FR86: Manage course versions

## UI Wireframe

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Admin: Course Management                             [Profile] [Settings] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  [All Courses] [Draft] [Published] [Archived] [Deleted]                   │
│  ────────────                                                               │
│                                                                             │
│  Search courses...  [                                    ] [🔍]            │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  COURSE LISTING                                       [+ New Course]   ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │  Introduction to AI Fundamentals                 [DRAFT]        │  ││
│  │  │  5 modules  •  Last edited: Dec 10, 2025                        │  ││
│  │  │  0 enrollments                                                  │  ││
│  │  │  ⚠ Cannot publish: Missing metadata (age groups not set)       │  ││
│  │  │                    [Edit] [Preview] [Publish] [Delete]         │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │  Machine Learning Basics                        [PUBLISHED]     │  ││
│  │  │  8 modules  •  Published: Dec 1, 2025                           │  ││
│  │  │  245 enrollments                                                │  ││
│  │  │                    [Edit] [Preview] [Archive] [Unpublish]      │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │  Neural Networks Deep Dive                      [PUBLISHED]     │  ││
│  │  │  12 modules  •  Published: Nov 15, 2025                         │  ││
│  │  │  142 enrollments                                                │  ││
│  │  │                    [Edit] [Preview] [Archive] [Unpublish]      │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │  Data Science Fundamentals                      [ARCHIVED]      │  ││
│  │  │  10 modules  •  Archived: Oct 1, 2025                           │  ││
│  │  │  89 enrollments (still active)                                  │  ││
│  │  │                    [Edit] [Preview] [Republish] [Delete]       │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

PUBLISH VALIDATION MODAL:
┌────────────────────────────────────────────────────────────────────────────┐
│  ⚠ Cannot Publish Course                                              [×] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Course: "Introduction to AI Fundamentals"                                 │
│                                                                             │
│  The following requirements must be met before publishing:                 │
│                                                                             │
│  ❌ Title: OK                                                              │
│  ❌ Description: OK                                                        │
│  ❌ At least 1 module: OK (5 modules)                                     │
│  ✓ All modules have content_url set: FAILED                               │
│     • Module 3: "Real-World AI Applications" missing video                │
│     • Module 5: "Ethics in AI" missing video                              │
│  ✓ Metadata complete: FAILED                                              │
│     • Age groups: Not set                                                  │
│     • Regions: Not set                                                     │
│     • Dreyfus stage: OK (Beginner)                                         │
│                                                                             │
│  Please fix these issues before attempting to publish.                     │
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐                              │
│  │  Go to Editor    │  │     Cancel       │                              │
│  └──────────────────┘  └──────────────────┘                              │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

PUBLISH CONFIRMATION MODAL (Validation Passed):
┌────────────────────────────────────────────────────────────────────────────┐
│  ✓ Ready to Publish                                                    [×] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Course: "Introduction to AI Fundamentals"                                 │
│                                                                             │
│  All requirements met:                                                     │
│  ✓ Title and description complete                                         │
│  ✓ 5 modules with content                                                 │
│  ✓ Metadata configured (Beginner, Ages 10-17, UAE/India/Global)           │
│  ✓ All modules have valid content URLs                                    │
│                                                                             │
│  Once published, this course will:                                         │
│  • Appear in the public course catalog immediately                        │
│  • Be available for student enrollment                                    │
│  • Show published_at timestamp: Dec 11, 2025 3:45 PM                      │
│                                                                             │
│  You can still edit the course after publishing, but changes will be      │
│  visible to enrolled students immediately.                                 │
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐                              │
│  │  Publish Course  │  │     Cancel       │                              │
│  └──────────────────┘  └──────────────────┘                              │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

ARCHIVE CONFIRMATION MODAL:
┌────────────────────────────────────────────────────────────────────────────┐
│  ⚠ Archive Course?                                                     [×] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Course: "Machine Learning Basics"                                         │
│  Current Status: Published                                                 │
│  Enrollments: 245 students                                                 │
│                                                                             │
│  Archiving this course will:                                               │
│  • Remove it from the public catalog (new enrollments blocked)            │
│  • Keep existing student enrollments active                               │
│  • Allow enrolled students to continue learning                           │
│  • Set status to 'archived'                                               │
│                                                                             │
│  You can republish this course later if needed.                            │
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐                              │
│  │  Archive Course  │  │     Cancel       │                              │
│  └──────────────────┘  └──────────────────┘                              │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

UNPUBLISH / MOVE TO DRAFT MODAL:
┌────────────────────────────────────────────────────────────────────────────┐
│  ⚠ Unpublish Course?                                                   [×] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Course: "Neural Networks Deep Dive"                                       │
│  Current Status: Published                                                 │
│  Enrollments: 142 students                                                 │
│                                                                             │
│  ⚠ WARNING: Unpublishing will:                                            │
│  • Remove course from public catalog                                      │
│  • Block new enrollments                                                  │
│  • Affect currently enrolled students (they will lose access)             │
│  • Set status to 'draft'                                                  │
│                                                                             │
│  💡 Consider "Archive" instead to keep enrolled students' access active   │
│                                                                             │
│  Are you sure you want to unpublish and move to draft?                    │
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐       │
│  │  Unpublish       │  │  Archive Instead │  │     Cancel       │       │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘       │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

SOFT DELETE CONFIRMATION MODAL:
┌────────────────────────────────────────────────────────────────────────────┐
│  ⚠ Delete Course?                                                      [×] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Course: "Data Science Fundamentals"                                       │
│  Current Status: Archived                                                  │
│  Enrollments: 89 students                                                  │
│                                                                             │
│  ⚠ WARNING: Deleting this course will:                                    │
│  • Soft-delete the course (deleted_at = now())                            │
│  • Remove from all views except "Deleted" tab                             │
│  • Enrolled students will lose access to course content                   │
│  • Progress data will be retained but inaccessible                        │
│                                                                             │
│  You can restore this course from the "Deleted" tab if needed.            │
│                                                                             │
│  Reason for deletion (optional):                                           │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │ Outdated content, being replaced by new course                     │   │
│  └────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐                              │
│  │  Delete Course   │  │     Cancel       │                              │
│  └──────────────────┘  └──────────────────┘                              │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

STATUS TRANSITION DIAGRAM (For Reference):
┌────────────────────────────────────────────────────────────────────────────┐
│  COURSE STATUS WORKFLOW                                                    │
│                                                                             │
│         ┌────────┐                                                         │
│         │ DRAFT  │────────────────┐                                        │
│         └────────┘                │                                        │
│             │   ▲                 │                                        │
│    Publish  │   │ Unpublish       │ Delete                                 │
│             ▼   │                 │                                        │
│       ┌───────────┐               │                                        │
│       │ PUBLISHED │               │                                        │
│       └───────────┘               │                                        │
│             │   ▲                 │                                        │
│     Archive │   │ Republish       │                                        │
│             ▼   │                 │                                        │
│        ┌─────────┐                │                                        │
│        │ARCHIVED │────────────────┘                                        │
│        └─────────┘                                                         │
│                                                                             │
│  Notes:                                                                    │
│  • Draft → Published: Requires validation                                 │
│  • Published → Archived: Keeps enrollments active                         │
│  • Published → Draft: Removes student access (use Archive instead)        │
│  • Any status → Deleted: Soft delete (restorable)                         │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Course management dashboard with status filter tabs:
  - All Courses (default view)
  - Draft (unpublished courses)
  - Published (live courses)
  - Archived (hidden from catalog but accessible to enrolled)
  - Deleted (soft-deleted, admin-only view)
- Search bar for filtering courses by title
- New Course button for creating courses
- Course list cards showing:
  - Course title and status badge (Draft/Published/Archived)
  - Module count and last edited/published date
  - Enrollment count with notes for archived courses
  - Validation warnings for draft courses (cannot publish reasons)
  - Action buttons contextual to status (Edit, Preview, Publish, Archive, Unpublish, Republish, Delete)
- Publish validation modal showing:
  - Checklist of requirements (title, description, modules, content URLs, metadata)
  - Specific failures with details (which modules missing content, which metadata fields empty)
  - Go to Editor button to fix issues
- Publish confirmation modal showing:
  - All requirements met checklist
  - Impact explanation (appears in catalog, available for enrollment)
  - Timestamp for published_at field
  - Warning about edits being visible to students
- Archive confirmation modal showing:
  - Current status and enrollment count
  - Clear explanation of archiving behavior (removes from catalog, keeps enrollments active)
  - Republish option mentioned
- Unpublish modal showing:
  - Warning about student access loss
  - Recommendation to use Archive instead
  - Three action options (Unpublish, Archive Instead, Cancel)
- Soft delete confirmation modal showing:
  - Soft delete behavior explanation
  - Impact on enrolled students (lose access)
  - Optional reason field for audit trail
  - Restore option mentioned (from Deleted tab)
- Status transition diagram reference showing:
  - All possible state transitions
  - Validation requirements
  - Notes about enrollment impact
- RLS enforcement: public sees published only, admins see all statuses
- Accessible: keyboard navigation, ARIA labels for status badges, clear focus states
