# Story 8.8: Admin Lesson Plan Management Interface

**Epic:** Epic 8 - Teacher Resources & Class Management

As an **administrator**,
I want **to create, edit, and publish lesson plans**,
So that **teachers have quality teaching resources**.

**Acceptance Criteria:**

**Given** I am logged in as an admin
**When** I navigate to `/admin/lesson-plans`
**Then** I see:
- List of all lesson plans (draft, published, archived)
- "Create New Lesson Plan" button
- Filters: [All / Draft / Published / Archived]

**When** I click "Create New Lesson Plan"
**Then** A form appears with:
- Title (required)
- Description (optional)
- Subject (required, dropdown or text input)
- Age Group (multi-select: 10-13, 14-17, 18-22)
- Dreyfus Stage (dropdown)
- Duration (minutes, number input)
- Learning Objectives (JSONB editor or textarea with bullet points)
- Materials Needed (JSONB editor or textarea)
- Procedure (rich text editor or markdown editor)
- Assessment Ideas (textarea)
- Upload Lesson Plan PDF (file upload)
- Status (dropdown: Draft / Published)
- "Save" and "Cancel" buttons

**When** I submit the form
**Then** `lesson_plans` record is created
**And** PDF uploads to Supabase Storage: `lesson-plans/{lesson_plan_id}/lesson_plan.pdf`
**And** `file_url` is saved
**And** Success message: "Lesson plan created"

**When** I edit an existing lesson plan
**Then** Form is pre-filled with existing data
**And** I can update fields and save changes

**When** I want to add supplemental resources
**Then** I navigate to lesson plan detail page
**And** I see "Add Resource" button
**When** I click "Add Resource"
**Then** A modal appears:
  - Title (required)
  - Resource Type (dropdown: PDF / PPTX / DOCX / Image / Other)
  - File upload (required)
  - "Upload" button
**When** I upload a file
**Then** `lesson_plan_resources` record is created
**And** File uploads to Supabase Storage: `lesson-resources/{lesson_plan_id}/{resource_id}/{filename}`
**And** File size is calculated and saved

**When** I want to archive a lesson plan
**Then** I click "Archive" button
**And** Confirmation modal appears
**When** I confirm
**Then** `lesson_plans.status = 'archived'`
**And** Lesson plan no longer appears in teacher library (but remains in admin view)

---
