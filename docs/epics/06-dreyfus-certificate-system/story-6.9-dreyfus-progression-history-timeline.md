# Story 6.9: Dreyfus Progression History & Timeline

**Epic:** Epic 6 - Dreyfus Progression & Certificate System

As a **student**,
I want **to view my learning history with Dreyfus stage milestones**,
So that **I can see my growth over time and feel proud of my progress**.

**Acceptance Criteria:**

**Given** I am logged in as a student
**When** I navigate to `/my-learning/history` or the "Learning History" section
**Then** I see a timeline visualization with:
- Chronological list of completed courses
- Each entry shows:
  - Course title
  - Completion date
  - Dreyfus stage at time of completion
  - Certificate badge (if earned)
  - Link to "View Certificate"

**And** Timeline includes milestone markers for stage advancements:
- 🌟 "Milestone: Advanced to Intermediate" (with date)
- Visual separator between stages (e.g., horizontal line with stage label)

**When** I view my learning statistics summary (top of history page)
**Then** I see:
- Total courses completed
- Total assessments passed
- Total learning hours
- Current Dreyfus stage
- Date of last progression (if applicable)

**And** Timeline is sortable:
- Default: Newest first
- Option: Oldest first (to see progression journey from start)

**When** I have no learning history yet
**Then** I see empty state:
- Message: "Your learning journey starts here! Enroll in your first course to begin."
- "Browse Courses" button

---
