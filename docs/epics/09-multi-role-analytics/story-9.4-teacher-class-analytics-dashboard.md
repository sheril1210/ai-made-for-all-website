# Story 9.4: Teacher Class Analytics Dashboard

**Epic:** Epic 9 - Multi-Role Analytics & Reporting

As a **teacher**,
I want **to view class-wide analytics and individual student performance**,
So that **I can identify struggling students and adjust my teaching approach**.

**Acceptance Criteria:**

**Given** I am logged in as a teacher with assigned classes (Epic 8 teacher-class linking)
**When** I navigate to `/teacher/analytics` or `/teacher/classes/{class_id}/analytics`
**Then** I see:

**Section 1: Class Overview (FR70)**
- Total students in class
- Average course completion rate
- Average assessment score
- Students at risk (< 50% progress or inactive 7+ days)

**Section 2: Enrollment & Completion Trends**
- Line chart showing enrollments and completions over time (last 30 days)
- Helps identify engagement patterns

**Section 3: Course Performance Table (FR70)**
- Table with columns:
  - Course title
  - Students enrolled
  - Average completion rate (%)
  - Average assessment score (%)
  - "View Details" link
- Sortable by each column

**When** I click "View Details" on a course
**Then** I see question-level analytics (from Story 5.11 assessment analytics)

**Section 4: Individual Student Performance (FR71, FR72)**
- Table with columns:
  - Student name
  - Courses enrolled
  - Completion rate (%)
  - Average assessment score (%)
  - Last activity date
  - Status badge (On Track / At Risk / Inactive)
- Sortable by each column
- Searchable by student name
- Filterable by status (All / On Track / At Risk / Inactive)

**When** I click a student name
**Then** I navigate to `/teacher/students/{student_id}/analytics`
**And** I see individual student analytics:
  - Same metrics as student personal dashboard (Story 9.2)
  - Course-level progress details
  - Assessment results with teacher feedback
  - Learning activity timeline

**Section 5: Students at Risk Alert**
- Prominent section highlighting students needing attention:
  - "⚠️ 3 students at risk"
  - List of at-risk students with reasons:
    - "John Doe - No activity in 10 days"
    - "Jane Smith - Failed last 2 assessments"
    - "Alex Johnson - Only 20% progress in enrolled courses"
  - "Send Message" button for each student (integrates with messaging system in Epic 7)

**And** Filter by date range (FR72):
- Dropdown: "Last 7 days / Last 30 days / Last 90 days / All time"
- Updates all charts and tables dynamically

**And** Export functionality:
- "Export to CSV" button for each table (class roster, course performance, student performance)

**And** React Query polls class analytics every 60 seconds (AR37)

## UI Wireframe

```
+------------------------------------------------------------------+
|  CLASS ANALYTICS - Grade 9 - AI Fundamentals                     |
+------------------------------------------------------------------+
|                                                                  |
|  CLASS OVERVIEW                                                  |
|                                                                  |
| +-------------+ +-------------+ +-------------+ +---------------+|
| | Total       | | Avg Course  | | Avg Assess. | | Students     ||
| | Students    | | Completion  | | Score       | | At Risk      ||
| |             | |             | |             | |              ||
| |     24      | |     68%     | |     82%     | |      3       ||
| +-------------+ +-------------+ +-------------+ +---------------+|
|                                                                  |
+==================================================================+
|                                                                  |
|  ENROLLMENT & COMPLETION TRENDS (Last 30 Days)                   |
|                                                                  |
|  Count                                                           |
|   30 |                                                           |
|   20 |  ████████████████████  Enrollments                       |
|   10 |  ░░░░░░░░████████████  Completions                       |
|    0 |__________________________________________________________|
|       Week1      Week2      Week3      Week4                    |
|                                                                  |
+==================================================================+
|                                                                  |
|  COURSE PERFORMANCE                                              |
|                                                                  |
|  Sort by: [Enrollments v]                                       |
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
|  INDIVIDUAL STUDENT PERFORMANCE                                  |
|                                                                  |
|  Status: [All v]  Search: [____________]                         |
|                                                                  |
| +--------------------------------------------------------------+ |
| | Student    | Courses | Comp.  | Avg    | Last    | Status    | |
| | Name       | Enrolled| Rate   | Score  | Active  |           | |
| +--------------------------------------------------------------+ |
| | Sarah Chen |    3    |  67%   |  82%   | 1d ago  | On Track  ||
| | Mike J.    |    2    |  45%   |  68%   | 3d ago  | At Risk   ||
| | Alex Kim   |    4    |  89%   |  94%   | 2h ago  | On Track  ||
| | Emma D.    |    2    |  78%   |  85%   | 5h ago  | On Track  ||
| | James W.   |    3    |  23%   |  55%   | 7d ago  | At Risk   ||
| | Lisa B.    |    1    |  91%   |  96%   | 1h ago  | On Track  ||
| | Tom G.     |    2    | 100%   |  98%   | 30m ago | Completed ||
| +--------------------------------------------------------------+ |
|                                                                  |
|                         [Export to CSV]                          |
|                                                                  |
+==================================================================+
|                                                                  |
|  STUDENTS AT RISK                                                |
|                                                                  |
|  ⚠️ 3 students need attention                                    |
|                                                                  |
|  • Mike Johnson - No activity in 10 days       [Send Message]   |
|  • James Wilson - Failed last 2 assessments    [Send Message]   |
|  • Taylor Lee - Only 20% progress in courses   [Send Message]   |
|                                                                  |
+------------------------------------------------------------------+
```

