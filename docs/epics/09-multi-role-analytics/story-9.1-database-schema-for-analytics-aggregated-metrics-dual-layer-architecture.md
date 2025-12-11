# Story 9.1: Database Schema for Analytics & Aggregated Metrics (Dual-Layer Architecture)

**Epic:** Epic 9 - Multi-Role Analytics & Reporting

As a **developer**,
I want **a dual-layer analytics architecture with real-time aggregation and materialized views**,
So that **students get near-instant feedback (≤20s) while teachers/admins get efficient heavy reports**.

**Acceptance Criteria:**

**Given** Supabase is connected with existing course, enrollment, and assessment data
**When** I create analytics database migrations
**Then** A **dual-layer analytics architecture** exists:

---

### **Layer 1: Real-Time Analytics (≤20s latency for students, UXR32 compliance)**

**Table: `real_time_aggregates`** (trigger-based updates)
- `id` (UUID, primary key, default gen_random_uuid())
- `user_id` (UUID, not null, references profiles(id) ON DELETE CASCADE)
- `course_id` (UUID, not null, references courses(id) ON DELETE CASCADE)
- `module_id` (UUID, nullable, references modules(id) ON DELETE SET NULL)
- **Aggregated Metrics:**
  - `seconds_spent` (integer, default 0) - Total time spent in this course
  - `modules_completed` (integer, default 0) - Count of completed modules
  - `assessments_passed` (integer, default 0) - Count of passed assessments
  - `current_progress_percentage` (integer, default 0) - Overall course progress
  - `last_module_accessed` (UUID, nullable) - Most recent module ID
  - `last_activity_at` (timestamp with time zone, default now())
- `created_at` (timestamp with time zone, default now())
- `updated_at` (timestamp with time zone, default now())
- **Unique constraint:** (user_id, course_id) - One aggregate row per user per course

**Indexes:**
```sql
CREATE INDEX idx_rta_user_id ON real_time_aggregates(user_id);
CREATE INDEX idx_rta_last_activity ON real_time_aggregates(last_activity_at);
CREATE INDEX idx_rta_user_course ON real_time_aggregates(user_id, course_id);
```

**Trigger-Based Aggregation:**
```sql
-- Auto-update real_time_aggregates on module_progress INSERT/UPDATE
CREATE OR REPLACE FUNCTION update_realtime_aggregates()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO real_time_aggregates (
    user_id, course_id, module_id, seconds_spent, modules_completed,
    current_progress_percentage, last_module_accessed, last_activity_at
  )
  VALUES (
    NEW.user_id,
    (SELECT course_id FROM modules WHERE id = NEW.module_id),
    NEW.module_id,
    COALESCE(NEW.time_spent_seconds, 0),
    CASE WHEN NEW.status = 'completed' THEN 1 ELSE 0 END,
    NEW.progress_percentage,
    NEW.module_id,
    now()
  )
  ON CONFLICT (user_id, course_id)
  DO UPDATE SET
    seconds_spent = real_time_aggregates.seconds_spent + COALESCE(NEW.time_spent_seconds, 0),
    modules_completed = real_time_aggregates.modules_completed + CASE WHEN NEW.status = 'completed' THEN 1 ELSE 0 END,
    current_progress_percentage = GREATEST(real_time_aggregates.current_progress_percentage, NEW.progress_percentage),
    last_module_accessed = NEW.module_id,
    last_activity_at = now(),
    updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_realtime_aggregates
AFTER INSERT OR UPDATE ON module_progress
FOR EACH ROW
EXECUTE FUNCTION update_realtime_aggregates();
```

**RLS Policies (Layer 1):**
```sql
-- Students can read their own aggregates
CREATE POLICY rta_select_self ON real_time_aggregates
FOR SELECT
USING (auth.uid() = user_id);

-- Parents can read linked children aggregates
CREATE POLICY rta_select_parent ON real_time_aggregates
FOR SELECT
USING (is_parent_of(auth.uid(), user_id));

-- Service role has full access for trigger updates
```

