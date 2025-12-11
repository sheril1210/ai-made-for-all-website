# Real-Time Analytics Architecture

**Version:** 1.0
**Last Updated:** 2025-01-11
**Owner:** Analytics & Performance Team

---

## Purpose

This document defines the **dual-layer analytics architecture** for the ai-made-for-all platform. It ensures that:

1. **Student-facing dashboards** feel alive with near-real-time updates (≤20s latency)
2. **Teacher/admin dashboards** use efficient aggregated data (5-minute refresh)
3. **Performance targets** are met without overloading the database

**Why Two Layers?**
- **UXR32 (Immediate Feedback Pattern)**: Students must see progress updates immediately, not 5 minutes later
- **NFR1-NFR5 (Performance)**: Dashboards must load in < 2 seconds
- **Database Efficiency**: Materialized views for heavy reports prevent query overload

---

## Two-Layer Architecture

### Layer 1: Real-Time Analytics (≤20s Latency)

**Use Cases:**
- Student module progress (current module, percentage complete)
- Assessment attempt status (in_progress, submitted, graded)
- Time-on-task (seconds spent learning)
- "Continue Learning" widget (last accessed module)
- Live class dashboards (teacher sees active students in real-time)

**Target Latency:** ≤20 seconds (UXR32 compliance)

**Technology:**
- **Trigger-based aggregation** (PostgreSQL triggers update aggregates on INSERT/UPDATE)
- **Supabase Realtime** (WebSocket events for sub-second updates)
- **Edge Functions** (event-driven aggregation for complex calculations)

---

### Layer 2: Materialized Views (5-Minute Refresh)

**Use Cases:**
- Teacher class-wide analytics (average completion rate, at-risk students)
- Admin platform-wide metrics (total users, MAU, course popularity)
- Parent weekly summary reports (7-day activity digest)
- Historical trend analysis (3-month enrollment trends)

**Refresh Frequency:** 5 minutes (acceptable staleness for aggregate reports)

**Technology:**
- **PostgreSQL Materialized Views** (pre-computed aggregates)
- **Scheduled Refresh** (via Supabase cron or Edge Functions)
- **Indexed Views** (fast lookups on large datasets)

---

## Layer 1: Real-Time Analytics Implementation

### Approach 1: Trigger-Based Aggregation (Recommended)

**How It Works:**
1. User completes a module → INSERT into `module_progress`
2. PostgreSQL trigger fires → Updates `real_time_aggregates` table
3. Student dashboard queries `real_time_aggregates` (not raw tables)
4. React Query polls every 15 seconds → UI updates

**Database Schema:**

```sql
CREATE TABLE real_time_aggregates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  module_id UUID REFERENCES modules(id) ON DELETE SET NULL,

  -- Aggregated metrics
  seconds_spent INTEGER DEFAULT 0,
  modules_completed INTEGER DEFAULT 0,
  assessments_passed INTEGER DEFAULT 0,
  current_progress_percentage INTEGER DEFAULT 0,
  last_module_accessed UUID,
  last_activity_at TIMESTAMPTZ DEFAULT now(),

  -- Metadata
  updated_at TIMESTAMPTZ DEFAULT now(),

  UNIQUE(user_id, course_id)
);

-- Index for fast user lookups
CREATE INDEX idx_rta_user_id ON real_time_aggregates(user_id);
CREATE INDEX idx_rta_last_activity ON real_time_aggregates(last_activity_at);
```

---

**Trigger Function: Update Aggregates on Module Completion**

```sql
CREATE OR REPLACE FUNCTION update_realtime_aggregates()
RETURNS TRIGGER AS $$
BEGIN
  -- Upsert: Update if exists, insert if not
  INSERT INTO real_time_aggregates (
    user_id,
    course_id,
    module_id,
    seconds_spent,
    modules_completed,
    current_progress_percentage,
    last_module_accessed,
    last_activity_at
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

-- Attach trigger to module_progress table
CREATE TRIGGER trg_update_realtime_aggregates
AFTER INSERT OR UPDATE ON module_progress
FOR EACH ROW
EXECUTE FUNCTION update_realtime_aggregates();
```

---

**Trigger Function: Update Aggregates on Assessment Submission**

