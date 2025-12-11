# Story 4.1: Database Schema for Progress Tracking

**Epic:** Epic 4 - Learning Module Delivery & Navigation

As a **developer**,
I want **database tables for tracking student progress through modules**,
So that **students' learning state is persisted and progress can be visualized**.

**Acceptance Criteria:**

**Given** The courses and modules tables exist (Epic 3)
**When** I create progress tracking schema
**Then** The following tables are created:

**Table 1: `module_progress`**
- `id` (UUID, primary key, default gen_random_uuid())
- `user_id` (UUID, foreign key → `profiles(id)` ON DELETE CASCADE)
- `module_id` (UUID, foreign key → `modules(id)` ON DELETE CASCADE)
- `course_id` (UUID, foreign key → `courses(id)` ON DELETE CASCADE) - Denormalized for performance
- `status` (enum: 'not_started', 'in_progress', 'completed')
- `progress_percentage` (integer, default 0) - 0-100, for video watch progress
- `time_spent_seconds` (integer, default 0) - Total time spent on module
- `last_accessed_at` (timestamp with time zone, default now())
- `started_at` (timestamp with time zone, nullable)
- `completed_at` (timestamp with time zone, nullable)
- `created_at` (timestamp with time zone, default now())
- `updated_at` (timestamp with time zone, default now())
- `deleted_at` (timestamp with time zone, default NULL) ← **Soft delete**
- Unique constraint on (`user_id`, `module_id`) WHERE `deleted_at IS NULL`

**Table 2: `learning_sessions`**
- `id` (UUID, primary key, default gen_random_uuid())
- `user_id` (UUID, foreign key → `profiles(id)` ON DELETE CASCADE)
- `module_id` (UUID, foreign key → `modules(id)` ON DELETE CASCADE)
- `session_start` (timestamp with time zone, not null)
- `session_end` (timestamp with time zone, nullable) - NULL if session active
- `duration_seconds` (integer, default 0)
- `created_at` (timestamp with time zone, default now())
- Note: NO `deleted_at` - This is analytics data, kept for historical tracking

**And** RLS policies are created:

**module_progress table:**
- ✅ `Users can SELECT their own progress`: `user_id = auth.uid() AND deleted_at IS NULL`
- ✅ `Users can INSERT/UPDATE their own progress`: `user_id = auth.uid()`
- ✅ `Teachers can SELECT progress of their students`: Via `teacher_class_links` (Epic 8)
- ✅ `Parents can SELECT progress of linked children`: Via `parent_child_links`
- ✅ `Admins can SELECT all progress`

**learning_sessions table:**
- ✅ `Users can SELECT their own sessions`: `user_id = auth.uid()`
- ✅ `Users can INSERT sessions`: `user_id = auth.uid()`
- ✅ `Service role can UPDATE sessions`: For session close operations
- ✅ `Teachers/Parents can SELECT sessions of their students/children`
- ✅ `Admins can SELECT all sessions`

**And** Indexes are created for performance:
```sql
CREATE INDEX idx_module_progress_user ON module_progress(user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_module_progress_module ON module_progress(module_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_module_progress_course ON module_progress(course_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_learning_sessions_user ON learning_sessions(user_id);
CREATE INDEX idx_learning_sessions_active ON learning_sessions(user_id, session_end) WHERE session_end IS NULL;
```

**And** Helper functions are created:
```sql
-- Get user's current progress in a course
CREATE OR REPLACE FUNCTION get_course_progress(p_user_id UUID, p_course_id UUID)
RETURNS INTEGER AS $$
  SELECT COALESCE(
    ROUND(
      (COUNT(CASE WHEN status = 'completed' THEN 1 END)::DECIMAL / COUNT(*)::DECIMAL) * 100
    ),
    0
  )::INTEGER
  FROM module_progress
  WHERE user_id = p_user_id
  AND course_id = p_course_id
  AND deleted_at IS NULL;
$$ LANGUAGE SQL SECURITY DEFINER;

-- Get user's last accessed module in a course
CREATE OR REPLACE FUNCTION get_last_accessed_module(p_user_id UUID, p_course_id UUID)
RETURNS UUID AS $$
  SELECT module_id
  FROM module_progress
  WHERE user_id = p_user_id
  AND course_id = p_course_id
  AND deleted_at IS NULL
  ORDER BY last_accessed_at DESC
  LIMIT 1;
$$ LANGUAGE SQL SECURITY DEFINER;
```

**And** Soft delete pattern is applied
**And** Migrations can be applied successfully

---
