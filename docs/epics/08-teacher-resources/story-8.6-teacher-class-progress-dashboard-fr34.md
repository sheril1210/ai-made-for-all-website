# Story 8.6: Teacher Class Progress Dashboard (FR34)

**Epic:** Epic 8 - Teacher Resources & Class Management

As a **teacher**,
I want **to view aggregated class progress and individual student progress**,
So that **I can identify struggling students and celebrate achievements**.

**Acceptance Criteria:**

**Given** I am viewing a class detail page
**When** I navigate to the "Progress" tab
**Then** I see:

**Section 1: Class Overview (FR70)**
- Average course completion rate: {percentage}%
- Average assessment score: {percentage}%
- Total courses enrolled by class: {count}
- Students at risk: {count} (< 50% progress or inactive 7+ days)

**Section 2: Course Progress Table**
- Table with columns:
  - Course title
  - Students enrolled (from this class)
  - Average completion rate (%)
  - Average assessment score (%)
  - "View Details" link

**When** I click "View Details" on a course
**Then** I see student-level breakdown for that course:
- Table with columns:
  - Student name
  - Progress (%)
  - Modules completed (e.g., "5 / 8")
  - Assessments passed (e.g., "3 / 4")
  - Last activity date
  - Status badge (On Track / At Risk / Completed)

**Section 3: Individual Student Progress (FR71)**
- Table with columns:
  - Student name
  - Courses enrolled
  - Average progress (%)
  - Average assessment score (%)
  - Last activity date
  - Status badge
  - Actions: "View Profile" | "Send Message"

**When** I click "View Profile" on a student
**Then** I navigate to `/teacher/students/{student_id}/analytics`
**And** I see detailed student analytics (same as Story 9.4)

**When** I filter by course (dropdown at top)
**Then** Only students enrolled in selected course are shown

**When** I filter by status
**Then** Students are filtered:
  - On Track: Progress ≥ 50%, active within 7 days
  - At Risk: Progress < 50% OR inactive 7+ days
  - Completed: Progress = 100%
  - All

**And** Export functionality:
- "Export Class Progress" button → Downloads CSV with all student progress data

**And** React Query polls class progress every 60 seconds (AR37)

## UI Wireframe

```
+------------------------------------------------------------------+
|  Grade 9 - AI Fundamentals > PROGRESS                            |
+------------------------------------------------------------------+
|  [Overview] [Progress] [Students]                                |
+------------------------------------------------------------------+
|                                                                  |
|  CLASS OVERVIEW                                                  |
|                                                                  |
| +---------------+ +---------------+ +---------------+ +---------+|
| | Avg Course    | | Avg Assess.   | | Total Courses | | At Risk ||
| | Completion    | | Score         | | Enrolled      | |         ||
| |               | |               | |               | |         ||
| |     68%       | |     82%       | |      5        | |    3    ||
| +---------------+ +---------------+ +---------------+ +---------+|
|                                                                  |
+==================================================================+
|                                                                  |
|  COURSE PROGRESS                                                 |
|                                                                  |
| +--------------------------------------------------------------+ |
| | Course Title         | Students | Avg Comp. | Avg Score |     | |
| |                      | Enrolled | Rate      |           |     | |
| +--------------------------------------------------------------+ |
| | AI Fundamentals      |    24    |   72%     |   85%     |[View]|
| | ML Basics            |    18    |   58%     |   78%     |[View]|
| | Data Science 101     |    12    |   81%     |   88%     |[View]|
| | Neural Networks      |     8    |   45%     |   72%     |[View]|
| | Ethics in AI         |    24    |   92%     |   91%     |[View]|
| +--------------------------------------------------------------+ |
|                                                                  |
+==================================================================+
|                                                                  |
|  INDIVIDUAL STUDENT PROGRESS                                     |
|                                                                  |
|  Status Filter: [All v]  Course Filter: [All Courses v]         |
|                                                                  |
| +--------------------------------------------------------------+ |
| | Student Name  | Courses | Avg    | Avg    | Last    | Status | Action |
| |               | Enrolled| Prog   | Score  | Active  |        |        |
| +--------------------------------------------------------------+ |
| | Sarah Chen    |    3    | 67%    | 82%    | 1d ago  | On Track |[View]|
| | Mike Johnson  |    2    | 45%    | 68%    | 3d ago  | At Risk  |[View]|
| | Alex Kim      |    4    | 89%    | 94%    | 2h ago  | On Track |[View]|
| | Emma Davis    |    2    | 78%    | 85%    | 5h ago  | On Track |[View]|
| | James Wilson  |    3    | 23%    | 55%    | 7d ago  | At Risk  |[View]|
| | Lisa Brown    |    1    | 91%    | 96%    | 1h ago  | On Track |[View]|
| | Tom Garcia    |    2    | 100%   | 98%    | 30m ago |Completed |[View]|
| +--------------------------------------------------------------+ |
|                                                                  |
|                     [Export Class Progress CSV]                  |
+------------------------------------------------------------------+
```

**Key UI Elements:**
- Tab navigation (Overview, Progress, Students)
- Class Overview section with metric cards:
  - Average course completion rate (percentage)
  - Average assessment score (percentage)
  - Total courses enrolled
  - Students at risk count (highlighted in warning color)
- Course Progress table showing:
  - Course title
  - Students enrolled from this class
  - Average completion rate
  - Average assessment score
  - View Details link (drills down to student-level data)
