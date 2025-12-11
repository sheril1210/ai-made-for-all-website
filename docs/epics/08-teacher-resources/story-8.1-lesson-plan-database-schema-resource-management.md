# Story 8.1: Lesson Plan Database Schema & Resource Management

**Epic:** Epic 8 - Teacher Resources & Class Management

As a **developer**,
I want **database tables for lesson plans, downloadable resources, and teacher-class linking**,
So that **teachers can access structured teaching materials**.

**Acceptance Criteria:**

**Given** Supabase is connected with existing course schema
**When** I create teacher resources database migrations
**Then** The following structure exists:

**Table 1: `lesson_plans`**
- `id` (UUID, primary key, default gen_random_uuid())
- `title` (text, not null)
- `description` (text, nullable)
- `subject` (text, not null) - e.g., "AI Fundamentals", "Machine Learning", "Data Science"
- `age_group` (text[], array) - ['10-13', '14-17', '18-22']
- `dreyfus_stage` (enum: 'beginner', 'intermediate', 'competent', 'proficient', 'expert')
- `duration_minutes` (integer, nullable) - suggested lesson duration
- `learning_objectives` (JSONB, not null) - array of objectives
- `materials_needed` (JSONB, nullable) - array of materials
- `procedure` (text, not null) - lesson plan procedure (markdown or HTML)
- `assessment_ideas` (text, nullable) - suggested assessment approaches
- `file_url` (text, nullable) - Supabase Storage path to downloadable PDF
- `created_by` (UUID, nullable, foreign key → `profiles(id)`) - admin who created
- `status` (enum: 'draft', 'published', 'archived')
- `created_at` (timestamp with time zone, default now())
- `updated_at` (timestamp with time zone, default now())
- `deleted_at` (timestamp with time zone, default NULL) ← **Soft delete**

**Table 2: `lesson_plan_resources`** (supplemental files: PDFs, worksheets, slides)
- `id` (UUID, primary key, default gen_random_uuid())
- `lesson_plan_id` (UUID, foreign key → `lesson_plans(id)` ON DELETE CASCADE)
- `title` (text, not null) - e.g., "Student Worksheet", "Presentation Slides"
- `resource_type` (enum: 'pdf', 'pptx', 'docx', 'image', 'other')
- `file_url` (text, not null) - Supabase Storage path
- `file_size_bytes` (bigint, not null)
- `created_at` (timestamp with time zone, default now())
- `deleted_at` (timestamp with time zone, default NULL) ← **Soft delete**

**Table 3: `teacher_classes`** (teacher-created class groups)
- `id` (UUID, primary key, default gen_random_uuid())
- `teacher_id` (UUID, foreign key → `profiles(id)` ON DELETE CASCADE)
- `class_name` (text, not null) - e.g., "Grade 9 - AI Fundamentals"
- `description` (text, nullable)
- `school_year` (text, nullable) - e.g., "2024-2025"
- `created_at` (timestamp with time zone, default now())
- `updated_at` (timestamp with time zone, default now())
- `deleted_at` (timestamp with time zone, default NULL) ← **Soft delete**

**Table 4: `teacher_class_students`** (join table: class membership)
- `id` (UUID, primary key, default gen_random_uuid())
- `class_id` (UUID, foreign key → `teacher_classes(id)` ON DELETE CASCADE)
- `student_id` (UUID, foreign key → `profiles(id)` ON DELETE CASCADE)
- `joined_at` (timestamp with time zone, default now())
- `deleted_at` (timestamp with time zone, default NULL) ← **Soft delete**
- Unique constraint on (`class_id`, `student_id`)

**Table 5: `teacher_shared_courses`** (courses assigned to classes)
- `id` (UUID, primary key, default gen_random_uuid())
- `class_id` (UUID, foreign key → `teacher_classes(id)` ON DELETE CASCADE)
- `course_id` (UUID, foreign key → `courses(id)` ON DELETE CASCADE)
- `shared_by` (UUID, foreign key → `profiles(id)`) - teacher who shared
- `shared_at` (timestamp with time zone, default now())
- `deleted_at` (timestamp with time zone, default NULL) ← **Soft delete**

**And** RLS policies:
- Teachers can SELECT all lesson plans with `status = 'published'`
- Teachers can SELECT their own `teacher_classes` and linked students
- Teachers can INSERT/UPDATE/DELETE their own classes
- Teachers can INSERT shared courses for their classes
- Students can SELECT courses shared with their classes
- Admins can manage all lesson plans and classes

**And** Storage buckets:
- `lesson-plans`: Store lesson plan PDFs
- `lesson-resources`: Store supplemental resources (worksheets, slides)

**And** RLS policies for storage:
```sql
CREATE POLICY select_lesson_resources ON storage.objects
FOR SELECT
USING (
  bucket_id IN ('lesson-plans', 'lesson-resources') AND
  auth.role() = 'teacher' OR auth.role() = 'admin'
);
```

---
