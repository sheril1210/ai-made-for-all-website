# Story 3.4: Module Creation & Organization

**Epic:** Epic 3 - Course Content Management & Catalog

**User Story:**
As an **administrator**, I want **to create and organize modules within a course**, So that **course content is structured in a logical learning sequence**.

## Acceptance Criteria

**Given** I am editing a course
**When** I navigate to the "Modules" tab
**Then** I can add modules with: Title, Slug (auto-generated), Description, Content Type (Video/Text/Mixed), Estimated Duration, Sequence (auto-assigned)
**And** I can reorder modules via drag-and-drop with automatic sequence updates
**And** Module list displays title, sequence, content type, duration, and actions
**And** Delete sets `deleted_at = now()` with sequence recalculation
**And** Slug is unique within course and URL-friendly
**And** Form validation ensures required fields

## Requirements Covered
- FR82: Organize courses into modules with sequence
- AR34: Soft delete pattern

## UI Wireframe

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Admin: Course Builder                                [Profile] [Settings] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Course: "Introduction to AI Fundamentals"                                 │
│                                                                             │
│  [Basic Info] [Metadata] [Modules] [Publishing]                           │
│  ─────────── ─────────── ────────                                          │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  COURSE MODULES                                      [+ Add Module]    ││
│  │                                                                         ││
│  │  Drag to reorder • Click to edit                                       ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │ ≡  1. Introduction to Artificial Intelligence                   │  ││
│  │  │    Type: Video  •  Duration: 15 min  •  Slug: intro-to-ai       │  ││
│  │  │                                          [Edit] [Delete]         │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │ ≡  2. Understanding Machine Learning Basics                     │  ││
│  │  │    Type: Mixed  •  Duration: 25 min  •  Slug: ml-basics         │  ││
│  │  │                                          [Edit] [Delete]         │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │ ≡  3. Real-World AI Applications                                │  ││
│  │  │    Type: Text  •  Duration: 10 min  •  Slug: ai-applications    │  ││
│  │  │                                          [Edit] [Delete]         │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │ ≡  4. Ethical Considerations in AI                              │  ││
│  │  │    Type: Video  •  Duration: 20 min  •  Slug: ai-ethics         │  ││
│  │  │                                          [Edit] [Delete]         │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  [i] Total Duration: 70 minutes  •  4 modules                          ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

ADD/EDIT MODULE MODAL:
┌────────────────────────────────────────────────────────────────────────────┐
│  Add New Module                                                        [×] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Module Title *                                                            │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │ Understanding Machine Learning Basics                              │   │
│  └────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  Slug (URL-friendly identifier) *                                          │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │ ml-basics                                                          │   │
│  └────────────────────────────────────────────────────────────────────┘   │
│  [i] Auto-generated from title. Must be unique within course.             │
│                                                                             │
│  Content Type *                                                            │
│  ┌──────────────────────────────────────┐                                 │
│  │ Mixed (Video + Text)           [▼]   │                                 │
│  └──────────────────────────────────────┘                                 │
│  Options: Video, Text, Mixed                                               │
│                                                                             │
│  Estimated Duration (minutes) *                                            │
│  ┌──────────────────────────────────────┐                                 │
│  │ 25                                    │                                 │
│  └──────────────────────────────────────┘                                 │
│                                                                             │
│  Description                                                               │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │ Learn the fundamental concepts of machine learning including       │   │
│  │ supervised and unsupervised learning, training data, and model     │   │
│  │ evaluation techniques.                                             │   │
│  │                                                                     │   │
│  └────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  Sequence Position                                                         │
│  ┌──────────────────────────────────────┐                                 │
│  │ Auto (Next Available: #5)      [▼]   │                                 │
│  └──────────────────────────────────────┘                                 │
│  [i] Leave as "Auto" to add at end, or select specific position           │
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐                              │
│  │  Create Module   │  │  Cancel          │                              │
│  └──────────────────┘  └──────────────────┘                              │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

DRAG-AND-DROP REORDERING IN ACTION:
┌────────────────────────────────────────────────────────────────────────────┐
│  COURSE MODULES                                          [+ Add Module]    │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │ ≡  1. Introduction to Artificial Intelligence                       │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
│  ╔═════════════════════════════════════════════════════════════════════╗  │
│  ║ ≡  2. Real-World AI Applications  [DRAGGING...]                    ║  │
│  ╚═════════════════════════════════════════════════════════════════════╝  │
│  ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄ DROP HERE ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄  │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │ ≡  3. Understanding Machine Learning Basics                         │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │ ≡  4. Ethical Considerations in AI                                  │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

DELETE CONFIRMATION MODAL:
┌────────────────────────────────────────────────────────────────────────────┐
│  ⚠ Delete Module?                                                      [×] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Are you sure you want to delete this module?                              │
│                                                                             │
│  Module: "Understanding Machine Learning Basics"                           │
│  Duration: 25 minutes                                                      │
│                                                                             │
│  ⚠ This will soft-delete the module (deleted_at = now())                  │
│  ⚠ Module sequences will be automatically recalculated                     │
│  ⚠ Student progress data will be retained                                  │
│                                                                             │
│  [i] The module can be restored from the Deleted tab if needed            │
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐                              │
│  │  Delete Module   │  │  Cancel          │                              │
│  └──────────────────┘  └──────────────────┘                              │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Tab navigation within course builder (Basic Info, Metadata, Modules, Publishing)
- Module list displaying: sequence number, title, content type, duration, slug
- Drag handle (≡) on left of each module for reordering
- Edit and Delete action buttons for each module
- Add Module button at top right
- Summary statistics: total duration and module count
- Add/Edit Module modal with form fields:
  - Title (required)
  - Slug (auto-generated, editable, unique validation)
  - Content Type dropdown (Video, Text, Mixed)
  - Estimated Duration in minutes
  - Description (rich text area)
  - Sequence Position (auto or manual selection)
- Drag-and-drop visual feedback:
  - Dragging module highlighted with bold border
  - Drop zone indicator between modules
  - Sequence numbers update automatically after drop
- Delete confirmation modal with soft delete warning
- Form validation ensures all required fields completed
- Slug uniqueness validation within course
- Automatic sequence recalculation after delete
- Info messages explaining slug generation and soft delete
- Accessible: keyboard navigation, ARIA live regions for drag-drop, clear focus states
