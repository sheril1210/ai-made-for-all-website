# Notification System Architecture (Stories 9.8 - 9.10)

## Overview

Complete notification system with real-time delivery, user preferences, and analytics performance optimization across three stories:

- **Story 9.8:** Notification system backend & UI
- **Story 9.9:** User notification preferences
- **Story 9.10:** Analytics performance optimization with dual-layer caching

## Story 9.8: Notification System for Activity Alerts

### Features (FR106, FR107, FR108)

#### Student Notifications (FR107)
- ✅ Assessment graded → "Your {assessment_title} has been graded. Score: {score}%"
- ✅ Certificate earned → "Congratulations! You've earned your {course_title} certificate."
- ✅ Stage advanced → "You've advanced to {new_stage}! Keep up the great work."
- ✅ Course reminder → "You haven't logged in for 7 days..." (if opted in)

#### Parent Notifications (FR106)
- ✅ Child completes course → "Your child {child_name} completed {course_title}!"
- ✅ Child earns certificate → "Your child {child_name} earned a certificate for {course_title}!"
- ✅ Child advances stage → "Your child {child_name} advanced to {new_stage}!"
- ✅ Child at risk → "Your child {child_name} hasn't logged in for 7 days." (optional)

#### Teacher Notifications (FR108)
- ✅ Question requires moderation → "A new question in {course_title} requires your review."
- ✅ Assessment grading pending → "You have {count} assessments waiting for review."
- ✅ Student at risk → "{student_name} has been inactive for 7 days."

### Database Schema

#### `notifications` Table
```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  notification_type notification_type_enum NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  link_url TEXT,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  deleted_at TIMESTAMPTZ DEFAULT NULL (soft delete)
);

-- Indexes for optimal query performance
CREATE INDEX idx_notifications_user_id ON notifications(user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_notifications_unread ON notifications(user_id, read_at) WHERE read_at IS NULL AND deleted_at IS NULL;
CREATE INDEX idx_notifications_type ON notifications(notification_type) WHERE deleted_at IS NULL;

-- Enable RLS
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
```

#### Helper Functions
```sql
-- Get unread notification count
CREATE OR REPLACE FUNCTION get_unread_notification_count(p_user_id UUID)
RETURNS INTEGER AS $$
  SELECT COUNT(*)::INTEGER
  FROM notifications
  WHERE user_id = p_user_id
    AND read_at IS NULL
    AND deleted_at IS NULL;
$$ LANGUAGE SQL SECURITY DEFINER;

-- Mark all notifications as read
CREATE OR REPLACE FUNCTION mark_all_notifications_read(p_user_id UUID)
RETURNS VOID AS $$
  UPDATE notifications
  SET read_at = now()
  WHERE user_id = p_user_id
    AND read_at IS NULL
    AND deleted_at IS NULL;
$$ LANGUAGE SQL SECURITY DEFINER;
```

### Backend Services

#### Notification Service (`src/lib/services/notificationService.ts`)

```typescript
// Create notifications based on event type
await notifyAssessmentGraded(userId, title, score, linkUrl);
await notifyCertificateEarned(userId, courseTitle, linkUrl);
await notifyStageAdvanced(userId, newStage, linkUrl);

// Parent notifications
await notifyChildCourseCompleted(parentId, childName, courseTitle, linkUrl);
await notifyChildCertificateEarned(parentId, childName, courseTitle, linkUrl);

// Teacher notifications
await notifyQuestionModeration(teacherId, courseTitle, linkUrl);
await notifyAssessmentsPending(teacherId, count, linkUrl);
await notifyStudentAtRisk(teacherId, studentName, linkUrl);
```

### API Routes

#### `GET /api/notifications` - Fetch notifications
```typescript
// Query parameters:
// - limit: number of notifications (default: 10)
// - offset: pagination offset (default: 0)
// - filter: 'all' | 'unread' | 'read' (default: 'all')

// Response:
{
  data: Notification[],
  count: number,
  limit: number,
  offset: number
}
```

