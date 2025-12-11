# Story 9.6: Admin Platform-Wide Analytics Dashboard

**Epic:** Epic 9 - Multi-Role Analytics & Reporting

As an **administrator**,
I want **to view platform-wide analytics and key performance indicators (KPIs)**,
So that **I can monitor platform health, user engagement, and business metrics**.

**Acceptance Criteria:**

**Given** I am logged in as an admin
**When** I navigate to `/admin/analytics` or `/admin/dashboard`
**Then** I see:

**Section 1: Key Metrics Overview (FR76)**
- Total users (by role: Students, Teachers, Parents, Professionals)
- Monthly active users (MAU)
- Total courses published
- Total enrollments
- Total certificates issued
- Average engagement hours per user

**Section 2: User Growth Trends**
- Line chart showing user registrations over time (last 90 days)
- Breakdown by role (color-coded lines)
- Helps identify growth patterns

**Section 3: Engagement Metrics**
- Chart showing daily/weekly active users
- Average session duration
- Most active times (heatmap showing peak hours)

**Section 4: Course Performance (FR78)**
- Table of courses sorted by:
  - Most enrollments
  - Highest completion rate
  - Highest average assessment score
  - Most certificates issued
- Each course has "View Details" link to course-specific analytics

**Section 5: Dreyfus Progression Platform-Wide (FR77)**
- Pie chart showing user distribution by Dreyfus stage
- Trend line showing stage advancements over time
- Links to detailed Dreyfus analytics (Story 6.11)

**Section 6: Certificate Issuance**
- Total certificates issued this month
- Trend chart (last 12 months)
- Top 5 courses by certificate count

**Section 7: Assessment Performance**
- Platform-wide average assessment score
- Pass rate (percentage of assessments passed on first attempt)
- Retry rate (percentage of students retaking assessments)

**Section 8: System Health Indicators**
- Error rate (from monitoring system)
- Average page load time (from Vercel Analytics)
- API response time (from logs)
- Storage usage (Supabase Storage metrics)

**And** Date range filter:
- Dropdown: "Last 7 days / Last 30 days / Last 90 days / Last 12 months / All time"

**And** Export functionality:
- "Export Report" button generates comprehensive PDF report with all metrics

**And** React Query polls platform analytics every 5 minutes (less frequent than user dashboards)

**And** Admin dashboard uses efficient queries:
- Most data from `platform_analytics_snapshot` materialized view
- Real-time data only for critical metrics (error rate, system health)

## UI Wireframe

