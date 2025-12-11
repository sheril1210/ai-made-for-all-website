# Analytics Hook Enforcement: Real-Time Data Layer Correctness

**Version:** 1.0
**Last Updated:** 2025-01-11
**Owner:** Frontend & Performance Team

---

## Purpose

This document defines **frontend hook-level enforcement** of the dual-layer analytics architecture to prevent UX violations. Without enforcement, developers can accidentally query the wrong layer and break real-time requirements.

**Why Enforcement is Mandatory:**
- Students polling materialized views → stale dashboards (violates UXR32: ≤20s latency)
- Admins polling real-time aggregates → unnecessary load (wastes database resources)
- Direct Supabase queries in components → bypasses optimization
- One wrong query = broken user experience for entire role

---

## The Problem

**Dual-layer architecture exists:**
- **Layer 1:** `real_time_aggregates` (trigger-based, ≤20s latency) for **students**
- **Layer 2:** Materialized views (5-min refresh) for **teachers/admins**

**But nothing prevents:**
```typescript
// ❌ VIOLATION: Student dashboard querying materialized view
export function StudentDashboard() {
  const { data } = await supabase
    .from("user_analytics_snapshot")  // Layer 2 (5-min stale)
    .select("*")
    .eq("user_id", userId);

  // Student sees progress update after 5 minutes (UXR32 violation)
  return <div>Progress: {data.progress_percentage}%</div>;
}
```

**Expected:**
```typescript
// ✅ CORRECT: Student dashboard querying real-time aggregates
export function StudentDashboard() {
  const { data } = useStudentAnalytics(userId);  // Layer 1 (≤20s fresh)

  // Student sees progress update within 20 seconds (UXR32 compliance)
  return <div>Progress: {data.progress_percentage}%</div>;
}
```

---

## Enforcement Strategy

### **Rule E: All Pages Must Use Official Analytics Hooks**

**Enforcement Mechanism:** ESLint + TypeScript hooks + banned imports

---

## ESLint Configuration

**File:** `.eslintrc.js`

```javascript
module.exports = {
  rules: {
    // Prevent direct Supabase access in analytics pages
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          {
            group: ["**/lib/supabase/**"],
            importNames: ["supabase"],
            message: "Use analytics hooks (@/hooks/analytics/*) instead of direct Supabase access in dashboards"
          }
        ]
      }
    ],

    // Prevent raw table queries in components
    "no-restricted-syntax": [
      "error",
      {
        selector: "CallExpression[callee.property.name='from'][arguments.0.value=/analytics|aggregates/]",
        message: "Do not query analytics tables directly. Use useStudentAnalytics, useTeacherAnalytics, or useAdminAnalytics"
      }
    ]
  },

  // Apply rules to dashboard pages
  overrides: [
    {
      files: [
        "src/app/(dashboard)/**",
        "src/app/(student)/**",
        "src/app/(teacher)/**",
        "src/app/(admin)/**",
        "src/components/analytics/**"
      ],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            patterns: ["**/lib/supabase/**"],
            message: "Analytics dashboards must use hooks, not direct Supabase queries"
          }
        ]
      }
    }
  ]
};
```

**Effect:**
- Dashboard components CANNOT import `supabase`
- Dashboard components CANNOT call `.from("real_time_aggregates")` or `.from("user_analytics_snapshot")`
- Developers MUST use role-specific analytics hooks

---

## Role-Based Analytics Hooks

### **Student Analytics Hook (Layer 1: Real-Time)**

**File:** `src/hooks/analytics/useStudentAnalytics.ts`

