# Story 9.8: Notification System for Activity Alerts (FR106, FR107, FR108)

**Epic:** Epic 9 - Multi-Role Analytics & Reporting

As a **user (student, parent, teacher)**,
I want **to receive notifications for relevant activities and updates**,
So that **I stay informed about progress, grading, and important events**.

**Acceptance Criteria:**

**Given** The platform has activity events occurring (course completions, grading, Q&A posts)
**When** An event triggers a notification
**Then** The following notification system is used:

**Table: `notifications`** (already referenced in previous stories)
- `id` (UUID, primary key, default gen_random_uuid())
- `user_id` (UUID, foreign key → `profiles(id)` ON DELETE CASCADE)
- `type` (enum: 'certificate_earned', 'assessment_graded', 'course_completed', 'child_activity', 'question_posted', 'stage_advanced', 'reminder')
- `title` (text, not null)
- `message` (text, not null)
- `link` (text, nullable) - deep link to relevant page
- `read` (boolean, default FALSE)
- `created_at` (timestamp with time zone, default now())
- `deleted_at` (timestamp with time zone, default NULL) ← **Soft delete**

**And** Notification triggers:

**For Students (FR107):**
- ✅ Assessment graded → "Your {assessment_title} has been graded. Score: {score}%"
- ✅ Certificate earned → "Congratulations! You've earned your {course_title} certificate."
- ✅ Stage advanced → "You've advanced to {new_stage}! Keep up the great work."
- ✅ Course reminder → "You haven't logged in for 7 days. Continue your learning journey!" (if opted in)

**For Parents (FR106):**
- ✅ Child completes course → "Your child {child_name} completed {course_title}!"
- ✅ Child earns certificate → "Your child {child_name} earned a certificate for {course_title}!"
- ✅ Child advances stage → "Your child {child_name} advanced to {new_stage}!"
- ✅ Child at risk → "Your child {child_name} hasn't logged in for 7 days." (optional)

**For Teachers (FR108):**
- ✅ Question requires moderation → "A new question in {course_title} requires your review."
- ✅ Assessment grading pending → "You have {count} assessments waiting for review."
- ✅ Student at risk → "{student_name} has been inactive for 7 days."

**When** I receive a notification
**Then** I see:
- Notification bell icon in navigation bar
- Unread count badge (e.g., "🔔 3")

**When** I click the notification bell
**Then** A dropdown opens showing:
- Last 10 notifications (newest first)
- Each notification shows:
  - Title (bold if unread)
  - Message (truncated to 50 chars)
  - Timestamp (relative: "2 hours ago")
  - Clickable link
- "Mark All as Read" button
- "View All Notifications" link

**When** I click a notification
**Then** I am navigated to the linked page (e.g., assessment results, certificate page)
**And** `notifications.read` is updated to TRUE
**And** Notification bell badge count decrements

**When** I view `/notifications` page
**Then** I see a full list of all notifications (paginated)
**And** Filters: All / Unread / Read
**And** Each notification has "Delete" button (soft delete)

**And** Email notifications (opt-in):
- Users can enable email notifications in settings (`user_settings.email_notifications = TRUE`)
- High-priority notifications (certificate earned, assessment graded) are sent via email
- Low-priority notifications (reminders) are in-app only

**And** React Query polls notifications every 30 seconds (AR37)
**And** Notification badge updates in real-time when new notifications arrive

---
