# Story 8.10: Teacher Resource Download Analytics (Optional)

**Epic:** Epic 8 - Teacher Resources & Class Management

As an **administrator**,
I want **to track which lesson plans are most downloaded**,
So that **I can understand teacher needs and prioritize content creation**.

**Acceptance Criteria:**

**Given** Teachers are downloading lesson plans and resources
**When** A teacher downloads a lesson plan PDF or resource
**Then** A download event is logged (optional analytics table):

**Table: `resource_downloads`** (optional)
- `id` (UUID, primary key)
- `user_id` (UUID, foreign key → `profiles(id)`)
- `resource_type` (enum: 'lesson_plan', 'lesson_resource')
- `resource_id` (UUID) - references `lesson_plans.id` or `lesson_plan_resources.id`
- `downloaded_at` (timestamp with time zone, default now())

**When** An admin views lesson plan analytics
**Then** I see:
- Table of lesson plans sorted by download count
- Columns:
  - Lesson plan title
  - Total downloads
  - Unique downloaders (distinct teachers)
  - Last downloaded date

**And** Analytics help admins:
- Identify popular lesson plans
- Identify underutilized lesson plans (consider improving or archiving)
- Plan content creation priorities

---
