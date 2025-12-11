# Story 9.10: Analytics Performance Optimization & Caching (Dual-Layer Implementation)

**Epic:** Epic 9 - Multi-Role Analytics & Reporting

As a **developer**,
I want **analytics queries to be optimized with dual-layer architecture and role-based caching**,
So that **students get real-time feedback (≤20s) while teachers/admins get efficient heavy reports without performance impact**.

**Acceptance Criteria:**

**Given** Analytics dashboards query large datasets
**When** A user loads an analytics page
**Then** Performance optimization strategies are applied based on **dual-layer architecture**:

---

### **Layer 1: Real-Time Analytics Optimization (Students, UXR32 ≤20s)**

**1. Trigger-Based Aggregation (Story 9.1)**
- `real_time_aggregates` table updated via PostgreSQL triggers
- No manual refresh needed (auto-updated on INSERT/UPDATE to `module_progress`)
- Aggregation latency: < 1 second (trigger execution time)
- Students query pre-aggregated data (no heavy joins)

**2. React Query Polling (Role-Based Frequencies)**
```typescript
// Student dashboard: 15-second polling (UXR32 compliance)
export function useStudentProgress(userId: string) {
  return useQuery({
    queryKey: ['student-progress', userId],
    queryFn: fetchStudentProgress,
    staleTime: 15 * 1000, // 15 seconds
    refetchInterval: 15 * 1000,
  });
}
```

**Polling Frequencies by Role:**
- **Students:** 15 seconds (Layer 1 data, real-time feedback)
- **Teachers:** 30 seconds (Layer 2 data, class analytics)
- **Admins:** 60 seconds (Layer 2 data, platform metrics)

**3. Database Indexes (Layer 1)**
- Index on `real_time_aggregates.user_id` (student queries)
- Index on `real_time_aggregates(user_id, course_id)` (composite for course-level queries)
- Index on `real_time_aggregates.last_activity_at` (recent activity queries)

**4. RLS Policy Optimization**
- Simple RLS: `auth.uid() = user_id` (no complex joins)
- Pre-filtered at database level (no client-side filtering)

**5. Optional: Supabase Realtime (Advanced)**
- WebSocket subscription for instant updates (no polling)
- Reduces API calls to zero for connected clients
- Target latency: < 5 seconds (event-driven)

---

### **Layer 2: Materialized View Optimization (Teachers, Admins)**

**1. Materialized Views (Story 9.1)**
- `user_analytics_snapshot` refreshed every 5 minutes
- `course_analytics_snapshot` refreshed every 5 minutes
- `class_analytics_snapshot` refreshed every 5 minutes
- `platform_analytics_snapshot` refreshed every 5 minutes
- Teachers/admins query snapshots (not live data)

**2. React Query Caching (AR13, AR37)**
```typescript
// Teacher dashboard: 30-second polling
export function useClassAnalytics(classId: string) {
  return useQuery({
    queryKey: ['class-analytics', classId],
    queryFn: fetchClassAnalytics,
    staleTime: 30 * 1000, // 30 seconds
    refetchInterval: 30 * 1000,
  });
}

// Admin dashboard: 60-second polling
export function usePlatformAnalytics() {
  return useQuery({
    queryKey: ['platform-analytics'],
    queryFn: fetchPlatformAnalytics,
    staleTime: 60 * 1000, // 60 seconds
    refetchInterval: 60 * 1000,
  });
}
```

**3. Database Indexes (Layer 2)**
- Index on `enrollments.user_id`
- Index on `student_assessment_attempts.user_id`
- Index on `module_progress.user_id`
- Index on `certificates.user_id`
- Composite index on `enrollments(user_id, course_id, deleted_at)`

**4. API Response Optimization**
- API routes return only necessary fields (no over-fetching)
- Use `SELECT` with specific columns (not `SELECT *`)
- Paginate large datasets (e.g., student lists > 100 rows)

**5. Edge Function for Heavy Aggregations**
- Complex reports (Story 9.7) use Supabase Edge Functions
- Offloads heavy computation from main API routes
- Reports generated asynchronously, cached for 24 hours

---

### **Performance Targets**

**When** Student analytics page loads
**Then** Time to Interactive (TTI) is < 2 seconds (NFR1)
**And** Data freshness: ≤20 seconds from student action to dashboard update (UXR32)
**And** Skeleton loaders show during data fetch (UXR31)

**When** Teacher analytics page loads
**Then** TTI is < 3 seconds (heavier queries, acceptable for teachers)
**And** Data freshness: 5-minute materialized view refresh

**When** Admin analytics page loads
**Then** TTI is < 5 seconds (platform-wide metrics, acceptable for admins)
**And** Data freshness: 5-minute materialized view refresh

**And** Performance monitoring:
- Sentry tracks slow analytics queries (> 3 seconds)
- Vercel Analytics tracks page load times
- Dashboard displays performance metrics in admin view
- Trigger execution time monitored (should be < 1 second)

**And** Query optimization rules:
- Students: Query `real_time_aggregates` only (no joins to `enrollments`, `module_progress`)
- Teachers: Query `class_analytics_snapshot` (pre-aggregated)
- Admins: Query `platform_analytics_snapshot` (pre-aggregated)

**And** **Enforcement layer is configured** to guarantee performance targets:
- ✅ ESLint rules prevent raw queries in dashboard components
- ✅ Role-specific analytics hooks enforce correct polling frequencies:
  - `useStudentAnalytics` → Layer 1, 15s polling (UXR32 compliance)
  - `useTeacherClassAnalytics` → Layer 2, 30s polling
  - `useAdminPlatformAnalytics` → Layer 2, 60s polling
- ✅ Developers CANNOT bypass hook layer (linter blocks direct supabase imports)
- ✅ Wrong data source = build failure (ESLint error)

📖 **Full real-time analytics implementation:** See [`docs/architecture/analytics/realtime-architecture.md`](../../architecture/analytics/realtime-architecture.md)
🔒 **Enforcement documentation:** See [`docs/architecture/enforcement/analytics-hook-enforcement.md`](../../architecture/enforcement/analytics-hook-enforcement.md)

---