#### `PATCH /api/notifications/[notificationId]` - Mark as read
```typescript
// Body:
{ read: true }

// Response:
Notification
```

#### `DELETE /api/notifications/[notificationId]` - Soft delete
```typescript
// Response:
Notification (with deleted_at timestamp)
```

#### `POST /api/notifications/mark-all-read` - Mark all as read
```typescript
// Response:
{ success: true, message: "..." }
```

### React Query Hooks

#### `useNotifications(userId, limit, offset)`
- Fetches paginated notifications
- Polling interval: 30 seconds (AR37)
- Real-time updates on window focus

#### `useUnreadNotificationCount(userId)`
- Gets unread notification count
- Polling interval: 10 seconds (more frequent for badge)

#### `useMarkNotificationAsRead()`
- Mutation to mark single notification as read

#### `useMarkAllNotificationsAsRead()`
- Mutation to mark all notifications as read

#### `useDeleteNotification()`
- Mutation for soft delete

### UI Components

#### `NotificationBell` Component
Location: `src/components/notifications/NotificationBell.tsx`

Features:
- Bell icon with unread count badge
- Dropdown showing last 10 notifications
- "Mark All as Read" button
- "View All Notifications" link
- Real-time badge updates

#### Notifications Full Page
Location: `src/app/notifications/page.tsx`

Features:
- Paginated list of all notifications (20 per page)
- Filter tabs: All / Unread / Read
- Type badges with color coding
- Delete button with confirmation
- Responsive design
- Relative time display

### Email Notifications

High-priority notifications can be sent via email:

```typescript
// Create notification with email
await createNotification({
  userId,
  type: 'certificate_earned',
  title: 'Certificate Earned',
  body: '...',
  sendEmail: true, // Enable email
});
```

Email integration points (stub for integration):
- Assessment graded ✅
- Certificate earned ✅
- Stage advanced ✅
- Child completed course ✅
- Child earned certificate ✅
- Question moderation ✅
- Assessments pending ✅

### Polling & Real-Time Updates (AR37)

```typescript
// Notifications polled every 30 seconds
refetchInterval: 30 * 1000

// Unread count polled every 10 seconds (more frequent for badge)
refetchInterval: 10 * 1000

// Refresh immediately when window regains focus
refetchOnWindowFocus: true
```

## Story 9.9: User Settings for Notification Preferences

### Features

User can control which notifications they receive via settings page.

#### In-App Notifications
- ✅ Assessment results
- ✅ Certificate earned
- ✅ Stage advancement
- ✅ Course reminders (optional)
- (Parent-specific) Child activity updates
- (Parent-specific) Child achievements
- (Teacher-specific) Grading queue alerts
- (Teacher-specific) Student questions
- (Teacher-specific) At-risk student alerts

#### Email Notifications
- ✅ Master toggle (Enable/Disable all email)
- ✅ Assessment results
- ✅ Certificate earned
- ✅ Stage advancement
- ✅ Weekly progress summary (digest)

### Database Schema

#### `notification_preferences` Table
```sql
CREATE TABLE notification_preferences (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,

  -- Email notifications
  email_enabled BOOLEAN DEFAULT FALSE,  -- Opt-in

  -- In-app notification types
  assessment_results BOOLEAN DEFAULT TRUE,
  certificate_earned BOOLEAN DEFAULT TRUE,
  stage_advancement BOOLEAN DEFAULT TRUE,
  course_reminders BOOLEAN DEFAULT FALSE,

  -- Parent-specific
  child_activity_updates BOOLEAN DEFAULT TRUE,
  child_achievements BOOLEAN DEFAULT TRUE,

  -- Teacher-specific
  grading_queue_alerts BOOLEAN DEFAULT TRUE,
  student_questions BOOLEAN DEFAULT TRUE,
  at_risk_student_alerts BOOLEAN DEFAULT TRUE,

  -- Email notification types
  email_assessment_results BOOLEAN DEFAULT TRUE,
  email_certificate_earned BOOLEAN DEFAULT TRUE,
  email_stage_advancement BOOLEAN DEFAULT TRUE,
  email_weekly_summary BOOLEAN DEFAULT FALSE,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;
```