```
+------------------------------------------------------------------+
|  PLATFORM ANALYTICS DASHBOARD                                    |
+------------------------------------------------------------------+
|                                                                  |
|  KEY METRICS OVERVIEW                                            |
|                                                                  |
| +---------+ +---------+ +---------+ +---------+ +---------+ +---+|
| | Total   | | MAU     | | Courses | | Enroll- | | Certif- | |Avg ||
| | Users   | |         | | Pub.    | | ments   | | icates  |Eng ||
| |         | |         | |         | |         | |         |Hrs ||
| | 12,450  | |  8,234  | |   156   | | 24,890  | |  5,678  |4.2||
| +---------+ +---------+ +---------+ +---------+ +---------+ +---+|
|                                                                  |
|  By Role: Students: 9,200 | Teachers: 450 | Parents: 2,100 |    |
|           Professionals: 700                                     |
|                                                                  |
+==================================================================+
|                                                                  |
|  USER GROWTH TRENDS (Last 90 Days)                               |
|                                                                  |
|  Users                                                           |
|  2000 |                                          ████            |
|  1500 |                      ████  ████  ████  ████            |
|  1000 |      ████  ████  ████████  ████  ████  ████            |
|   500 |  ████████  ████  ████████  ████  ████  ████            |
|     0 |______________________________________________________    |
|       Jan    Feb    Mar    Apr    May    Jun    Jul    Aug      |
|                                                                  |
|       —— Students  —— Teachers  —— Parents  —— Professionals    |
|                                                                  |
+==================================================================+
|                                                                  |
|  ENGAGEMENT METRICS                                              |
|                                                                  |
| +-----------------------------+ +------------------------------+ |
| | Daily Active Users          | | Average Session Duration    | |
| |                             | |                             | |
| | [Bar chart showing DAU]     | | [Line chart showing mins]   | |
| |                             | |                             | |
| | Current: 3,456              | | Current: 42 minutes         | |
| +-----------------------------+ +------------------------------+ |
|                                                                  |
|  Peak Activity Times (Heatmap)                                   |
|  +--------------------------------------------------------------+|
|  | Mon  ░░░░░░░░░░░░░░████████████░░░░░░░░                     ||
|  | Tue  ░░░░░░░░░░░░░░████████████████░░░░                     ||
|  | Wed  ░░░░░░░░░░░░░░████████████░░░░░░░░                     ||
|  | Thu  ░░░░░░░░░░░░░░████████████████░░░░                     ||
|  | Fri  ░░░░░░░░░░░░░░████████████░░░░░░░░                     ||
|  | Sat  ░░░░░░░░░░░░░░░░░░████░░░░░░░░░░░░                     ||
|  | Sun  ░░░░░░░░░░░░░░░░░░████░░░░░░░░░░░░                     ||
|  +--------------------------------------------------------------+|
|       0h  4h  8h  12h 16h 20h 24h                                |
|                                                                  |
+==================================================================+
|                                                                  |
|  TOP COURSES (Sort by: [Most Enrollments v])                    |
|                                                                  |
| +--------------------------------------------------------------+ |
| | Course Title            | Enroll. | Comp. | Avg    | Certs. | |
| |                         |         | Rate  | Score  | Issued | |
| +--------------------------------------------------------------+ |
| | AI Fundamentals         |  4,567  |  78%  |  85%   | 3,562  ||
| | Machine Learning Basics |  3,890  |  65%  |  82%   | 2,529  ||
| | Data Science 101        |  2,345  |  71%  |  88%   | 1,665  ||
| | Neural Networks Intro   |  1,987  |  58%  |  79%   | 1,152  ||
| | AI Ethics              |  1,756  |  82%  |  91%   | 1,440  ||
| +--------------------------------------------------------------+ |
|                                                                  |
|  [View All Courses]                                              |
|                                                                  |
+==================================================================+
|                                                                  |
|  DREYFUS PROGRESSION (Platform-Wide)                             |
|                                                                  |
| +-----------------------------+ +------------------------------+ |
| | User Distribution by Stage  | | Stage Advancements (30d)    | |
| |                             | |                             | |
| | [Pie chart]                 | | [Line chart]                | |
| |                             | |                             | |
| | Novice: 35%                 | | Trend: +12% this month      | |
| | Beginner: 28%               | |                             | |
| | Intermediate: 22%           | |                             | |
| | Competent: 10%              | |                             | |
| | Proficient: 5%              | |                             | |
| +-----------------------------+ +------------------------------+ |
|                                                                  |
+==================================================================+
|                                                                  |
|  SYSTEM HEALTH INDICATORS                                        |
|                                                                  |
| +-------------+ +-------------+ +-------------+ +---------------+|
| | Error Rate  | | Avg Page    | | API Resp.   | | Storage      ||
| |             | | Load Time   | | Time        | | Usage        ||
| |             | |             | |             | |              ||
| |   0.02%     | |   1.2s      | |   120ms     | |   42 GB      ||
| |   ✓ Good    | |   ✓ Good    | |   ✓ Good    | |   ⚠️ 84%     ||
| +-------------+ +-------------+ +-------------+ +---------------+|
|                                                                  |
+==================================================================+
|                                                                  |
|  Date Range: [Last 30 days v]               [Export Report PDF] |
|                                                                  |
+------------------------------------------------------------------+
```

**Key UI Elements:**
- Key Metrics Overview section with 6 metric cards:
  - Total Users (all roles)
  - Monthly Active Users (MAU)
  - Courses Published count
  - Total Enrollments count
  - Certificates Issued count
  - Average Engagement Hours per user
  - Role breakdown below cards
- User Growth Trends chart:
  - Multi-line chart showing registrations over 90 days
  - Color-coded by role (Students, Teachers, Parents, Professionals)
  - Legend with role labels
- Engagement Metrics section with:
  - Daily Active Users bar chart
  - Average Session Duration line chart
  - Peak Activity Times heatmap (day of week x hour of day)
  - Current values displayed prominently
- Top Courses table showing:
  - Sort dropdown (Most Enrollments, Highest Completion, etc.)
  - Columns: Course Title, Enrollments, Completion Rate, Avg Score, Certificates Issued
  - "View All Courses" link for full list
- Dreyfus Progression section with:
  - Pie chart showing user distribution by stage
  - Line chart showing stage advancements trend
  - Stage percentages listed
  - Growth indicators
- System Health Indicators section with 4 metric cards:
  - Error Rate with status indicator (Good/Warning/Critical)
  - Average Page Load Time with status
  - API Response Time with status
  - Storage Usage with percentage and warning if high