```typescript
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';

export interface StudentAnalytics {
  user_id: string;
  course_id: string;
  seconds_spent: number;
  modules_completed: number;
  assessments_passed: number;
  current_progress_percentage: number;
  last_module_accessed: string | null;
  last_activity_at: string;
}

/**
 * Student analytics hook (Layer 1: Real-Time Aggregates)
 *
 * Data Source: real_time_aggregates (trigger-based updates)
 * Polling Frequency: 15 seconds (UXR32: ≤20s latency)
 * Target Latency: ≤20 seconds from student action to dashboard update
 *
 * Use Cases:
 * - Student personal dashboard
 * - "Continue Learning" widget
 * - Course progress cards
 */
export function useStudentAnalytics(userId: string) {
  return useQuery<StudentAnalytics[]>({
    queryKey: ['student-analytics', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('real_time_aggregates')  // ✅ Layer 1 (real-time)
        .select('*')
        .eq('user_id', userId)
        .order('last_activity_at', { ascending: false });

      if (error) throw new Error(`Failed to fetch student analytics: ${error.message}`);
      return data;
    },
    staleTime: 15 * 1000,      // 15 seconds (UXR32 compliance)
    refetchInterval: 15 * 1000, // Poll every 15 seconds
    refetchOnWindowFocus: true, // Refresh when user returns to tab
  });
}

/**
 * Single course analytics for student
 *
 * Use Case: Course detail page
 */
export function useStudentCourseAnalytics(userId: string, courseId: string) {
  return useQuery<StudentAnalytics>({
    queryKey: ['student-course-analytics', userId, courseId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('real_time_aggregates')
        .select('*')
        .eq('user_id', userId)
        .eq('course_id', courseId)
        .single();

      if (error) throw new Error(`Failed to fetch course analytics: ${error.message}`);
      return data;
    },
    staleTime: 15 * 1000,
    refetchInterval: 15 * 1000,
  });
}
```

---

### **Teacher Analytics Hook (Hybrid: Layer 1 + Layer 2)**

**File:** `src/hooks/analytics/useTeacherAnalytics.ts`

```typescript
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';

export interface TeacherClassAnalytics {
  class_id: string;
  teacher_id: string;
  class_name: string;
  student_count: number;
  avg_progress: number;
  students_at_risk: number;
  last_class_activity: string;
}

/**
 * Teacher class analytics hook (Layer 2: Materialized Views)
 *
 * Data Source: mv_teacher_class_summary (5-min refresh)
 * Polling Frequency: 30 seconds
 * Target Latency: 5 minutes (acceptable for class-wide metrics)
 *
 * Use Cases:
 * - Teacher class dashboard
 * - Class performance reports
 * - At-risk student alerts
 */
export function useTeacherClassAnalytics(teacherId: string) {
  return useQuery<TeacherClassAnalytics[]>({
    queryKey: ['teacher-class-analytics', teacherId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('mv_teacher_class_summary')  // ✅ Layer 2 (materialized view)
        .select('*')
        .eq('teacher_id', teacherId);

      if (error) throw new Error(`Failed to fetch class analytics: ${error.message}`);
      return data;
    },
    staleTime: 30 * 1000,      // 30 seconds
    refetchInterval: 30 * 1000, // Poll every 30 seconds
  });
}

/**
 * Real-time student activity for teacher (Layer 1)
 *
 * Use Case: "Students online now" widget
 */
export function useTeacherStudentActivity(classId: string) {
  return useQuery({
    queryKey: ['teacher-student-activity', classId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('real_time_aggregates')  // ✅ Layer 1 (for live activity)
        .select('user_id, last_activity_at')
        .in('user_id', await getStudentIdsForClass(classId))
        .gte('last_activity_at', new Date(Date.now() - 15 * 60 * 1000).toISOString());  // Last 15 minutes

      if (error) throw new Error(`Failed to fetch student activity: ${error.message}`);
      return data;
    },
    staleTime: 30 * 1000,
    refetchInterval: 30 * 1000,
  });
}

async function getStudentIdsForClass(classId: string): Promise<string[]> {
  const { data } = await supabase
    .from('teacher_class_students')
    .select('student_id')
    .eq('class_id', classId)
    .is('deleted_at', null);
  return data?.map(row => row.student_id) || [];
}
```

---

### **Admin Analytics Hook (Layer 2: Materialized Views)**

**File:** `src/hooks/analytics/useAdminAnalytics.ts`