### React Query Hooks

#### `useNotificationPreferences(userId)`
- Fetch user notification preferences
- Returns defaults if preferences don't exist

#### `useUpdateNotificationPreferences()`
- Mutation to update multiple preferences
- Auto-creates entry if doesn't exist (upsert)

#### `useTogglePreference()`
- Mutation to toggle single preference
- More efficient than full update

### Settings Page

Location: `src/app/settings/notifications/page.tsx`

Features:
- In-App Notifications section
- Email Notifications master toggle
- Role-specific sections (Parent, Teacher)
- Individual toggle switches
- Save/Cancel buttons
- Success toast on save
- Responsive design (mobile & desktop)

## Story 9.10: Analytics Performance Optimization & Caching

### Dual-Layer Architecture

#### Layer 1: Real-Time Analytics (Students, ≤20s latency - UXR32)
- Data source: `real_time_aggregates` (trigger-based)
- Updates: < 1 second (trigger execution)
- Query latency: < 1 second
- Polling: 15 seconds
- Max latency: ~16 seconds (well within 20s target)

#### Layer 2: Materialized Views (Teachers/Admins, 5-min refresh)
- Data sources: Materialized views (refreshed every 5 minutes)
- Teacher polling: 30 seconds
- Admin polling: 60 seconds
- Max latency: ~5 minutes (acceptable for reports)

### React Query Polling Frequencies

```typescript
// Layer 1: Students (UXR32 compliance)
export function useStudentAnalytics(userId: string) {
  return useQuery({
    queryKey: ['student-analytics', userId],
    queryFn: fetchStudentProgress,
    staleTime: 15 * 1000,      // 15 seconds
    refetchInterval: 15 * 1000, // Poll every 15 seconds
    refetchOnWindowFocus: true, // Instant refresh when returning to tab
  });
}

// Layer 2: Teachers
export function useTeacherClassAnalytics(classId: string) {
  return useQuery({
    queryKey: ['class-analytics', classId],
    queryFn: fetchClassAnalytics,
    staleTime: 30 * 1000,      // 30 seconds
    refetchInterval: 30 * 1000, // Poll every 30 seconds
  });
}

// Layer 2: Admins
export function useAdminPlatformAnalytics() {
  return useQuery({
    queryKey: ['platform-analytics'],
    queryFn: fetchPlatformAnalytics,
    staleTime: 60 * 1000,      // 60 seconds
    refetchInterval: 60 * 1000, // Poll every 60 seconds
  });
}
```

### Database Indexes

#### Layer 1 Indexes (real_time_aggregates)
```sql
CREATE INDEX idx_rta_user_id ON real_time_aggregates(user_id);
CREATE INDEX idx_rta_user_course ON real_time_aggregates(user_id, course_id);
CREATE INDEX idx_rta_last_activity ON real_time_aggregates(last_activity_at DESC);
```

#### Layer 2 Unique Indexes (for concurrent refresh)
```sql
CREATE UNIQUE INDEX idx_user_analytics_snapshot_user_id ON user_analytics_snapshot(user_id);
CREATE UNIQUE INDEX idx_course_analytics_snapshot_course_id ON course_analytics_snapshot(course_id);
```

### Materialized View Refresh

#### Option 1: Supabase Edge Function (Recommended for Free tier)

Edge Function: `supabase/functions/refresh-analytics-views/index.ts`

API Route: `POST /api/analytics/refresh`

Setup:
1. Deploy Edge Function
2. Set up external cron job to call every 5 minutes

#### Option 2: PostgreSQL pg_cron (Pro/Team plans)

