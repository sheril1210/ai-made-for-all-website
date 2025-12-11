# View-First Query Architecture: Frontend Table Access Prevention

**Version:** 1.0
**Last Updated:** 2025-01-11
**Owner:** Database & Architecture Team

---

## Purpose

This document defines **view-first query architecture** to ensure frontend code ONLY reads from approved views, never raw tables. This provides a centralized enforcement layer where:
- Parents automatically get masked views
- Students get real-time aggregates
- Teachers get materialized view snapshots
- Raw table access is restricted to backend only

**Why This Matters:**
- Views provide a security boundary (field masking, row filtering)
- Views provide a performance boundary (pre-aggregated data)
- Views provide a compliance boundary (COPPA/FERPA enforcement)
- Raw table access = security/performance/compliance risk

---

## The Problem

**Current State:**
```typescript
// ❌ Nothing prevents this at database level
const { data } = await supabase
  .from("profiles")  // Raw table (all fields, no masking)
  .select("*");

// Parent now sees child email (COPPA violation)
```

**Ideal State:**
```typescript
// ✅ Enforced by typed helpers + ESLint
import { getProfileForParent } from '@/lib/db/queries';

const profile = await getProfileForParent(childId);
// Automatically uses profiles_for_parents (email masked)
```

---

## Enforcement Layers

### **Layer 1: ESLint + Typed Helpers (Already Implemented)**

✅ **Status:** Implemented in Phase 3
- ESLint rules prevent direct `supabase.from()` calls
- Typed query helpers enforce view usage
- Build fails if developers bypass helpers

**Reference:** [Masked View Enforcement](./masked-view-enforcement.md)

---

### **Layer 2: Database-Level View Registry (Policy Documentation)**

**Purpose:** Document which views are approved for frontend access

**File:** `supabase/migrations/YYYYMMDDHHMMSS_view_registry.sql`

```sql
-- ========================================
-- Frontend View Registry
-- ========================================
--
-- Purpose: Document approved views for frontend queries
-- This is NOT enforced at database level (ESLint enforces)
-- This serves as documentation for developers and auditors
--
-- Reference: docs/architecture/enforcement/view-first-architecture.md

-- ========================================
-- Metadata Table: Approved Frontend Views
-- ========================================

CREATE TABLE IF NOT EXISTS allowed_frontend_views (
  view_name TEXT PRIMARY KEY,
  purpose TEXT NOT NULL,
  target_role TEXT NOT NULL,  -- 'student', 'parent', 'teacher', 'admin'
  data_freshness TEXT NOT NULL,  -- 'realtime' (<20s), 'snapshot' (5min)
  created_at TIMESTAMPTZ DEFAULT now()
);

COMMENT ON TABLE allowed_frontend_views IS
  'Registry of views approved for frontend access. ' ||
  'Frontend code MUST query these views, not raw tables.';

-- ========================================
-- Seed Approved Views
-- ========================================

INSERT INTO allowed_frontend_views (view_name, purpose, target_role, data_freshness) VALUES
-- Student views (real-time)
('real_time_aggregates', 'Student course progress and activity', 'student', 'realtime'),

-- Parent views (masked)
('profiles_for_parents', 'Parent view of child profile (email masked)', 'parent', 'snapshot'),
('saa_for_parents', 'Parent view of child assessments (score buckets)', 'parent', 'snapshot'),
('qa_questions_for_parents', 'Parent view of Q&A activity (content masked)', 'parent', 'snapshot'),
('enrollments_for_parents', 'Parent view of child enrollments (timestamp masked)', 'parent', 'snapshot'),

-- Teacher views (materialized)
('mv_teacher_class_summary', 'Teacher class-wide analytics', 'teacher', 'snapshot'),
('mv_course_performance', 'Teacher course performance metrics', 'teacher', 'snapshot'),

-- Admin views (materialized)
('platform_analytics_snapshot', 'Platform-wide KPIs', 'admin', 'snapshot'),
('course_analytics_snapshot', 'Course performance metrics', 'admin', 'snapshot'),
('user_analytics_snapshot', 'User-level analytics (all users)', 'admin', 'snapshot')

ON CONFLICT (view_name) DO NOTHING;

-- ========================================
-- Query to View Approved Views
-- ========================================

-- List all approved frontend views
SELECT view_name, purpose, target_role, data_freshness
FROM allowed_frontend_views
ORDER BY target_role, view_name;
```

**Effect:**
- Developers can query `allowed_frontend_views` to see approved views
- Auditors can verify all frontend views are documented
- Architecture team can review view registry during code reviews

---

### **Layer 3: Code Review Checklist**

**When Reviewing PRs:**

1. **Check Database Queries:**
   - [ ] No direct `supabase.from("table_name")` in components
   - [ ] All queries use typed helpers from `@/lib/db/queries`
   - [ ] All analytics use hooks from `@/hooks/analytics/*`

2. **Check New Views:**
   - [ ] If new view created, is it added to `allowed_frontend_views`?
   - [ ] Does new view enforce field masking (if for parents)?
   - [ ] Does new view filter soft-deleted records (`deleted_at IS NULL`)?

3. **Check Backend Queries:**
   - [ ] Backend/admin code CAN query raw tables (allowed in `/api/admin/**`)
   - [ ] Service role usage is justified (admin operation, not frontend)

---

## Approved View Patterns

### **Pattern 1: Parent Masked Views**

**Purpose:** Show activity summary, hide private content

```sql
-- profiles_for_parents
CREATE VIEW profiles_for_parents AS
SELECT
  id,
  full_name,
  avatar_url,
  CASE WHEN deleted_at IS NOT NULL THEN TRUE ELSE FALSE END AS was_deleted,
  created_at
FROM profiles;
-- Masked: email, date_of_birth, demographics
```