**Key UI Elements:**
- Class Overview section with 4 metric cards:
  - Total Students count
  - Average Course Completion rate (percentage)
  - Average Assessment Score (percentage)
  - Students At Risk count (highlighted in warning color)
- Enrollment & Completion Trends chart:
  - Line/area chart showing trends over last 30 days
  - Two series: Enrollments and Completions
  - Visual comparison of student engagement
- Course Performance table with:
  - Sort dropdown (Enrollments, Completion Rate, Assessment Score)
  - Columns: Course Title, Students Enrolled, Avg Completion Rate, Avg Score
  - "View Details" link for drill-down to question-level analytics
  - Sortable columns
- Individual Student Performance table with:
  - Status filter (All, On Track, At Risk, Inactive)
  - Search bar for student names
  - Columns: Student Name (linked), Courses Enrolled, Completion Rate, Avg Score, Last Activity, Status Badge
  - Color-coded status badges (Green: On Track, Orange: At Risk, Red: Inactive, Blue: Completed)
  - Clickable names link to detailed student analytics
- Export to CSV button for data export
- Students At Risk section:
  - Alert badge with count
  - List of at-risk students with reasons
  - "Send Message" button for each student (links to messaging)
  - Prominent warning styling
- Date range filter (Last 7/30/90 days, All time)
- Auto-refresh every 60 seconds
- Mobile-responsive layout with collapsible sections

### Mobile Layout (375px)

```
+----------------------------------+
| Class Analytics: AI Beginners    |
+----------------------------------+
| Range: [Last 30 Days v]          |
+----------------------------------+
| Completion: 68%                  |
| Avg Score: 81%                   |
| At Risk: ⚠️ 3 students           |
+==================================+
| ASSESSMENT PERFORMANCE           |
|                                  |
| Module 1 Quiz                    |
| █████████████████░░░░85%         |
|                                  |
| Module 2 Quiz                    |
| ███████████████░░░░░░78%         |
|                                  |
| [View All Assessments]           |
+==================================+
| STUDENTS AT RISK                 |
|                                  |
| ⚠️ Mike Johnson                  |
| Low completion (45%)             |
| Last active: 3 days ago          |
| [Send Message]                   |
|                                  |
| ⚠️ James Wilson                  |
| Low completion (23%)             |
| Last active: 7 days ago          |
| [Send Message]                   |
|                                  |
| [View All Students]              |
+----------------------------------+
```

### Component Mapping (shadcn/ui)

- **Container:** `<div className="container mx-auto p-4">`
- **Date Range Filter:** `<Select>` with date presets
- **Metric Cards:** `<Card className="grid grid-cols-3">`
- **At Risk Badge:** `<Badge variant="destructive">` with count
- **Charts:** Recharts (`<BarChart>`, `<LineChart>`)
- **Student Table:** `<Table>` with sortable columns
- **Status Badge:** `<Badge variant="success">` (On Track) / `<Badge variant="warning">` (At Risk)
- **Send Message Button:** `<Button variant="outline" size="sm">`
- **Export Button:** `<Button variant="default">` with download icon

### State Variants

**Empty State (No Data):**
```
+------------------------------------------------------------------+
|  Teacher: Class Analytics - AI Beginners                         |
+------------------------------------------------------------------+
|  Date Range: [Last 30 Days v]                                    |
+------------------------------------------------------------------+
|                                                                  |
|                         📊                                       |
|                                                                  |
|           No analytics data available yet                        |
|                                                                  |
|     Students need to complete activities to generate analytics.  |
|                                                                  |
+------------------------------------------------------------------+
```

**Loading State:**
```
+------------------------------------------------------------------+
|  Teacher: Class Analytics - Loading...                           |
+------------------------------------------------------------------+
|  ████████████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░           |
|  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░           |
+------------------------------------------------------------------+
```

### Navigation Flow

- **Entry Points:**
  - Story 8.9: Teacher Dashboard → "View Class Analytics" button
  - Story 8.6: Class Progress Dashboard → "Analytics" tab
  - Teacher navigation → "Analytics" section

- **Exit Points:**
  - Student name click → Individual student analytics detail
  - "Send Message" → Messaging interface (Story 8.7)
  - Date range filter → Refresh analytics for new period
  - Export CSV → Download analytics report

- **Related Screens:**
  - Story 8.6: Teacher Class Progress Dashboard
  - Story 8.9: Teacher Dashboard Overview
  - Story 8.7: Teacher Messaging (optional)

### Accessibility Notes

- Charts have accessible data table fallbacks
- Date range filter has `aria-label="Select date range for analytics"`
- At Risk section has `role="alert"` for immediate attention
- Status badges have descriptive `aria-label` attributes
- Student table sortable with keyboard controls
- Export button has clear label "Export class analytics to CSV"
- Auto-refresh announced to screen readers
- Color-blind safe palette for status indicators

---