**Use Cases for Layer 1:**
- Student personal dashboard (Story 9.2) - "Continue Learning" widget
- Student progress widgets - module completion, time-on-task
- Parent child activity summary - recent activity timestamps

---

### **Layer 2: Materialized Views (5-minute refresh for teachers/admins)**

**Table 1: `user_analytics_snapshot`** (materialized view)
- `user_id` (UUID, primary key)
- `total_courses_enrolled` (integer)
- `total_courses_completed` (integer)
- `total_modules_completed` (integer)
- `total_assessments_taken` (integer)
- `total_assessments_passed` (integer)
- `average_assessment_score` (integer) - percentage
- `total_learning_hours` (integer)
- `total_certificates_earned` (integer)
- `current_dreyfus_stage` (text)
- `last_activity_date` (timestamp with time zone)
- `snapshot_date` (timestamp with time zone, default now())

**Table 2: `course_analytics_snapshot`** (materialized view)
- `course_id` (UUID, primary key)
- `total_enrollments` (integer)
- `total_completions` (integer)
- `completion_rate` (numeric) - percentage
- `average_time_to_complete_hours` (integer)
- `average_assessment_score` (integer)
- `total_certificates_issued` (integer)
- `snapshot_date` (timestamp with time zone, default now())

**Table 3: `class_analytics_snapshot`** (materialized view for teachers)
- `teacher_id` (UUID)
- `class_id` (UUID) - references teacher-student linking (Epic 8)
- `student_count` (integer)
- `total_courses_assigned` (integer)
- `average_completion_rate` (numeric)
- `students_at_risk` (integer) - students with < 50% progress or no activity in 7+ days
- `snapshot_date` (timestamp with time zone, default now())

**Table 4: `platform_analytics_snapshot`** (materialized view for admins)
- `snapshot_date` (timestamp with time zone, primary key)
- `total_users` (integer)
- `total_students` (integer)
- `total_teachers` (integer)
- `total_parents` (integer)
- `total_professionals` (integer)
- `monthly_active_users` (integer) - users with activity in last 30 days
- `total_courses` (integer)
- `total_enrollments` (integer)
- `total_certificates_issued` (integer)
- `average_engagement_hours` (numeric)

**Materialized View Refresh (pg_cron or Edge Function):**
```sql
-- Refresh every 5 minutes
SELECT cron.schedule(
  'refresh-analytics-snapshots',
  '*/5 * * * *',
  $$
    REFRESH MATERIALIZED VIEW CONCURRENTLY user_analytics_snapshot;
    REFRESH MATERIALIZED VIEW CONCURRENTLY course_analytics_snapshot;
    REFRESH MATERIALIZED VIEW CONCURRENTLY class_analytics_snapshot;
    REFRESH MATERIALIZED VIEW CONCURRENTLY platform_analytics_snapshot;
  $$
);
```

**RLS Policies (Layer 2):**
- Students can SELECT their own row in `user_analytics_snapshot`
- Parents can SELECT rows for their linked children
- Teachers can SELECT `class_analytics_snapshot` for their classes
- Admins can SELECT all snapshots
- Service role has full access

**Use Cases for Layer 2:**
- Teacher class analytics dashboard (Story 9.4) - class-wide reports
- Admin platform metrics (Story 9.6) - KPIs, trend analysis
- Parent weekly summaries - historical progress reports

---

**And** Polling frequencies match layer purpose:
- **Students:** 15 seconds (Layer 1 real-time data, UXR32 compliance)
- **Teachers:** 30 seconds (Layer 2 materialized views)
- **Admins:** 60 seconds (Layer 2 materialized views)

**And** Note on soft delete:
- `real_time_aggregates` NO soft delete (operational data, cleared on hard delete via CASCADE)
- Materialized views are IMMUTABLE (no updates, no deletes)
- Snapshots retained for historical trend analysis
- No `deleted_at` field needed (read-only aggregations)

📖 **Full real-time analytics architecture:** See [`docs/architecture/analytics/realtime-architecture.md`](../../architecture/analytics/realtime-architecture.md)

---
