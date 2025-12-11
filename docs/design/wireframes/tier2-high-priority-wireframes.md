# Tier 2 High Priority Wireframes

**Generated:** December 11, 2025
**Priority Tier:** High (Admin & Teacher Interfaces)
**Status:** Complete

This document consolidates ASCII wireframes for all Tier 2 High Priority screens. These wireframes provide implementation-ready references for admin course management, teacher grading tools, and analytics dashboards.

---

## Table of Contents

1. [Story 3.3: Course Metadata & Configuration](#story-33-course-metadata--configuration)
2. [Story 3.4: Module Creation & Organization](#story-34-module-creation--organization)
3. [Story 3.5: Content Upload](#story-35-content-upload)
4. [Story 3.9: Regional Content Configuration](#story-39-regional-content-configuration)
5. [Story 3.10: Course Publishing Workflow](#story-310-course-publishing-workflow)
6. [Story 5.9: Teacher Bulk Feedback](#story-59-teacher-bulk-feedback)
7. [Story 5.11: Assessment Analytics Dashboard](#story-511-assessment-analytics-dashboard)
8. [Story 6.10: Admin Certificate Management](#story-610-admin-certificate-management)
9. [Story 6.11: Dreyfus Analytics for Admins](#story-611-dreyfus-analytics-for-admins)
10. [Story 7.8: Admin Moderation Dashboard](#story-78-admin-moderation-dashboard)

---

## Story 3.3: Course Metadata & Configuration

**Epic:** Epic 3 - Course Content Management & Catalog
**User:** Administrator
**Purpose:** Configure course metadata (Dreyfus stage, age group, region, prerequisites)

### Main Configuration Screen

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
│  │  Target Age Groups * (required, multi-select)                          ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │  ☑ 10-13 years (Middle School)                                  │  ││
│  │  │  ☑ 14-17 years (High School)                                    │  ││
│  │  │  ☐ 18-22 years (College / Young Professional)                   │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  Target Regions * (required, multi-select)                             ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │  ☑ UAE (United Arab Emirates)                                   │  ││
│  │  │  ☑ India                                                         │  ││
│  │  │  ☑ Global (All Regions)                                         │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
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
│  │  [i] Circular dependencies are automatically prevented                ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐                              │
│  │  Save Changes    │  │  Cancel          │                              │
│  └──────────────────┘  └──────────────────┘                              │
└────────────────────────────────────────────────────────────────────────────┘
```

**Key Features:**
- Dreyfus stage selection (5 stages)
- Multi-select age groups and regions
- Prerequisite course selection with circular dependency prevention
- Form validation for required fields

---

## Story 3.4: Module Creation & Organization

**Epic:** Epic 3 - Course Content Management & Catalog
**User:** Administrator
**Purpose:** Create and organize modules within a course with drag-drop reordering

### Module List with Drag-Drop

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
│  │  [i] Total Duration: 70 minutes  •  4 modules                          ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
└────────────────────────────────────────────────────────────────────────────┘
```

**Key Features:**
- Drag handle (≡) for reordering
- Module metadata display (type, duration, slug)
- Add/Edit/Delete actions
- Auto-generated slugs
- Soft delete with sequence recalculation

---

## Story 3.5: Content Upload

**Epic:** Epic 3 - Course Content Management & Catalog
**User:** Administrator
**Purpose:** Upload course content (videos, documents) to Supabase Storage

### Upload Interface with Progress

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Admin: Module Content Editor                         [Profile] [Settings] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Course: Introduction to AI • Module: Understanding ML Basics              │
│                                                                             │
│  [Content] [Files] [Settings]                                             │
│  ─────────                                                                  │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  PRIMARY VIDEO CONTENT                                                 ││
│  │                                                                         ││
│  │  ┌────────────────────────────────────────────────────────────────┐   ││
│  │  │                                                                 │   ││
│  │  │               📹 DRAG VIDEO FILE HERE                          │   ││
│  │  │                 or click to browse                             │   ││
│  │  │                                                                 │   ││
│  │  │        Supported: MP4, MOV, AVI  •  Max: 500 MB                │   ││
│  │  │                                                                 │   ││
│  │  └────────────────────────────────────────────────────────────────┘   ││
│  │                                                                         ││
│  │  [i] Video will be stored in Supabase bucket: course-videos (private) ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  TEXT CONTENT (Optional)                                               ││
│  │                                                                         ││
│  │  ┌────────────────────────────────────────────────────────────────┐   ││
│  │  │  B  I  U  •  H1 H2 H3  •  [≡] [≣] [=]  •  🔗  📷                │   ││
│  │  ├────────────────────────────────────────────────────────────────┤   ││
│  │  │  Machine learning is a subset of artificial intelligence...    │   ││
│  │  └────────────────────────────────────────────────────────────────┘   ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐                              │
│  │  Save Content    │  │  Cancel          │                              │
│  └──────────────────┘  └──────────────────┘                              │
└────────────────────────────────────────────────────────────────────────────┘
```

**Key Features:**
- Drag-drop video upload (MP4/MOV/AVI, 500MB max)
- Progress bar during upload
- Rich text editor for supplementary content
- Supplementary file upload (PDFs, 50MB max)
- Supabase Storage integration
- RLS policies enforced

---

## Story 3.9: Regional Content Configuration

**Epic:** Epic 3 - Course Content Management & Catalog
**User:** Administrator
**Purpose:** Tag courses/modules with regional content (UAE, India, Global)

### Regional Content Manager

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Admin: Regional Content Manager                      [Profile] [Settings] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Course: Introduction to AI • Module: Real-World AI Applications           │
│                                                                             │
│  [Content] [Regional Examples] [Settings]                                 │
│  ─────────  ─────────────────                                              │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  REGIONAL CONTENT CONFIGURATION                     [+ Add Example]   ││
│  │                                                                         ││
│  │  Target students will see examples relevant to their region first,     ││
│  │  followed by global examples.                                          ││
│  │                                                                         ││
│  │  🇦🇪 UAE-SPECIFIC EXAMPLES                                             ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │ ≡  1. AI in Dubai Smart City Initiative                        │  ││
│  │  │    Type: Case Study  •  Sequence: 1                            │  ││
│  │  │    Content: Dubai's implementation of AI for traffic...        │  ││
│  │  │                                    [Preview] [Edit] [Delete]   │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  🇮🇳 INDIA-SPECIFIC EXAMPLES                                           ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │ ≡  1. AI in Indian Agriculture (KisanAI)                       │  ││
│  │  │    Type: Case Study  •  Sequence: 1                            │  ││
│  │  │    Content: How AI helps Indian farmers predict crop...        │  ││
│  │  │                                    [Preview] [Edit] [Delete]   │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  🌍 GLOBAL EXAMPLES (Shown to all students)                            ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │ ≡  1. Self-Driving Cars (Tesla Autopilot)                      │  ││
│  │  │    Type: Case Study  •  Sequence: 1                            │  ││
│  │  │    Content: Tesla's AI system for autonomous driving...        │  ││
│  │  │                                    [Preview] [Edit] [Delete]   │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  [i] Drag examples to reorder within each region                      ││
│  └─────────────────────────────────────────────────────────────────────────┘│
└────────────────────────────────────────────────────────────────────────────┘
```

**Key Features:**
- Three regional sections (UAE, India, Global)
- Drag-drop reordering within regions
- Content type tagging (Case Study, Real-World Example, Cultural Context)
- Preview modal for student view
- Display logic: student's region first, then global

---

## Story 3.10: Course Publishing Workflow

**Epic:** Epic 3 - Course Content Management & Catalog
**User:** Administrator
**Purpose:** Publish courses and manage draft/published/archived states

### Course Management Dashboard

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
│  └─────────────────────────────────────────────────────────────────────────┘│
└────────────────────────────────────────────────────────────────────────────┘
```

**Key Features:**
- Status filter tabs (All, Draft, Published, Archived, Deleted)
- Validation warnings for draft courses
- Status-specific action buttons
- Publish validation (title, description, modules, metadata)
- State transitions: Draft→Published→Archived
- Soft delete with restoration option

---

## Story 5.9: Teacher Bulk Feedback

**Epic:** Epic 5 - Assessment System & Grading
**User:** Teacher
**Purpose:** Bulk grading tools and reusable feedback snippets

### Grading Queue Interface

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Teacher: Grading Queue                               [Profile] [Settings] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Course: Machine Learning Basics  •  Assessment: Midterm Project           │
│                                                                             │
│  Pending: 24 submissions  •  Graded: 18  •  Total: 42 students            │
│                                                                             │
│  [Quick Grade Mode: ON]  •  Keyboard shortcuts enabled                    │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  GRADING INTERFACE                                                     ││
│  │                                                                         ││
│  │  Student: Sarah Johnson  •  Age: 15 (14-17)  •  Dreyfus: Intermediate ││
│  │                                                                         ││
│  │  Question 1: Explain supervised learning (10 points)                   ││
│  │                                                                         ││
│  │  Student Answer:                                                       ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │ Supervised learning is when you train a machine learning model  │  ││
│  │  │ using labeled data. The model learns patterns from examples...  │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  Points Earned:  ┌───────┐  / 10   [F] Full  [H] Half               ││
│  │                  │   9   │                                            ││
│  │                  └───────┘                                            ││
│  │                                                                         ││
│  │  Feedback:                                                             ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │ Excellent explanation! You captured the key concepts clearly.   │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  Feedback Templates:  ┌───────────────────────────────────────┐      ││
│  │                       │ Select template...              [▼]   │      ││
│  │                       └───────────────────────────────────────┘      ││
│  │                                                                         ││
│  │  ☐ Save as Template:  ┌─────────────────────────────────────┐        ││
│  │                       │ Template name (optional)           │        ││
│  │                       └─────────────────────────────────────┘        ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐        │
│  │  Grade & Next    │  │  Save Draft      │  │  Cancel          │        │
│  │  [Enter]         │  │                  │  │                  │        │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘        │
│                                                                             │
│  ⌨ Keyboard Shortcuts: [Enter] Grade & Next • [Tab] Next Field • [F] Full Points
└────────────────────────────────────────────────────────────────────────────┘
```

**Key Features:**
- Quick Grade Mode with keyboard shortcuts
- Student context (age, Dreyfus stage)
- Feedback template dropdown
- Save as Template option
- Grading complete summary with score distribution
- Export to CSV functionality

---

## Story 5.11: Assessment Analytics Dashboard

**Epic:** Epic 5 - Assessment System & Grading
**User:** Teacher
**Purpose:** Analytics showing assessment performance trends

### Teacher Analytics Dashboard

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Teacher: Assessment Analytics                        [Profile] [Settings] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Course: Machine Learning Basics                                           │
│                                                                             │
│  [Dashboard] [Assessment Details] [Student Performance]                   │
│  ───────────                                                                │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  OVERALL PERFORMANCE                                                   ││
│  │                                                                         ││
│  │  Average Score Over Time                                               ││
│  │  %                                                                      ││
│  │  100 |                                                                  ││
│  │   90 |            ●────●                                               ││
│  │   80 |      ●────●      ●────●                                         ││
│  │   70 |●────●                  ●                                        ││
│  │   60 |                                                                  ││
│  │    0 |_________________________________________________                ││
│  │       Week1  Week2  Week3  Week4  Week5  Week6                         ││
│  │                                                                         ││
│  │  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐            ││
│  │  │ Pass Rate     │  │ Graded        │  │ Pending       │            ││
│  │  │     88%       │  │   154 / 180   │  │   26          │            ││
│  │  └───────────────┘  └───────────────┘  └───────────────┘            ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  ASSESSMENT BREAKDOWN                                                  ││
│  │                                                                         ││
│  │  ╔═══════════════════════╦═══════╦═══════╦══════════╦═══════════════╗ ││
│  │  ║ Assessment            ║ Avg   ║ Pass  ║ Attempts ║ Actions       ║ ││
│  │  ╠═══════════════════════╬═══════╬═══════╬══════════╬═══════════════╣ ││
│  │  ║ Midterm Project       ║  84%  ║  92%  ║    42    ║ [Analysis]    ║ ││
│  │  ║ Quiz 3: Neural Nets   ║  78%  ║  85%  ║    45    ║ [Analysis]    ║ ││
│  │  ╚═══════════════════════╩═══════╩═══════╩══════════╩═══════════════╝ ││
│  └─────────────────────────────────────────────────────────────────────────┘│
└────────────────────────────────────────────────────────────────────────────┘
```

**Key Features:**
- Line chart: average score over time
- Metric cards: pass rate, graded count, pending count
- Assessment breakdown table with analysis button
- Question-level analysis: success rate, common errors
- Student performance tracking with struggling student identification
- Export functionality for all sections

---

## Story 6.10: Admin Certificate Management

**Epic:** Epic 6 - Dreyfus Progression & Certificate System
**User:** Administrator
**Purpose:** View all certificates and revoke/restore as needed

### Certificate Management Dashboard

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Admin: Certificate Management                        [Profile] [Settings] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  [All Certificates] [Active] [Revoked]                                     │
│  ──────────────────                                                         │
│                                                                             │
│  Search: [                                      ]  [🔍]                    │
│  Filter by: [Status: All ▼] [Date Range: All ▼]                           │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  CERTIFICATES                                         Export: [CSV]    ││
│  │                                                                         ││
│  │  ╔══════════╦═════════════╦═══════════════╦════════════╦═══════╦══════╗││
│  │  ║ Cert #   ║ Student     ║ Course        ║ Issued     ║Status ║Action║││
│  │  ╠══════════╬═════════════╬═══════════════╬════════════╬═══════╬══════╣││
│  │  ║ AI-24-   ║ Sarah       ║ AI            ║ Dec 1,     ║[ACTIVE]║[View║││
│  │  ║ 00123    ║ Johnson     ║ Fundamentals  ║ 2025       ║       ║Revok]║││
│  │  ╠══════════╬═════════════╬═══════════════╬════════════╬═══════╬══════╣││
│  │  ║ AI-24-   ║ Michael     ║ AI Ethics     ║ Nov 15,    ║ [REV- ║[View║││
│  │  ║ 00078    ║ Chen        ║               ║ 2025       ║ OKED] ║Resto]║││
│  │  ╚══════════╩═════════════╩═══════════════╩════════════╩═══════╩══════╝││
│  │                                                                         ││
│  │  Showing 5 of 284 certificates  •  Page: [1] 2 3 ... 57               ││
│  └─────────────────────────────────────────────────────────────────────────┘│
└────────────────────────────────────────────────────────────────────────────┘
```

**Key Features:**
- Status filter tabs (All, Active, Revoked)
- Search by student name, course, certificate number
- Certificate table with status badges
- View/Revoke/Restore action buttons
- Certificate detail modal with PDF preview
- Revocation confirmation with required reason field
- Audit trail logging (admin ID, reason, timestamp)
- Student notifications on revocation/restoration

---

## Story 6.11: Dreyfus Analytics for Admins

**Epic:** Epic 6 - Dreyfus Progression & Certificate System
**User:** Administrator
**Purpose:** Platform-wide Dreyfus progression analytics

### Dreyfus Progression Analytics

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Admin: Dreyfus Progression Analytics                [Profile] [Settings] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Platform-Wide Skill Advancement Dashboard                                 │
│  Last updated: 5 minutes ago  •  [Refresh]                                 │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  STAGE DISTRIBUTION                                                    ││
│  │                                                                         ││
│  │          Beginner                                                       ││
│  │            1,245 users (45%)                                            ││
│  │         ████████████████████                                            ││
│  │                                                                         ││
│  │       Intermediate                                                      ││
│  │            892 users (32%)                                              ││
│  │         ██████████████                                                  ││
│  │                                                                         ││
│  │        Competent                                                        ││
│  │            456 users (16%)                                              ││
│  │         ███████                                                         ││
│  │                                                                         ││
│  │  Total Active Users: 2,790                                             ││
│  │                                                                         ││
│  │  ┌──────────────────┐                                                  ││
│  │  │  Export to CSV   │                                                  ││
│  │  └──────────────────┘                                                  ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  PROGRESSION TRENDS (Last 90 Days)                                     ││
│  │                                                                         ││
│  │  Users Advancing Per Month                                             ││
│  │  Users                                                                  ││
│  │  250 |                                      ●                           ││
│  │  200 |                  ●                   ●                           ││
│  │  150 |          ●       ●       ●           ●       ●                   ││
│  │    0 |__________________________________________________________        ││
│  │       Sept   Oct    Nov    Dec    Jan    Feb    Mar                    ││
│  │                                                                         ││
│  │  Key Insights:                                                         ││
│  │  • Peak advancement in February (238 users)                            ││
│  │  • 23% overall advancement rate (last 90 days)                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
└────────────────────────────────────────────────────────────────────────────┘
```

**Key Features:**
- Stage distribution horizontal bar chart (5 stages)
- Progression trends line chart (last 90 days)
- Course completion by stage bar chart
- Certificate issuance metrics and most popular courses
- Stage advancement rate analysis
- Dropout stage identification with recommendations
- Export to CSV for all sections

---

## Story 7.8: Admin Moderation Dashboard

**Epic:** Epic 7 - Course-Level Q&A & Peer Learning
**User:** Administrator
**Purpose:** Platform-wide moderation analytics and moderator management

### Moderation Dashboard

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Admin: Moderation Dashboard & Analytics             [Profile] [Settings] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Content Moderation Oversight & Performance Analytics                     │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  MODERATION QUEUE OVERVIEW                                             ││
│  │                                                                         ││
│  │  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐            ││
│  │  │ Pending       │  │ Flagged       │  │ Avg Review    │            ││
│  │  │ Approval      │  │ Content       │  │ Time          │            ││
│  │  │   42 items    │  │   18 items    │  │   2.3 hours   │            ││
│  │  └───────────────┘  └───────────────┘  └───────────────┘            ││
│  │                                                                         ││
│  │  ⚠ 18 flagged items require immediate review                          ││
│  │                                                                         ││
│  │  ┌──────────────────┐  ┌──────────────────┐                          ││
│  │  │  View Queue      │  │  View Flags      │                          ││
│  │  └──────────────────┘  └──────────────────┘                          ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  RECENT MODERATION ACTIVITY                                            ││
│  │                                                                         ││
│  │  ╔═══════════╦══════════╦════════╦═════════════╦═══════════╦════════╗ ││
│  │  ║ Moderator ║ Action   ║ Type   ║ Course      ║ Date      ║ Reason ║ ││
│  │  ╠═══════════╬══════════╬════════╬═════════════╬═══════════╬════════╣ ││
│  │  ║ T. Ahmed  ║ Approved ║Question║ AI Basics   ║ Dec 11    ║   -    ║ ││
│  │  ║ T. Chen   ║ Rejected ║ Reply  ║ ML Basics   ║ Dec 11    ║Off-top.║ ││
│  │  ╚═══════════╩══════════╩════════╩═════════════╩═══════════╩════════╝ ││
│  │                                                                         ││
│  │  ┌──────────────────┐                                                  ││
│  │  │  Export Log CSV  │                                                  ││
│  │  └──────────────────┘                                                  ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  MODERATOR PERFORMANCE                                                 ││
│  │                                                                         ││
│  │  ╔════════════╦═══════════╦═══════════╦═══════════╦═════════════════╗ ││
│  │  ║ Moderator  ║ Items     ║ Avg Review║ Approval  ║ Actions         ║ ││
│  │  ║            ║ Reviewed  ║ Time      ║ Rate      ║                 ║ ││
│  │  ╠════════════╬═══════════╬═══════════╬═══════════╬═════════════════╣ ││
│  │  ║ T. Ahmed   ║    287    ║  1.8 hrs  ║    94%    ║ [View][Remove]  ║ ║ ││
│  │  ║ T. Chen    ║    245    ║  2.1 hrs  ║    91%    ║ [View][Remove]  ║ ║ ││
│  │  ╚════════════╩═══════════╩═══════════╩═══════════╩═════════════════╝ ││
│  │                                                                         ││
│  │  ⚠ T. Smith needs attention: Slowest review time (3.2 hrs)           ││
│  └─────────────────────────────────────────────────────────────────────────┘│
└────────────────────────────────────────────────────────────────────────────┘
```

**Key Features:**
- Moderation queue overview (pending, flagged, avg review time)
- Recent moderation activity table with filters
- Content analytics (total questions/replies, approval/rejection rates)
- Rejection reason breakdown
- Flagging analytics (total flags, resolved, pending, false flag rate)
- Moderator performance table with metrics
- Admin actions: Override decisions, Assign moderator, View audit log
- Export to CSV for compliance (FR102)

---

## Summary

All 10 Tier 2 High Priority wireframes have been generated and integrated into story files. These wireframes provide comprehensive UI/UX references for:

- **Admin Course Management (5 screens):** Metadata configuration, module organization, content upload, regional content, course publishing
- **Teacher Grading Tools (2 screens):** Bulk feedback interface, assessment analytics dashboard
- **Admin Analytics (3 screens):** Certificate management, Dreyfus progression analytics, moderation dashboard

**Implementation Notes:**
- All wireframes follow consistent ASCII art style
- Multiple state variations shown (empty, loading, complete, error)
- Accessibility notes included (keyboard navigation, ARIA labels, focus states)
- Integration points documented (Supabase Storage, RLS policies, audit logging)
- Soft delete pattern used throughout for data retention
- Export to CSV functionality for compliance requirements

**Next Steps:**
1. Begin Tier 3 Remaining wireframe generation (~25-30 screens)
2. Package wireframes + design tokens + component mapping for intern implementation
3. Create intern onboarding guide with wireframe references
