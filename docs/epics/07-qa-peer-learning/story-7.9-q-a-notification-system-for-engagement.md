# Story 7.9: Q&A Notification System for Engagement

**Epic:** Epic 7 - Course-Level Q&A & Peer Learning

As a **student**,
I want **to be notified when my questions receive replies or when replies are marked helpful**,
So that **I stay engaged with discussions and know when I've received help**.

**Acceptance Criteria:**

**Given** I posted a question
**When** Someone replies to my question
**Then** I receive a notification:
- Title: "New Reply to Your Question"
- Message: "{username} replied to '{question_title_truncated}'"
- Link: `/courses/{course_id}/qa/{question_id}`

**When** A reply to my question is marked helpful (by me or a teacher)
**Then** The reply author receives a notification:
- Title: "Your Reply Was Marked Helpful!"
- Message: "Your reply to '{question_title_truncated}' was marked as helpful."
- Link: `/courses/{course_id}/qa/{question_id}`

**When** My question receives upvotes
**Then** (Optional) Notification if upvotes reach milestones:
- 5 upvotes: "Your question has 5 upvotes! 👍"
- 10 upvotes: "Popular question! 10 upvotes"

**When** My question/reply is approved after moderation
**Then** I receive notification (from Story 7.5)

**When** My question/reply is rejected
**Then** I receive notification with reason (from Story 7.5)

**And** Notification preferences:
- Users can disable Q&A notifications in settings (opt-out)
- Default: All Q&A notifications enabled

**And** Engagement features:
- "Follow Question" button (student can subscribe to updates on questions they didn't author)
- Followers receive notification when new replies are posted

---