**Usage:**
```typescript
import { getProfileForParent } from '@/lib/db/queries';
const profile = await getProfileForParent(childId);
// Returns: { id, full_name, avatar_url, was_deleted, created_at }
```

---

### **Pattern 2: Student Real-Time Views**

**Purpose:** Show near-instant progress updates (≤20s latency)

```sql
-- real_time_aggregates (table, not view)
-- Auto-updated by triggers on module_progress
CREATE TABLE real_time_aggregates (
  user_id UUID,
  course_id UUID,
  current_progress_percentage INTEGER,
  modules_completed INTEGER,
  last_activity_at TIMESTAMPTZ,
  ...
);
```

**Usage:**
```typescript
import { useStudentAnalytics } from '@/hooks/analytics/useStudentAnalytics';
const { data } = useStudentAnalytics(userId);
// Polls every 15s, returns real-time progress
```

---

### **Pattern 3: Teacher Materialized Views**

**Purpose:** Show class-wide analytics (5-min refresh)

```sql
-- mv_teacher_class_summary
CREATE MATERIALIZED VIEW mv_teacher_class_summary AS
SELECT
  tc.id AS class_id,
  tc.teacher_id,
  COUNT(DISTINCT tcs.student_id) AS student_count,
  AVG(e.progress_percentage) AS avg_progress,
  COUNT(DISTINCT CASE WHEN ... THEN tcs.student_id END) AS students_at_risk,
  MAX(mp.last_activity_at) AS last_class_activity
FROM teacher_classes tc
LEFT JOIN teacher_class_students tcs ON tcs.class_id = tc.id
LEFT JOIN enrollments e ON e.user_id = tcs.student_id
WHERE tc.deleted_at IS NULL AND tcs.deleted_at IS NULL
GROUP BY tc.id, tc.teacher_id;
```

**Usage:**
```typescript
import { useTeacherClassAnalytics } from '@/hooks/analytics/useTeacherAnalytics';
const { data } = useTeacherClassAnalytics(teacherId);
// Polls every 30s, returns class summary
```

---

## Tables FORBIDDEN for Frontend Access

**Raw Tables (Backend Only):**
- `profiles` (use `profiles_for_parents` for parents)
- `student_assessment_attempts` (use `saa_for_parents` for parents)
- `qa_questions` (use `qa_questions_for_parents` for parents)
- `enrollments` (use `enrollments_for_parents` for parents)
- `parental_consents` (admin/service only, immutable audit log)
- `admin_actions` (admin only, immutable audit log)
- `moderation_log` (admin only, immutable audit log)

**Enforcement:**
- ESLint blocks direct queries to these tables in frontend
- Typed helpers route to appropriate views
- RLS policies restrict access even if ESLint bypassed

---

## Admin/Backend Exception

**Backend/admin code CAN query raw tables:**

```typescript
// src/app/api/admin/users/route.ts
// ✅ ALLOWED: Server-side API route

import { createClient } from '@supabase/supabase-js';

export async function GET() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!  // Service role bypasses RLS
  );

  const { data } = await supabase
    .from('profiles')  // ✅ Raw table access allowed here
    .select('*');

  return Response.json(data);
}
```

**ESLint Exception:**
```javascript
// .eslintrc.js
{
  overrides: [
    {
      files: ["src/app/api/**", "src/lib/admin/**"],
      rules: {
        "no-restricted-imports": "off",  // Allow direct supabase access
      }
    }
  ]
}
```

---

## Migration Checklist

- [ ] Create `allowed_frontend_views` metadata table
- [ ] Seed table with approved views
- [ ] Document view purposes and target roles
- [ ] Update code review checklist to verify view usage
- [ ] Add query to list approved views in developer docs

---

## Auditing Frontend Query Patterns

**Query to find unapproved view usage:**

```sql
-- This query would require database query logging
-- Shows which tables/views are being queried by frontend

SELECT
  query_text,
  COUNT(*) AS query_count
FROM query_logs
WHERE
  query_text ~* 'FROM (profiles|student_assessment_attempts|qa_questions)'
  AND query_text !~* 'profiles_for_parents|saa_for_parents|qa_questions_for_parents'
GROUP BY query_text
ORDER BY query_count DESC;

-- Expected: Zero results (all queries use approved views)
```

---

## Developer Workflow

1. **Need to query child profile data?**
   - ✅ Use `getProfileForParent()` → `profiles_for_parents` view
   - ❌ NOT `supabase.from("profiles")`

2. **Need student progress data?**
   - ✅ Use `useStudentAnalytics()` → `real_time_aggregates` table
   - ❌ NOT `supabase.from("module_progress")`

3. **Need class analytics?**
   - ✅ Use `useTeacherClassAnalytics()` → `mv_teacher_class_summary` view
   - ❌ NOT `supabase.from("enrollments").aggregate(...)`

4. **Need to create new view?**
   - ✅ Add to `allowed_frontend_views` table
   - ✅ Document purpose, target role, data freshness
   - ✅ Add typed helper to `@/lib/db/queries`
   - ✅ Add RLS policy to view
   - ✅ Add ESLint exception if needed

---

## Version History

| Version | Date       | Changes                                      |
|---------|------------|----------------------------------------------|
| 1.0     | 2025-01-11 | Initial view-first architecture documentation |

---

## References

- [Masked View Enforcement](./masked-view-enforcement.md) - ESLint + typed helpers
- [Analytics Hook Enforcement](./analytics-hook-enforcement.md) - Real-time vs materialized views
- [RLS Compliance Model](../security/rls-compliance-model.md) - Parent masked views
- [Real-Time Analytics Architecture](../analytics/realtime-architecture.md) - Dual-layer design
