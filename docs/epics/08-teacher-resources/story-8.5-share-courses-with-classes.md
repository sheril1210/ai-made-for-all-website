# Story 8.5: Share Courses with Classes

**Epic:** Epic 8 - Teacher Resources & Class Management

As a **teacher**,
I want **to assign courses to my classes**,
So that **students can access recommended courses for their learning**.

**Acceptance Criteria:**

**Given** I am viewing a class detail page
**When** I navigate to the "Courses" tab
**Then** I see:
- List of courses already shared with this class
- "Share New Course" button

**When** I click "Share New Course"
**Then** A modal appears with:
- Search input: "Search courses..."
- Filter: [All Stages / Beginner / Intermediate / ...]
- List of courses with:
  - Course title
  - Dreyfus stage badge
  - "Share" button

**When** I click "Share" on a course
**Then** `teacher_shared_courses` record is created:
  - `class_id`
  - `course_id`
  - `shared_by = current_user_id`
- Success message: "Course shared with class"
- Course appears in class "Courses" tab

**When** Students in the class log in
**Then** They see the shared course in their dashboard:
- Section: "Courses Shared by {teacher_name}"
- Course card with "Enroll" button

**When** A student clicks "Enroll" on a shared course
**Then** Standard enrollment flow occurs (Story 3.8)
**And** Teacher can track enrollment in class analytics (FR88)

**When** I want to unshare a course
**Then** I click "Unshare" on a course in the class "Courses" tab
**And** Confirmation modal: "Are you sure? Students who haven't enrolled yet will lose access."
**When** I confirm
**Then** `teacher_shared_courses` record is soft deleted
**And** Course no longer appears for students who haven't enrolled
**And** Students already enrolled retain access (no retroactive removal)

---
