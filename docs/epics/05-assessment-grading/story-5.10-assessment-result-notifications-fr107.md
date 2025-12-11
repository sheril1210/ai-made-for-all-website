# Story 5.10: Assessment Result Notifications (FR107)

**Epic:** Epic 5 - Assessment System & Grading

As a **student**,
I want **to be notified when my assessment has been graded**,
So that **I know results are available without constantly checking**.

**Acceptance Criteria:**

**Given** A teacher finishes grading my assessment
**When** `student_assessment_attempts.status` is updated to 'graded'
**Then** A notification is created in `notifications` table:
- `user_id` = student's user_id
- `type` = 'assessment_graded'
- `title` = "Assessment Graded: {assessment_title}"
- `message` = "Your score: {score}% - {passed ? 'Passed' : 'Failed'}"
- `link` = `/assessments/{assessment_id}/results`
- `read` = FALSE

**And** Notification appears in the notification bell (see Epic 9 for notification system)
**And** If student has email notifications enabled, send email notification

**When** I click the notification
**Then** I am taken to the assessment results page
**And** `notifications.read` is updated to TRUE

**When** I receive multiple assessment grades
**Then** Notifications are grouped: "3 assessments graded" (prevents spam)

---