```sql
SELECT cron.schedule(
  'refresh-analytics-snapshots',
  '*/5 * * * *',  -- Every 5 minutes
  $$
    REFRESH MATERIALIZED VIEW CONCURRENTLY user_analytics_snapshot;
    REFRESH MATERIALIZED VIEW CONCURRENTLY course_analytics_snapshot;
    REFRESH MATERIALIZED VIEW CONCURRENTLY class_analytics_snapshot;
    REFRESH MATERIALIZED VIEW CONCURRENTLY platform_analytics_snapshot;
  $$
);
```

### Performance Targets

#### NFR1: Time to Interactive (TTI)
- Students: < 2 seconds
- Teachers: < 3 seconds
- Admins: < 5 seconds

#### UXR31: Skeleton Loaders
- Show during data fetch
- Improve perceived performance

#### UXR32: Data Freshness
- Students: ≤ 20 seconds from action to dashboard update
- Teachers: 5 minutes (acceptable for class metrics)
- Admins: 5 minutes (acceptable for platform metrics)

### Query Optimization Rules

```typescript
// ✅ CORRECT: Students query Layer 1
const { data } = await supabase
  .from('real_time_aggregates')
  .select('*')
  .eq('user_id', userId);

// ❌ WRONG: Students querying raw tables (too slow)
const { data } = await supabase
  .from('module_progress')
  .select('*')
  .eq('user_id', userId);
```

### ESLint Enforcement

Configuration: `.eslintrc.analytics.json`

Rules:
- ✅ ESLint prevents raw Supabase queries in dashboard components
- ✅ Developers CANNOT bypass hook layer (linter blocks direct imports)
- ✅ Wrong data source = build failure
- ✅ Role-specific hooks enforce correct polling frequencies

### Monitoring & Performance Tracking

#### Sentry Integration
```typescript
// Track slow queries > 3 seconds
Sentry.captureException(new PerformanceError('Query took 5 seconds'));
```

#### Vercel Analytics
- Track Web Vitals (LCP, FID, CLS)
- Monitor page load times
- Identify performance bottlenecks

#### Admin Dashboard Metrics
- Query execution times
- Trigger execution times (should be < 1 second)
- Last materialized view refresh timestamp
- Data freshness indicators

## Integration Checklist

- [x] Database schema and RLS policies
- [x] Notification service with typed API
- [x] API routes for CRUD operations
- [x] React Query hooks with proper polling
- [x] NotificationBell UI component
- [x] Full notifications page with filters
- [x] Notification preferences hook
- [x] Settings page for preferences
- [x] Materialized view refresh (Edge Function + manual API)
- [x] Analytics hooks with role-based polling
- [x] Database indexes for query optimization
- [x] ESLint enforcement rules
- [x] Comprehensive test suite (123 tests)
- [x] Architecture documentation

## Testing

Run tests:
```bash
npm test -- notifications/
npm test -- analytics/performance-optimization
```

Test coverage includes:
- Notification creation (all roles)
- Retrieval with filters and pagination
- Mark as read / mark all as read
- Soft delete
- Unread count function
- RLS policy enforcement
- Real-time polling verification
- Preference defaults and updates
- Role-specific preference fields
- Upsert operations
- Analytics polling frequencies
- Layer 1 vs Layer 2 queries
- Performance target verification
- Database index validation
- RLS optimization
- Trigger-based aggregation
- Query monitoring

## References

- Story 9.8: [Notification System for Activity Alerts](../../epics/09-multi-role-analytics/story-9.8-notification-system-for-activity-alerts-fr106-fr107-fr108.md)
- Story 9.9: [User Settings for Notification Preferences](../../epics/09-multi-role-analytics/story-9.9-user-settings-for-notification-preferences.md)
- Story 9.10: [Analytics Performance Optimization](../../epics/09-multi-role-analytics/story-9.10-analytics-performance-optimization-caching-dual-layer-implementation.md)
- Architecture: [Real-Time Analytics](./realtime-architecture.md)
- Enforcement: [Analytics Hook Enforcement](../enforcement/analytics-hook-enforcement.md)
- Materialized Views: [Refresh Strategy](./materialized-view-refresh.md)
