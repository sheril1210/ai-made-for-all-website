# Story 8.7: Teacher Messaging Students (Optional Integration)

**Epic:** Epic 8 - Teacher Resources & Class Management

As a **teacher**,
I want **to send messages to students in my classes**,
So that **I can provide encouragement or ask about progress**.

**Acceptance Criteria:**

**Given** I am viewing a student profile or class roster
**When** I click "Send Message" on a student
**Then** A modal opens with:
- To: {student_name} (pre-filled, read-only)
- Subject: Input field (required)
- Message: Textarea (required, max 2000 chars)
- "Send" and "Cancel" buttons

**When** I submit the message
**Then** A `notifications` record is created (reusing notification system from Epic 9):
  - `user_id = student_id`
  - `type = 'teacher_message'`
  - `title = subject`
  - `message = message_body`
  - `link = null` (or link to inbox if messaging system exists)
- Success message: "Message sent to {student_name}"
- Student receives in-app notification

**And** Future enhancement (post-MVP):
- Full messaging system with inbox, threads, replies
- For MVP: One-way notifications (teacher → student)

**When** A student receives a teacher message
**Then** Notification appears with bell icon
**And** If email notifications enabled, student receives email

---
