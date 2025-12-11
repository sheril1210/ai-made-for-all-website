# Story 7.6: Student Content Flagging for Moderation

**Epic:** Epic 7 - Course-Level Q&A & Peer Learning

As a **student**,
I want **to flag inappropriate content for review**,
So that **I can help maintain a safe learning environment**.

**Acceptance Criteria:**

**Given** I am viewing a question or reply
**When** I see content I believe is inappropriate
**Then** I see a "Flag" button or dropdown menu option: "⚠️ Report"

**When** I click "Flag" / "Report"
**Then** A modal opens with:
- Message: "Why are you reporting this content?"
- Radio buttons:
  - ⚪ Spam or advertising
  - ⚪ Inappropriate language
  - ⚪ Offensive or harmful
  - ⚪ Off-topic
  - ⚪ Other (with optional text field: "Please explain")
- "Submit Report" and "Cancel" buttons

**When** I submit the report
**Then** `qa_flags` record is created:
  - `user_id = current_user_id`
  - `flaggable_type` = 'question' or 'reply'
  - `flaggable_id` = content ID
  - `reason` = selected reason
  - `details` = optional text
  - `status = 'pending'`
**And** Content `status` is updated to 'flagged' if threshold reached (e.g., 3+ flags)
**And** Teacher/moderator receives notification (FR108): "Content in {course_title} has been flagged for review."
**And** Success message: "Thank you for reporting. Our moderators will review this content."

**When** I try to flag content I've already flagged
**Then** Button is disabled or shows message: "You already reported this content."

**And** Flagging is anonymous to content author (author does not see who flagged)
**And** Abuse prevention:
  - Rate limit: Max 10 flags per user per day
  - Excessive false flagging triggers admin review of flagger's account

---
