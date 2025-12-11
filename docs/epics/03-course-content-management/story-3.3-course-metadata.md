# Story 3.3: Course Metadata & Configuration

**Epic:** Epic 3 - Course Content Management & Catalog

**User Story:**
As an **administrator**, I want **to configure course metadata (Dreyfus stage, age group, region, prerequisites)**, So that **courses are properly categorized and targeted to appropriate learners**.

## Acceptance Criteria

**Given** I am editing a course
**When** I navigate to the "Metadata" tab
**Then** I can configure:
- Dreyfus Stage (required): Beginner, Intermediate (MVP)
- Age Groups (multi-select): 10-13, 14-17, 18-22
- Regions (multi-select): UAE, India, Global
- Prerequisites (optional): Select from published courses with circular dependency detection
**And** Prerequisite enforcement logic validates user completion before enrollment
**And** Form validation requires at least one age group and region
**And** Circular prerequisites are prevented

## Requirements Covered
- FR14: Dreyfus stage-appropriate enrollment
- FR22, FR103-105: Regional content support
- FR24: Prerequisite enforcement

## UI Wireframe

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Admin: Course Builder                                [Profile] [Settings] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Course: "Introduction to AI Fundamentals"                                 │
│                                                                             │
│  [Basic Info] [Metadata] [Modules] [Publishing]                           │
│  ─────────── ──────────                                                    │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  COURSE METADATA & CONFIGURATION                                       ││
│  │                                                                         ││
│  │  Dreyfus Stage * (required)                                            ││
│  │  ┌─────────────────────────────────────────┐                          ││
│  │  │ Beginner                          [▼]   │                          ││
│  │  └─────────────────────────────────────────┘                          ││
│  │  Options: Beginner, Intermediate, Competent, Proficient, Expert       ││
│  │                                                                         ││
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  ││
│  │                                                                         ││
│  │  Target Age Groups * (required, multi-select)                          ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │  ☑ 10-13 years (Middle School)                                  │  ││
│  │  │  ☑ 14-17 years (High School)                                    │  ││
│  │  │  ☐ 18-22 years (College / Young Professional)                   │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │  [i] Select all age groups this course is appropriate for             ││
│  │                                                                         ││
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  ││
│  │                                                                         ││
│  │  Target Regions * (required, multi-select)                             ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │  ☑ UAE (United Arab Emirates)                                   │  ││
│  │  │  ☑ India                                                         │  ││
│  │  │  ☑ Global (All Regions)                                         │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │  [i] Select all regions where this course will be available           ││
│  │                                                                         ││
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  ││
│  │                                                                         ││
│  │  Prerequisites (optional)                                              ││
│  │  ┌─────────────────────────────────────────┐                          ││
│  │  │ Search or select courses...       [▼]   │                          ││
│  │  └─────────────────────────────────────────┘                          ││
│  │                                                                         ││
│  │  Selected Prerequisites:                                               ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │  1. Basics of Computer Science                          [Remove] │  ││
│  │  │     Status: Published  •  Dreyfus: Beginner                      │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  [i] Students must complete these courses before enrolling            ││
│  │  [i] Circular dependencies are automatically prevented                ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐                              │
│  │  Save Changes    │  │  Cancel          │                              │
│  └──────────────────┘  └──────────────────┘                              │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

VALIDATION ERROR STATE:
┌────────────────────────────────────────────────────────────────────────────┐
│  ⚠ Validation Errors                                                       │
│                                                                             │
│  Please fix the following errors before saving:                            │
│  • At least one Age Group must be selected                                 │
│  • At least one Region must be selected                                    │
└────────────────────────────────────────────────────────────────────────────┘

CIRCULAR DEPENDENCY PREVENTION:
┌────────────────────────────────────────────────────────────────────────────┐
│  ⚠ Circular Dependency Detected                                            │
│                                                                             │
│  Cannot add "Machine Learning Basics" as a prerequisite because:           │
│                                                                             │
│  Current Course: Introduction to AI Fundamentals                           │
│       ↓                                                                     │
│  Prerequisites: Basics of Computer Science                                 │
│       ↓                                                                     │
│  Prerequisites: Machine Learning Basics                                    │
│       ↓                                                                     │
│  Prerequisites: Introduction to AI Fundamentals ⚠ LOOP DETECTED            │
│                                                                             │
│  This creates a circular dependency where students could never enroll.     │
│                                                                             │
│  ┌──────────────────┐                                                      │
│  │       OK         │                                                      │
│  └──────────────────┘                                                      │
└────────────────────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Tab navigation for course builder sections (Basic Info, Metadata, Modules, Publishing)
- Dreyfus Stage dropdown (required field) with 5 stage options
- Target Age Groups multi-select checkboxes (10-13, 14-17, 18-22)
- Target Regions multi-select checkboxes (UAE, India, Global)
- Prerequisites searchable dropdown with course selection
- Selected prerequisites list showing course details (status, Dreyfus level) with remove option
- Validation error banner displayed when required fields missing
- Circular dependency detection modal with visual loop diagram
- Save Changes and Cancel buttons
- Info banners explaining each field's purpose
- Form validation ensures at least one age group and region selected
- Prerequisite enforcement with circular dependency prevention algorithm
- Accessible: keyboard navigation, ARIA labels, clear focus states