- Date range filter dropdown (Last 7/30/90 days, All time)
- Export Report button (generates PDF)
- Auto-refresh every 5 minutes (less frequent than user dashboards)
- Professional, data-focused design
- Efficient queries from materialized views
- Real-time updates only for system health metrics

### Mobile Layout (375px)

```
+----------------------------------+
| Platform Analytics (Admin)       |
+----------------------------------+
| Range: [Last 30 Days v]          |
+----------------------------------+
| Users: 2,450  Active: 1,823      |
| Courses: 45   Enrollments: 8,234 |
+==================================+
| USER GROWTH                      |
|                                  |
| [Line chart - 90 days]           |
| Students: 1,890                  |
| Teachers: 234                    |
| Parents: 289                     |
| Professionals: 37                |
+==================================+
| TOP COURSES                      |
|                                  |
| 1. AI Fundamentals               |
|    1,234 enrollments • 87% comp  |
|                                  |
| 2. Machine Learning Basics       |
|    892 enrollments • 76% comp    |
|                                  |
| [View All Courses]               |
+==================================+
| SYSTEM HEALTH                    |
|                                  |
| Error Rate: ✓ 0.2%              |
| Page Load: ✓ 1.8s               |
| API Response: ✓ 120ms            |
| Storage: ⚠️ 78% used             |
|                                  |
| [Export Report]                  |
+----------------------------------+
```

### Component Mapping (shadcn/ui)

- **Container:** `<div className="container mx-auto p-6">`
- **Date Range Filter:** `<Select>` with preset ranges
- **Metric Cards:** `<Card className="grid grid-cols-2 md:grid-cols-4">`
- **User Growth Chart:** Recharts `<LineChart>` with multi-series
- **Role Legend:** `<div>` with color-coded badges
- **Engagement Charts:** Recharts `<BarChart>`, `<LineChart>`, custom heatmap
- **Top Courses Table:** `<Table>` with sortable columns
- **Dreyfus Pie Chart:** Recharts `<PieChart>` with percentage labels
- **System Health Cards:** `<Card>` with status indicators
- **Status Indicator:** `<Badge variant="success">` (Good) / `<Badge variant="warning">` (Warning) / `<Badge variant="destructive">` (Critical)
- **Export Button:** `<Button variant="default">` with PDF icon

### State Variants

**Loading State:**
```
+------------------------------------------------------------------+
|  Admin: Platform Analytics - Loading...                          |
+------------------------------------------------------------------+
|  ████████████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░           |
|  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░           |
+------------------------------------------------------------------+
```

**Critical System Alert:**
```
+------------------------------------------------------------------+
|  SYSTEM HEALTH                                                   |
+------------------------------------------------------------------+
|  +-------------+ +-------------+ +-------------+ +-------------+ |
|  | Error Rate  | | Page Load   | | API Response| | Storage     | |
|  | 🔴 5.8%     | | ⚠️ 3.2s     | | ✓ 120ms     | | 🔴 94%      | |
|  | CRITICAL    | | WARNING     | | GOOD        | | CRITICAL    | |
|  +-------------+ +-------------+ +-------------+ +-------------+ |
|                                                                  |
|  ⚠️ IMMEDIATE ACTION REQUIRED                                    |
|                                                                  |
|  - Error rate exceeds threshold (5.8% > 1%)                     |
|  - Storage critically low (94% used)                            |
|                                                                  |
|                  [View Error Logs]  [Manage Storage]            |
|                                                                  |
+------------------------------------------------------------------+
```

### Navigation Flow

- **Entry Points:**
  - Admin login → Dashboard (landing page)
  - Admin navigation → "Platform Analytics"
  - System alerts → Direct link to health metrics

- **Exit Points:**
  - Course name click → Course detail/management
  - "View Error Logs" → System monitoring dashboard
  - "Manage Storage" → Storage management interface
  - Date range filter → Refresh analytics for period
  - Export PDF → Generate and download report

- **Related Screens:**
  - Story 2.10: Admin User Management
  - Story 7.8: Admin Moderation Dashboard
  - System monitoring/logging (external)

### Accessibility Notes

- Admin dashboard uses professional, data-dense layout
- Charts have accessible data table alternatives
- System health indicators have clear status labels
- Critical alerts use `role="alert"` for immediate notification
- Color-blind safe palette (not relying solely on color)
- Date range filter keyboard accessible
- Table sorting keyboard accessible (arrow keys)
- Export button has clear label "Export platform analytics report as PDF"
- Real-time system health updates announced to screen readers
- High contrast mode available for data visualization

---
