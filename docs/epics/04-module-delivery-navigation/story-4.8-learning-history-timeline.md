# Story 4.8: Learning History & Timeline

**Epic:** Epic 4 - Learning Module Delivery & Navigation

As a **student**,
I want **to view my learning history**,
So that **I can see what I've accomplished and track my journey**.

**Acceptance Criteria:**

**Given** I am logged in as a student
**When** I navigate to `/dashboard/student/history` or view a "Learning History" tab
**Then** I see my learning history with:

**Timeline View:**
- Chronological list of learning activities
- Grouped by date (Today, Yesterday, This Week, This Month, Earlier)
- Each entry shows:
  - Activity type (module completed, course enrolled, certificate earned)
  - Course and module name
  - Timestamp (relative time: "2 hours ago", "3 days ago")
  - Duration (time spent on that module)
  - Icon/badge for activity type

**Activity Types:**
- 🎓 **Course Enrolled**: "Enrolled in {Course Name}"
- ✅ **Module Completed**: "Completed {Module Name} in {Course Name}"
- 🏆 **Course Completed**: "Completed {Course Name}"
- 📜 **Certificate Earned**: "Earned certificate for {Course Name}"

**Statistics Summary:**
- Total time spent learning (sum of all `time_spent_seconds`)
- Total modules completed
- Total courses completed
- Current Dreyfus stage (Epic 6)
- Longest streak (days of consecutive learning)

**And** Filtering options:
- Filter by date range (This Week, This Month, All Time)
- Filter by course (dropdown showing enrolled courses)
- Filter by activity type (Completed, Enrolled, Certificates)

**And** Time spent calculation:
- Aggregated from `learning_sessions` table
- Shows total duration in human-readable format:
  - "2h 30m" for 2 hours 30 minutes
  - "45m" for 45 minutes
  - "10 hours" for >= 10 hours
- Time spent per course, per module displayed

**And** Detailed module view:
- Clicking a completed module entry navigates to that module
- Shows completion date, time spent, assessment score (if applicable)
- "Review Module" button to revisit content

**And** Empty state:
- If no learning history: "Start learning to see your progress here!"
- "Browse Courses" CTA

**And** Data source:
- Query `module_progress` WHERE `user_id = auth.uid()` ORDER BY `completed_at DESC`
- Query `learning_sessions` for time spent
- Query `enrollments` for enrollment dates
- Efficient queries with proper indexing

**And** Performance:
- Pagination if > 50 entries (load more or infinite scroll)
- Initial load < 2 seconds
- Lightweight data (no heavy joins)

**And** Accessibility:
- Semantic HTML (list structure)
- ARIA labels for activity types
- Keyboard navigation
- Screen reader friendly

**And** Export option (future enhancement placeholder):
- "Export Learning History" button
- Downloads CSV or PDF of learning activities
- For MVP: Document feature, implement later

---