```typescript
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';

export interface PlatformAnalytics {
  snapshot_date: string;
  total_users: number;
  total_students: number;
  total_teachers: number;
  monthly_active_users: number;
  total_courses: number;
  total_enrollments: number;
  total_certificates_issued: number;
  average_engagement_hours: number;
}

/**
 * Admin platform analytics hook (Layer 2: Materialized Views)
 *
 * Data Source: platform_analytics_snapshot (5-min refresh)
 * Polling Frequency: 60 seconds
 * Target Latency: 5 minutes (acceptable for platform-wide metrics)
 *
 * Use Cases:
 * - Admin dashboard
 * - Platform KPIs
 * - Business intelligence reports
 */
export function useAdminPlatformAnalytics() {
  return useQuery<PlatformAnalytics>({
    queryKey: ['admin-platform-analytics'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('platform_analytics_snapshot')  // ✅ Layer 2 (materialized view)
        .select('*')
        .order('snapshot_date', { ascending: false })
        .limit(1)
        .single();

      if (error) throw new Error(`Failed to fetch platform analytics: ${error.message}`);
      return data;
    },
    staleTime: 60 * 1000,      // 60 seconds
    refetchInterval: 60 * 1000, // Poll every 60 seconds
  });
}

/**
 * Admin course performance analytics (Layer 2)
 *
 * Use Case: Top courses report
 */
export function useAdminCourseAnalytics() {
  return useQuery({
    queryKey: ['admin-course-analytics'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('course_analytics_snapshot')  // ✅ Layer 2 (materialized view)
        .select('*')
        .order('total_enrollments', { ascending: false })
        .limit(10);

      if (error) throw new Error(`Failed to fetch course analytics: ${error.message}`);
      return data;
    },
    staleTime: 60 * 1000,
    refetchInterval: 60 * 1000,
  });
}
```

---

## Component Usage Pattern

**Before (Violates Enforcement):**
```typescript
// ❌ BLOCKED BY ESLINT
import { supabase } from '@/lib/supabase/client';

export function StudentDashboard() {
  const { data } = await supabase
    .from("user_analytics_snapshot")  // ESLint error: "Use analytics hooks"
    .select("*");

  return <div>Progress: {data?.progress}%</div>;
}
```

**After (Enforced via Hooks):**
```typescript
// ✅ CORRECT
import { useStudentAnalytics } from '@/hooks/analytics/useStudentAnalytics';

export function StudentDashboard({ userId }: { userId: string }) {
  const { data, isLoading } = useStudentAnalytics(userId);

  if (isLoading) return <Skeleton />;

  return (
    <div>
      {data?.map(course => (
        <CourseCard
          key={course.course_id}
          progress={course.current_progress_percentage}
          modulesCompleted={course.modules_completed}
        />
      ))}
    </div>
  );
}
```

---

## Polling Frequency Summary

| Role     | Data Source                        | Polling Frequency | Latency Target | Hook                        |
|----------|------------------------------------|-------------------|----------------|-----------------------------|
| Student  | `real_time_aggregates` (Layer 1)   | 15 seconds        | ≤20 seconds    | `useStudentAnalytics`       |
| Teacher  | `mv_teacher_class_summary` (Layer 2) + hybrid Layer 1 for live activity | 30 seconds | 5 minutes | `useTeacherClassAnalytics` |
| Admin    | `platform_analytics_snapshot` (Layer 2) | 60 seconds    | 5 minutes      | `useAdminPlatformAnalytics` |

---

## Testing Enforcement

### **Unit Tests for Hook Behavior**