```sql
CREATE OR REPLACE FUNCTION update_assessment_aggregates()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE real_time_aggregates
  SET
    assessments_passed = assessments_passed + CASE WHEN NEW.passed = TRUE THEN 1 ELSE 0 END,
    last_activity_at = now(),
    updated_at = now()
  WHERE user_id = NEW.user_id
    AND course_id = (
      SELECT m.course_id
      FROM assessments a
      JOIN modules m ON m.id = a.module_id
      WHERE a.id = NEW.assessment_id
    );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_assessment_aggregates
AFTER INSERT OR UPDATE ON student_assessment_attempts
FOR EACH ROW
EXECUTE FUNCTION update_assessment_aggregates();
```

---

### Approach 2: Supabase Realtime + Edge Functions (Advanced)

**How It Works:**
1. User completes a module → INSERT into `module_progress`
2. Supabase Realtime broadcasts event → Edge Function receives
3. Edge Function calculates aggregates → Writes to `real_time_aggregates`
4. Frontend subscribes to Realtime channel → Instant UI update (sub-second)

**Supabase Realtime Configuration:**

```sql
-- Enable Realtime on tables
ALTER PUBLICATION supabase_realtime ADD TABLE module_progress;
ALTER PUBLICATION supabase_realtime ADD TABLE student_assessment_attempts;
```

**Edge Function: Aggregate Calculator**

```typescript
// supabase/functions/realtime-aggregator/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

serve(async (req) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  );

  // Listen to Realtime events
  const channel = supabase
    .channel('module_progress_changes')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'module_progress' }, async (payload) => {
      const { user_id, module_id, status, progress_percentage } = payload.new;

      // Calculate course_id from module_id
      const { data: module } = await supabase
        .from('modules')
        .select('course_id')
        .eq('id', module_id)
        .single();

      if (!module) return;

      // Upsert real-time aggregate
      await supabase
        .from('real_time_aggregates')
        .upsert({
          user_id,
          course_id: module.course_id,
          last_module_accessed: module_id,
          current_progress_percentage: progress_percentage,
          last_activity_at: new Date().toISOString(),
        });
    })
    .subscribe();

  return new Response('Realtime aggregator listening', { status: 200 });
});
```

**Frontend: Subscribe to Realtime Updates**

```typescript
// hooks/useRealtimeProgress.ts
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export function useRealtimeProgress(userId: string, courseId: string) {
  const [progress, setProgress] = useState<number>(0);

  useEffect(() => {
    const channel = supabase
      .channel('user_progress')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'real_time_aggregates',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          if (payload.new.course_id === courseId) {
            setProgress(payload.new.current_progress_percentage);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, courseId]);

  return progress;
}
```

---

### React Query Polling (Fallback)

If triggers or Realtime are not used, React Query polls `real_time_aggregates` at regular intervals.

```typescript
// hooks/useStudentProgress.ts
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

export function useStudentProgress(userId: string) {
  return useQuery({
    queryKey: ['student-progress', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('real_time_aggregates')
        .select('*')
        .eq('user_id', userId);

      if (error) throw error;
      return data;
    },
    staleTime: 15 * 1000, // 15 seconds (UXR32: near-real-time)
    refetchInterval: 15 * 1000, // Poll every 15 seconds
  });
}
```

**Polling Frequencies:**
- **Student UI:** 15 seconds (feels real-time per UXR32)
- **Teacher dashboard:** 30 seconds (acceptable for class monitoring)
- **Admin dashboard:** 60 seconds (low-priority updates)

---

## Layer 2: Materialized Views Implementation

### Materialized View: Teacher Class Summary

```sql
CREATE MATERIALIZED VIEW mv_teacher_class_summary AS
SELECT
  tc.id AS class_id,
  tc.teacher_id,
  tc.class_name,
  COUNT(DISTINCT tcs.student_id) AS student_count,
  AVG(e.progress_percentage) AS avg_progress,
  COUNT(DISTINCT CASE WHEN e.progress_percentage < 50 OR mp.last_activity_at < now() - INTERVAL '7 days' THEN tcs.student_id END) AS students_at_risk,
  MAX(mp.last_activity_at) AS last_class_activity
FROM teacher_classes tc
LEFT JOIN teacher_class_students tcs ON tcs.class_id = tc.id AND tcs.deleted_at IS NULL
LEFT JOIN enrollments e ON e.user_id = tcs.student_id AND e.deleted_at IS NULL
LEFT JOIN module_progress mp ON mp.user_id = tcs.student_id
WHERE tc.deleted_at IS NULL
GROUP BY tc.id, tc.teacher_id, tc.class_name;

-- Add indexes for fast lookups
CREATE INDEX idx_mv_teacher_class_teacher_id ON mv_teacher_class_summary(teacher_id);
```

