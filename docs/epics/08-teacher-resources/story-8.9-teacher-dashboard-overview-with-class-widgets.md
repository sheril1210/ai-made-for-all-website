# Story 8.9: Teacher Dashboard Overview with Class Widgets

**Epic:** Epic 8 - Teacher Resources & Class Management

As a **teacher**,
I want **a centralized dashboard showing key class metrics**,
So that **I can quickly see what needs attention**.

**Acceptance Criteria:**

**Given** I am logged in as a teacher
**When** I navigate to `/teacher/dashboard` or `/dashboard` (teacher role)
**Then** I see:

**Section 1: Quick Stats (Top Cards)**
- Total classes: {count}
- Total students: {count}
- Pending grading: {count} assessments (link to grading queue, Story 5.6)
- Q&A pending moderation: {count} items (link to moderation queue, Story 7.5)

**Section 2: Classes Overview**
- List of my classes (card layout)
- Each class card shows:
  - Class name
  - Student count
  - Average progress (%)
  - Students at risk (count with warning icon)
  - "View Class" button

**Section 3: Recent Student Activity**
- Timeline of recent activities from all my students:
  - "{student_name} completed {course_title}" (2 hours ago)
  - "{student_name} passed {assessment_title}" (1 day ago)
  - "{student_name} earned a certificate" (3 days ago)
- Shows last 10 activities
- "View All Activity" link

**Section 4: Lesson Plan Recommendations**
- Suggested lesson plans based on courses my students are taking
- Example: "Your students are learning AI Fundamentals. Check out this lesson plan:"
- 3 lesson plan cards with "View" button

**Section 5: Shortcuts**
- Quick links:
  - "Grade Assessments"
  - "Moderate Q&A"
  - "View Class Analytics"
  - "Browse Lesson Plans"
  - "Share New Course"

**And** Dashboard is the landing page after teacher login
**And** React Query polls dashboard data every 60 seconds

## UI Wireframe

```
+------------------------------------------------------------------+
|  TEACHER DASHBOARD                                               |
+------------------------------------------------------------------+
|                                                                  |
|  QUICK STATS                                                     |
|                                                                  |
| +-------------+ +-------------+ +-------------+ +---------------+|
| | Total       | | Total       | | Pending     | | Q&A Pending  ||
| | Classes     | | Students    | | Grading     | | Moderation   ||
| |             | |             | |             | |              ||
| |      4      | |     87      | |     12      | |      8       ||
| +-------------+ +-------------+ +-------------+ +---------------+|
|                                                                  |
+==================================================================+
|                                                                  |
|  MY CLASSES                                                      |
|                                                                  |
| +-----------------------------+ +------------------------------+ |
| | Grade 9 - AI Fundamentals   | | Grade 10 - ML Advanced      | |
| |                             | |                             | |
| | Students: 24                | | Students: 18                | |
| | Avg Progress: 68%           | | Avg Progress: 72%           | |
| | At Risk: 3 ⚠️                | | At Risk: 1 ⚠️               | |
| |                             | |                             | |
| | [View Class]                | | [View Class]                | |
| +-----------------------------+ +------------------------------+ |
|                                                                  |
| +-----------------------------+ +------------------------------+ |
| | Grade 11 - Data Science     | | Grade 12 - AI Ethics        | |
| |                             | |                             | |
| | Students: 22                | | Students: 23                | |
| | Avg Progress: 81%           | | Avg Progress: 89%           | |
| | At Risk: 2 ⚠️                | | At Risk: 0                  | |
| |                             | |                             | |
| | [View Class]                | | [View Class]                | |
| +-----------------------------+ +------------------------------+ |
|                                                                  |
+==================================================================+
|                                                                  |
|  RECENT STUDENT ACTIVITY                                         |
|                                                                  |
|  • Sarah Chen completed "AI Fundamentals" (2 hours ago)         |
|  • Mike Johnson passed "Neural Networks Quiz" (1 day ago)       |
|  • Alex Kim earned certificate "Machine Learning Basics" (1 day) |
|  • Emma Davis completed Module 5 in "Data Science 101" (2 days) |
|  • James Wilson started "Ethics in AI" course (3 days ago)      |
|                                                                  |
|  [View All Activity]                                             |
|                                                                  |
+==================================================================+
|                                                                  |
|  LESSON PLAN RECOMMENDATIONS                                     |
|                                                                  |
|  Your students are learning AI Fundamentals. Check out:         |
|                                                                  |
| +------------------+ +------------------+ +--------------------+ |
| | Neural Networks  | | Ethics in AI     | | Hands-on ML      | |
| | Explained        | | Discussion Guide | | Activities       | |
| |                  | |                  | |                  | |
| | 60 min | Inter.  | | 45 min | Inter.  | | 90 min | Adv.    | |
| | [View]           | | [View]           | | [View]           | |
| +------------------+ +------------------+ +--------------------+ |
|                                                                  |
+==================================================================+
|                                                                  |
|  QUICK ACTIONS                                                   |
|                                                                  |
|  [Grade Assessments] [Moderate Q&A] [View Class Analytics]      |
|  [Browse Lesson Plans] [Share New Course]                       |
|                                                                  |
+------------------------------------------------------------------+
```

**Key UI Elements:**
- Quick Stats section with 4 metric cards:
  - Total Classes count
  - Total Students count
  - Pending Grading count (linked to grading queue)
  - Q&A Pending Moderation count (linked to moderation dashboard)
- My Classes section with class cards showing:
  - Class name (bold, prominent)
  - Student count
  - Average progress percentage
  - Students at risk count with warning icon
  - "View Class" button
  - Grid layout (2 columns on desktop, 1 on mobile)