```typescript
// tests/hooks/analytics.test.ts

import { renderHook, waitFor } from '@testing-library/react';
import { useStudentAnalytics } from '@/hooks/analytics/useStudentAnalytics';

describe('Analytics Hooks', () => {
  it('useStudentAnalytics should poll every 15 seconds', async () => {
    const { result } = renderHook(() => useStudentAnalytics('user-id'));

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    // Check React Query config
    expect(result.current.dataUpdatedAt).toBeDefined();

    // Verify polling interval (15s)
    const query = result.current;
    expect(query.refetchInterval).toBe(15000);  // ✅ 15 seconds
  });

  it('useStudentAnalytics should query real_time_aggregates', async () => {
    const mockSupabase = jest.spyOn(supabase, 'from');
    renderHook(() => useStudentAnalytics('user-id'));

    await waitFor(() => {
      expect(mockSupabase).toHaveBeenCalledWith('real_time_aggregates');  // ✅ Layer 1
      expect(mockSupabase).not.toHaveBeenCalledWith('user_analytics_snapshot');  // ✅ NOT Layer 2
    });
  });
});
```

### **ESLint Enforcement Test**

```typescript
// tests/eslint/analytics-hooks.test.ts

import { ESLint } from 'eslint';

describe('ESLint: Analytics hook enforcement', () => {
  it('should error on direct supabase query in dashboard', async () => {
    const code = `
      // src/app/(dashboard)/analytics/page.tsx
      import { supabase } from '@/lib/supabase/client';
      const { data } = await supabase.from("real_time_aggregates").select("*");
    `;

    const eslint = new ESLint();
    const results = await eslint.lintText(code, { filePath: 'src/app/(dashboard)/analytics/page.tsx' });

    expect(results[0].errorCount).toBeGreaterThan(0);  // ✅ Should have errors
    expect(results[0].messages[0].message).toContain('Use analytics hooks');
  });

  it('should NOT error on hook usage in dashboard', async () => {
    const code = `
      // src/app/(dashboard)/analytics/page.tsx
      import { useStudentAnalytics } from '@/hooks/analytics/useStudentAnalytics';
      const { data } = useStudentAnalytics(userId);
    `;

    const eslint = new ESLint();
    const results = await eslint.lintText(code, { filePath: 'src/app/(dashboard)/analytics/page.tsx' });

    expect(results[0].errorCount).toBe(0);  // ✅ No errors
  });
});
```

---

## Advanced: Supabase Realtime (Optional)

For instant updates (< 5s latency), use Supabase Realtime subscriptions:

```typescript
// src/hooks/analytics/useStudentAnalyticsRealtime.ts

import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';

export function useStudentAnalyticsRealtime(userId: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    const subscription = supabase
      .channel('realtime-aggregates')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'real_time_aggregates',
        filter: `user_id=eq.${userId}`,
      }, (payload) => {
        // Update React Query cache instantly
        queryClient.setQueryData(['student-analytics', userId], (old: any) => {
          if (!old) return [payload.new];
          return old.map((item: any) =>
            item.course_id === payload.new.course_id ? payload.new : item
          );
        });
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [userId, queryClient]);
}
```

**Usage:**
```typescript
export function StudentDashboard({ userId }: { userId: string }) {
  const { data } = useStudentAnalytics(userId);  // Polling fallback
  useStudentAnalyticsRealtime(userId);          // WebSocket updates

  // Component receives updates instantly via WebSocket, falls back to polling
}
```

---

## Migration Checklist

- [ ] All student dashboards use `useStudentAnalytics` (Layer 1, 15s polling)
- [ ] All teacher dashboards use `useTeacherClassAnalytics` (Layer 2, 30s polling)
- [ ] All admin dashboards use `useAdminPlatformAnalytics` (Layer 2, 60s polling)
- [ ] ESLint rules added to `.eslintrc.js`
- [ ] Unit tests verify polling frequencies
- [ ] ESLint tests verify enforcement
- [ ] No direct `supabase.from()` calls in dashboard components

---

## Version History

| Version | Date       | Changes                                      |
|---------|------------|----------------------------------------------|
| 1.0     | 2025-01-11 | Initial analytics hook enforcement via ESLint + typed hooks |

---

## References

- [Real-Time Analytics Architecture](../analytics/realtime-architecture.md) - Dual-layer design
- [Performance Optimization](../../epics/epic-09-multi-role-analytics.md#story-910) - Polling strategies
- UXR32: Immediate Feedback Pattern (≤20s latency for students)
- AR37: React Query polling intervals (15s/30s/60s)