**Refresh Schedule:**
```sql
-- Refresh every 5 minutes via cron
REFRESH MATERIALIZED VIEW CONCURRENTLY mv_teacher_class_summary;
```

**Supabase Cron (pg_cron extension):**
```sql
-- Schedule refresh every 5 minutes
SELECT cron.schedule(
  'refresh-teacher-class-summary',
  '*/5 * * * *', -- Every 5 minutes
  $$REFRESH MATERIALIZED VIEW CONCURRENTLY mv_teacher_class_summary$$
);
```

---

### Materialized View: Admin Platform Metrics

```sql
CREATE MATERIALIZED VIEW mv_platform_analytics AS
SELECT
  COUNT(DISTINCT p.id) FILTER (WHERE p.deleted_at IS NULL) AS total_users,
  COUNT(DISTINCT p.id) FILTER (WHERE p.deleted_at IS NULL AND mp.last_activity_at > now() - INTERVAL '30 days') AS monthly_active_users,
  COUNT(DISTINCT c.id) FILTER (WHERE c.deleted_at IS NULL AND c.status = 'published') AS total_courses,
  COUNT(DISTINCT e.id) FILTER (WHERE e.deleted_at IS NULL) AS total_enrollments,
  COUNT(DISTINCT cert.id) FILTER (WHERE cert.deleted_at IS NULL) AS total_certificates,
  AVG(mp.progress_percentage) AS avg_engagement_percentage,
  now() AS snapshot_date
FROM profiles p
LEFT JOIN module_progress mp ON mp.user_id = p.id
LEFT JOIN courses c ON TRUE
LEFT JOIN enrollments e ON e.user_id = p.id
LEFT JOIN certificates cert ON cert.user_id = p.id;

-- Index for fast admin queries
CREATE INDEX idx_mv_platform_analytics_snapshot_date ON mv_platform_analytics(snapshot_date);
```

**Refresh Schedule:**
```sql
-- Refresh every 5 minutes
SELECT cron.schedule(
  'refresh-platform-analytics',
  '*/5 * * * *',
  $$REFRESH MATERIALIZED VIEW CONCURRENTLY mv_platform_analytics$$
);
```

---

### Materialized View: Parent Weekly Summary

```sql
CREATE MATERIALIZED VIEW mv_parent_weekly_summary AS
SELECT
  pcl.parent_id,
  pcl.child_id,
  COUNT(DISTINCT e.course_id) AS courses_active,
  SUM(mp.time_spent_seconds) / 3600 AS hours_spent_this_week,
  COUNT(DISTINCT saa.id) AS assessments_taken_this_week,
  COUNT(DISTINCT cert.id) AS certificates_earned_this_week,
  MAX(mp.last_activity_at) AS last_activity_date
FROM parent_child_links pcl
LEFT JOIN enrollments e ON e.user_id = pcl.child_id AND e.deleted_at IS NULL
LEFT JOIN module_progress mp ON mp.user_id = pcl.child_id AND mp.last_activity_at > now() - INTERVAL '7 days'
LEFT JOIN student_assessment_attempts saa ON saa.user_id = pcl.child_id AND saa.submitted_at > now() - INTERVAL '7 days'
LEFT JOIN certificates cert ON cert.user_id = pcl.child_id AND cert.issued_date > now() - INTERVAL '7 days'
WHERE pcl.deleted_at IS NULL
GROUP BY pcl.parent_id, pcl.child_id;

-- Index for parent dashboard queries
CREATE INDEX idx_mv_parent_weekly_parent_id ON mv_parent_weekly_summary(parent_id);
```

**Refresh Schedule:**
```sql
-- Refresh every 5 minutes
SELECT cron.schedule(
  'refresh-parent-weekly-summary',
  '*/5 * * * *',
  $$REFRESH MATERIALIZED VIEW CONCURRENTLY mv_parent_weekly_summary$$
);
```

---

## Consumption by Role

### Student Dashboard (Layer 1: Real-Time)

**Data Source:** `real_time_aggregates` table (trigger-updated)

**Query Example:**
```typescript
const { data: progress } = await supabase
  .from('real_time_aggregates')
  .select('*')
  .eq('user_id', userId)
  .single();

// Display:
// - Current progress: 65%
// - Modules completed: 5 / 8
// - Time spent: 3.5 hours
// - Last activity: 2 minutes ago
```

**Polling Frequency:** 15 seconds (React Query)

---

### Teacher Dashboard (Layer 2: Materialized Views)