- Recent Student Activity feed showing:
  - Timeline of last 10 activities
  - Activity type icons
  - Student name (linked)
  - Activity description
  - Relative timestamp
  - "View All Activity" link
- Lesson Plan Recommendations section with:
  - Contextual message based on student courses
  - 3 recommended lesson plan cards
  - Duration and level badges
  - "View" buttons
- Quick Actions section with prominent action buttons:
  - Grade Assessments
  - Moderate Q&A
  - View Class Analytics
  - Browse Lesson Plans
  - Share New Course
- Auto-refresh every 60 seconds
- Responsive design for mobile and tablet

### Mobile Layout (375px)

```
+----------------------------------+
| Teacher Dashboard                |
+----------------------------------+
| Welcome back, Sarah!             |
+----------------------------------+
| QUICK STATS                      |
| Classes: 3  Students: 68         |
| Grading: 12  Q&A: 5              |
+==================================+
| MY CLASSES                       |
|                                  |
| +------------------------------+ |
| | AI Beginners (24 students)   | |
| | Progress: 68%                | |
| | ⚠️ 2 at risk   [View Class] | |
| +------------------------------+ |
|                                  |
| +------------------------------+ |
| | ML Advanced (18 students)    | |
| | Progress: 82%                | |
| | ✓ All on track [View Class] | |
| +------------------------------+ |
|                                  |
| [View All Classes]               |
+==================================+
| RECENT ACTIVITY                  |
|                                  |
| • Sarah completed Module 3       |
|   AI Beginners • 2h ago          |
|                                  |
| • Mike submitted assessment      |
|   ML Advanced • 3h ago           |
|                                  |
| [View All Activity]              |
+----------------------------------+
```

### Component Mapping (shadcn/ui)

- **Dashboard Container:** `<div className="container mx-auto p-6">`
- **Stat Cards:** `<Card className="grid grid-cols-4">`
- **Class Cards:** `<Card>` with `<CardHeader>` and `<CardContent>`
- **Progress Bars:** `<Progress value={68}>` from shadcn/ui
- **Warning Badge:** `<Badge variant="warning">` with alert icon
- **Success Badge:** `<Badge variant="success">` with checkmark
- **Action Buttons:** `<Button variant="outline" size="sm">`
- **Activity Timeline:** Custom component with `<div className="space-y-4">`
- **Quick Action Buttons:** `<Button variant="default" className="w-full">`

### State Variants

**Empty State (No Classes):**
```
+------------------------------------------------------------------+
|  Teacher Dashboard                                               |
+------------------------------------------------------------------+
|  Welcome to AI Made For All!                                     |
+------------------------------------------------------------------+
|                                                                  |
|  QUICK STATS                                                     |
|  +-------------+ +-------------+ +-------------+ +-------------+ |
|  | Classes     | | Students    | | Pending     | | Q&A         | |
|  |             | |             | | Grading     | | Moderation  | |
|  |      0      | |      0      | |      0      | |      0      | |
|  +-------------+ +-------------+ +-------------+ +-------------+ |
|                                                                  |
+==================================================================+
|                                                                  |
|  MY CLASSES                                                      |
|                                                                  |
|                         👥                                       |
|                                                                  |
|              No classes created yet                              |
|                                                                  |
|   Create your first class to start managing students.           |
|                                                                  |
|                   [Create Class]                                 |
|                                                                  |
+------------------------------------------------------------------+
```

**Loading State:**
```
+------------------------------------------------------------------+
|  Teacher Dashboard                                               |
+------------------------------------------------------------------+
|  Welcome back!  Loading...                                       |
+------------------------------------------------------------------+
|                                                                  |
|  QUICK STATS                                                     |
|  +-------------+ +-------------+ +-------------+ +-------------+ |
|  | ░░░░░░░░░░  | | ░░░░░░░░░░  | | ░░░░░░░░░░  | | ░░░░░░░░░░  | |
|  | ░░░░░░░░░░  | | ░░░░░░░░░░  | | ░░░░░░░░░░  | | ░░░░░░░░░░  | |
|  +-------------+ +-------------+ +-------------+ +-------------+ |
|                                                                  |
|  MY CLASSES                                                      |
|  +--------------------------------------------------------------+ |
|  | ████████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░             | |
|  +--------------------------------------------------------------+ |
|                                                                  |
+------------------------------------------------------------------+
```

### Navigation Flow

- **Entry Points:**
  - Teacher login → Dashboard (landing page)
  - Top navigation → "Dashboard" link
  - Any teacher screen → "Home" breadcrumb

- **Exit Points:**
  - "View Class" → Story 8.6 (Class Progress Dashboard)
  - "Grade Assessments" → Story 5.6 (Grading Queue)
  - "Moderate Q&A" → Story 7.5 (Q&A Moderation)
  - "Browse Lesson Plans" → Story 8.2 (Lesson Plan Library)
  - "View Class Analytics" → Story 9.4 (Teacher Analytics)

- **Related Screens:**
  - Story 8.4: Teacher Class Management
  - Story 8.6: Teacher Class Progress Dashboard
  - Story 5.6: Teacher Grading Queue
  - Story 7.5: Teacher Q&A Moderation
  - Story 9.4: Teacher Class Analytics Dashboard

### Accessibility Notes

- Dashboard uses semantic HTML (`<main>`, `<section>`, `<nav>`)
- Quick stats announced as "Quick statistics" region
- At-risk indicators have `aria-label="2 students at risk"`
- Activity timeline has `role="feed"` with aria-live updates
- All action buttons keyboard accessible
- Focus visible on all interactive elements
- Screen readers announce auto-refresh updates
- Responsive design maintains accessibility on mobile

---