- Individual Student Progress table with:
  - Filter dropdowns (Status: All/On Track/At Risk/Completed, Course)
  - Student name (linked to detailed analytics)
  - Courses enrolled count
  - Average progress percentage
  - Average assessment score
  - Last activity timestamp
  - Status badge (On Track/At Risk/Completed with color coding)
  - View Profile action button
- Export to CSV button at bottom
- Real-time data refresh (60s polling)
- Status color coding: Green (On Track), Orange (At Risk), Red (Inactive)

### Mobile Layout (375px)

```
+----------------------------------+
| Class: AI Beginners              |
+----------------------------------+
| [Overview] [Progress] [Students] |
+----------------------------------+
|                                  |
| CLASS OVERVIEW                   |
|                                  |
| Avg Completion    Avg Score      |
| 68%               81%            |
|                                  |
| Courses           At Risk        |
| 5                 2 students     |
|                                  |
+==================================+
|                                  |
| STUDENT PROGRESS                 |
|                                  |
| Status: [All v]                  |
| Course: [All v]                  |
|                                  |
| +------------------------------+ |
| | Sarah Chen                   | |
| | Courses: 3 | Progress: 67%  | |
| | Score: 82% | 1d ago          | |
| | 🟢 On Track        [View]   | |
| +------------------------------+ |
|                                  |
| +------------------------------+ |
| | Mike Johnson                 | |
| | Courses: 2 | Progress: 45%  | |
| | Score: 68% | 3d ago          | |
| | 🟠 At Risk         [View]   | |
| +------------------------------+ |
|                                  |
|       [Export CSV]               |
|                                  |
+----------------------------------+
```

### Component Mapping (shadcn/ui)

- **Tab Navigation:** `<Tabs>` with `<TabsList>` and `<TabsTrigger>`
- **Metric Cards:** `<Card>` with `<CardHeader>` and `<CardContent>`
- **Progress Table:** `<Table>` with `<TableHeader>`, `<TableRow>`, `<TableCell>`
- **Status Badge:** `<Badge variant="default">` (On Track - green), `<Badge variant="warning">` (At Risk - orange), `<Badge variant="success">` (Completed - blue)
- **Filter Dropdowns:** `<Select>` with `<SelectTrigger>`
- **View Button:** `<Button variant="outline" size="sm">`
- **Export Button:** `<Button variant="default">` with download icon

### State Variants

**Empty State (No Students):**
```
+------------------------------------------------------------------+
|  Teacher: Class Progress - AI Beginners                          |
+------------------------------------------------------------------+
|  [Overview] [Progress] [Students]                                |
+------------------------------------------------------------------+
|                                                                  |
|  CLASS OVERVIEW                                                  |
|                                                                  |
|  +-------------+ +-------------+ +-------------+ +-------------+ |
|  | Avg         | | Avg         | | Courses     | | At Risk     | |
|  | Completion  | | Score       | | Enrolled    | | Students    | |
|  |             | |             | |             | |             | |
|  |    0%       | |    0%       | |     0       | |      0      | |
|  +-------------+ +-------------+ +-------------+ +-------------+ |
|                                                                  |
+==================================================================+
|                                                                  |
|  INDIVIDUAL STUDENT PROGRESS                                     |
|                                                                  |
|                         👥                                       |
|                                                                  |
|              No students in this class yet                       |
|                                                                  |
|        Add students to start tracking their progress.           |
|                                                                  |
|                   [Add Students]                                 |
|                                                                  |
+------------------------------------------------------------------+
```

**Loading State:**
```
+------------------------------------------------------------------+
|  Teacher: Class Progress - AI Beginners                          |
+------------------------------------------------------------------+
|  [Overview] [Progress] [Students]                                |
+------------------------------------------------------------------+
|                                                                  |
|  Loading class progress...                                       |
|                                                                  |
|  +-------------+ +-------------+ +-------------+ +-------------+ |
|  | ░░░░░░░░░░  | | ░░░░░░░░░░  | | ░░░░░░░░░░  | | ░░░░░░░░░░  | |
|  | ░░░░░░░░░░  | | ░░░░░░░░░░  | | ░░░░░░░░░░  | | ░░░░░░░░░░  | |
|  +-------------+ +-------------+ +-------------+ +-------------+ |
|                                                                  |
|  +--------------------------------------------------------------+ |
|  | ████████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░       | |
|  | ░░░░░░░░░ • ░░░░░░░░                                        | |
|  +--------------------------------------------------------------+ |
|                                                                  |
+------------------------------------------------------------------+
```

### Navigation Flow

- **Entry Points:**
  - Story 8.9: Teacher Dashboard → "View Class Progress" button
  - Story 8.4: Class Management → "Progress" tab
  - Teacher sidebar navigation → "Classes" → Select class → "Progress"

- **Exit Points:**
  - Click student name → Student detail analytics
  - "View" button → Individual student progress page
  - Tab navigation → Overview or Students tab
  - Breadcrumb → Back to Teacher Dashboard

- **Related Screens:**
  - Story 8.4: Teacher Class Management (parent)
  - Story 8.9: Teacher Dashboard (navigation hub)
  - Story 9.4: Teacher Class Analytics (detailed analytics)

### Accessibility Notes

- Tab navigation keyboard accessible (arrow keys to switch)
- Tables have proper `<th>` headers with scope attributes
- Status badges have `aria-label` (e.g., "Student is on track")
- Filter dropdowns have associated labels
- Export button has `aria-label="Export class progress to CSV"`
- At Risk students highlighted with sufficient color contrast
- Real-time updates announced to screen readers

---