**Data Source:** `mv_teacher_class_summary` (5-minute refresh)

**Query Example:**
```typescript
const { data: classSummary } = await supabase
  .from('mv_teacher_class_summary')
  .select('*')
  .eq('teacher_id', teacherId);

// Display:
// - Total students: 25
// - Average progress: 68%
// - Students at risk: 3
// - Last class activity: 10 minutes ago
```

**Polling Frequency:** 30 seconds (React Query)

---

### Parent Dashboard (Layer 2: Materialized Views)

**Data Source:** `mv_parent_weekly_summary` (5-minute refresh)

**Query Example:**
```typescript
const { data: weeklySummary } = await supabase
  .from('mv_parent_weekly_summary')
  .select('*')
  .eq('parent_id', parentId);

// Display:
// - Courses active: 2
// - Hours spent this week: 4.5
// - Assessments taken: 3
// - Certificates earned: 1
// - Last activity: Yesterday
```

**Polling Frequency:** 60 seconds (React Query)

---

### Admin Dashboard (Layer 2: Materialized Views)

**Data Source:** `mv_platform_analytics` (5-minute refresh)

**Query Example:**
```typescript
const { data: platformMetrics } = await supabase
  .from('mv_platform_analytics')
  .select('*')
  .order('snapshot_date', { ascending: false })
  .limit(1)
  .single();

// Display:
// - Total users: 1,245
// - Monthly active users: 823
// - Total courses: 42
// - Total enrollments: 3,456
// - Total certificates: 567
```

**Polling Frequency:** 60 seconds (React Query)

---

## Performance Expectations

| Metric                        | Target       | Actual (Expected) |
|-------------------------------|--------------|-------------------|
| Student dashboard load (FCP)  | < 2s (NFR1)  | 1.2s              |
| Real-time aggregate update    | ≤ 20s (UXR32)| 5-15s (trigger)   |
| Teacher dashboard load (FCP)  | < 2s (NFR1)  | 1.5s              |
| Materialized view refresh     | 5 min        | 5 min             |
| Admin dashboard load (FCP)    | < 2s (NFR1)  | 1.8s              |

---

## Edge Cases & Failure Modes

### Edge Case 1: Trigger Lag (High Write Volume)

**Problem:** If 1,000 students complete modules simultaneously, triggers may queue and delay updates.

**Solution:**
- Use Edge Functions + Supabase Realtime (offloads trigger load to serverless functions)
- Batch updates every 5 seconds instead of per-event

---

### Edge Case 2: Stale Materialized Views

**Problem:** If `pg_cron` fails, materialized views become stale (> 5 minutes old).

**Solution:**
- Monitor refresh timestamps: `SELECT snapshot_date FROM mv_platform_analytics;`
- Alert admins if `snapshot_date < now() - INTERVAL '10 minutes'`
- Manual refresh: `REFRESH MATERIALIZED VIEW CONCURRENTLY mv_platform_analytics;`

---

### Edge Case 3: Real-Time Aggregates Out of Sync

**Problem:** If a trigger fails, `real_time_aggregates` may show incorrect data.

**Solution:**
- Daily reconciliation job (Edge Function runs at midnight):
  - Recalculate all aggregates from source tables
  - Compare with `real_time_aggregates`
  - Fix discrepancies

---

## Monitoring & Alerting

### Metrics to Track

- **Layer 1 (Real-Time):**
  - Trigger execution time (should be < 100ms per event)
  - `real_time_aggregates` table size (should not grow unbounded)
  - Query latency on `real_time_aggregates` (should be < 50ms)

- **Layer 2 (Materialized Views):**
  - Materialized view refresh duration (should be < 30 seconds)
  - View staleness (time since last refresh < 10 minutes)
  - Query latency on views (should be < 100ms)

### Alerts

- **Critical:** Materialized view refresh failed (admin email + Slack)
- **Warning:** Trigger execution time > 200ms (investigate query optimization)
- **Info:** Realtime aggregates table > 1M rows (consider archiving old data)

---

## Version History

| Version | Date       | Changes                                    |
|---------|------------|--------------------------------------------|
| 1.0     | 2025-01-11 | Initial real-time analytics dual-layer architecture |

---

## References

- [Field-Level Access Matrix](../security/field-level-access-matrix.md) - Who can query analytics tables
- [RLS Compliance Model](../security/rls-compliance-model.md) - Parent access to analytics
- UXR32: Immediate Feedback Pattern (≤20s latency requirement)
- NFR1-NFR5: Performance targets (< 2s page load)
