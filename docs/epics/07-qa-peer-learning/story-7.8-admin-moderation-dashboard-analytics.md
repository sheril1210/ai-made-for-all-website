# Story 7.8: Admin Moderation Dashboard & Analytics

**Epic:** Epic 7 - Course-Level Q&A & Peer Learning

As an **administrator**,
I want **to view platform-wide moderation analytics and manage moderators**,
So that **I can ensure content moderation is effective and identify issues**.

**Acceptance Criteria:**

**Given** I am logged in as an admin
**When** I navigate to `/admin/moderation` or `/admin/analytics/moderation`
**Then** I see:

**Section 1: Moderation Queue Overview**
- Pending approval: {count} questions, {count} replies
- Flagged content: {count} items requiring review
- Average moderation time: {hours} (time from submission to approval/rejection)

**Section 2: Moderation Activity**
- Table of recent moderation actions (from `moderation_log`):
  - Moderator name
  - Action (Approved / Rejected / Removed / Restored)
  - Content type (Question / Reply)
  - Course
  - Date
  - Reason (if applicable)
- Sortable, filterable by moderator, course, action type

**Section 3: Content Analytics**
- Total questions posted: {count}
- Total replies posted: {count}
- Approval rate: {percentage} (approved / total submitted)
- Rejection rate: {percentage}
- Most common rejection reasons: Pie chart (Off-topic, Spam, Inappropriate, etc.)

**Section 4: Flagging Analytics**
- Total flags submitted: {count}
- Flags resolved: {count}
- Flags pending: {count}
- Most flagged content: List of questions/replies with highest flag counts
- False flag rate: {percentage} (flags dismissed as appropriate content)

**Section 5: Moderator Performance**
- Table of moderators (teachers) with:
  - Moderator name
  - Items reviewed: {count}
  - Average review time: {hours}
  - Approval rate: {percentage}
- Helps identify moderators who need additional training

**And** Export functionality:
- "Export Moderation Log" (CSV) for compliance auditing (FR102)

**And** Admin actions:
- Can override moderation decisions (approve rejected content, reject approved content)
- Can assign moderator roles to users
- Can view full moderation_log for compliance audits

## UI Wireframe

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Admin: Moderation Dashboard & Analytics             [Profile] [Settings] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Content Moderation Oversight & Performance Analytics                     │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  MODERATION QUEUE OVERVIEW                                             ││
│  │                                                                         ││
│  │  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐            ││
│  │  │ Pending       │  │ Flagged       │  │ Avg Review    │            ││
│  │  │ Approval      │  │ Content       │  │ Time          │            ││
│  │  │               │  │               │  │               │            ││
│  │  │   42 items    │  │   18 items    │  │   2.3 hours   │            ││
│  │  └───────────────┘  └───────────────┘  └───────────────┘            ││
│  │                                                                         ││
│  │  ⚠ 18 flagged items require immediate review                          ││
│  │  ✓ Average review time under target (< 4 hours)                       ││
│  │                                                                         ││
│  │  ┌──────────────────┐  ┌──────────────────┐                          ││
│  │  │  View Queue      │  │  View Flags      │                          ││
│  │  └──────────────────┘  └──────────────────┘                          ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  RECENT MODERATION ACTIVITY (Last 25 Actions)                         ││
│  │                                                                         ││
│  │  Filter: [All Actions ▼] [All Moderators ▼] [All Courses ▼]          ││
│  │                                                                         ││
│  │  ╔═══════════╦══════════╦════════╦═════════════╦═══════════╦════════╗ ││
│  │  ║ Moderator ║ Action   ║ Type   ║ Course      ║ Date      ║ Reason ║ ││
│  │  ╠═══════════╬══════════╬════════╬═════════════╬═══════════╬════════╣ ││
│  │  ║ T. Ahmed  ║ Approved ║Question║ AI Basics   ║ Dec 11    ║   -    ║ ││
│  │  ║           ║          ║        ║             ║ 4:15 PM   ║        ║ ││
│  │  ╠═══════════╬══════════╬════════╬═════════════╬═══════════╬════════╣ ││
│  │  ║ T. Chen   ║ Rejected ║ Reply  ║ ML Basics   ║ Dec 11    ║Off-top.║ ││
│  │  ║           ║          ║        ║             ║ 3:42 PM   ║        ║ ││
│  │  ╠═══════════╬══════════╬════════╬═════════════╬═══════════╬════════╣ ││
│  │  ║ T. Smith  ║ Removed  ║Question║ Neural Net  ║ Dec 11    ║Spam    ║ ││
│  │  ║           ║          ║        ║             ║ 2:18 PM   ║        ║ ││
│  │  ╠═══════════╬══════════╬════════╬═════════════╬═══════════╬════════╣ ││
│  │  ║ T. Lee    ║ Approved ║ Reply  ║ AI Ethics   ║ Dec 11    ║   -    ║ ││
│  │  ║           ║          ║        ║             ║ 1:05 PM   ║        ║ ││
│  │  ╚═══════════╩══════════╩════════╩═════════════╩═══════════╩════════╝ ││
│  │                                                                         ││
│  │  Showing 4 of 25 recent actions                                        ││
│  │                                                                         ││
│  │  ┌──────────────────┐                                                  ││
│  │  │  Export Log CSV  │                                                  ││
│  │  └──────────────────┘                                                  ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

(Scrolling down...)

┌────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  CONTENT ANALYTICS                                                     ││
│  │                                                                         ││
│  │  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐            ││
│  │  │ Total Questions│  │ Total Replies │  │ Approval Rate │            ││
│  │  │     1,284      │  │     3,567     │  │     92%       │            ││
│  │  └───────────────┘  └───────────────┘  └───────────────┘            ││
│  │                                                                         ││
│  │  ┌───────────────┐                                                     ││
│  │  │ Rejection Rate│                                                     ││
│  │  │      8%       │                                                     ││
│  │  └───────────────┘                                                     ││
│  │                                                                         ││
│  │  Most Common Rejection Reasons:                                       ││
│  │                                                                         ││
│  │        Off-topic                                                        ││
│  │         124 (42%)                                                       ││
│  │      ████████████████████                                               ││
│  │                                                                         ││
│  │          Spam                                                           ││
│  │          87 (29%)                                                       ││
│  │      ██████████████                                                     ││
│  │                                                                         ││
│  │       Inappropriate                                                     ││
│  │          54 (18%)                                                       ││
│  │      █████████                                                          ││
│  │                                                                         ││
│  │    Low quality                                                          ││
│  │          32 (11%)                                                       ││
│  │      █████                                                              ││
│  │                                                                         ││
│  │  ┌──────────────────┐                                                  ││
│  │  │  Export to CSV   │                                                  ││
│  │  └──────────────────┘                                                  ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  FLAGGING ANALYTICS                                                    ││
│  │                                                                         ││
│  │  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐            ││
│  │  │ Total Flags   │  │ Flags Resolved│  │ Flags Pending │            ││
│  │  │      287      │  │      269      │  │      18       │            ││
│  │  └───────────────┘  └───────────────┘  └───────────────┘            ││
│  │                                                                         ││
│  │  Most Flagged Content:                                                 ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │  Question: "Is this homework help?" (Course: ML Basics)         │  ││
│  │  │  12 flags  •  Status: Removed  •  Reason: Off-topic             │  ││
│  │  │  [View Content] [View Flags]                                     │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │  Reply: "Check out this link..." (Course: AI Ethics)            │  ││
│  │  │  8 flags  •  Status: Removed  •  Reason: Spam                   │  ││
│  │  │  [View Content] [View Flags]                                     │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  False Flag Rate: 15% (flags dismissed as appropriate content)        ││
│  │  💡 Consider: Improved flagging guidelines for users                 ││
│  │                                                                         ││
│  │  ┌──────────────────┐                                                  ││
│  │  │  Export to CSV   │                                                  ││
│  │  └──────────────────┘                                                  ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  MODERATOR PERFORMANCE                                                 ││
│  │                                                                         ││
│  │  Sort by: [Items Reviewed ▼]                                          ││
│  │                                                                         ││
│  │  ╔════════════╦═══════════╦═══════════╦═══════════╦═════════════════╗ ││
│  │  ║ Moderator  ║ Items     ║ Avg Review║ Approval  ║ Actions         ║ ││
│  │  ║            ║ Reviewed  ║ Time      ║ Rate      ║                 ║ ││
│  │  ╠════════════╬═══════════╬═══════════╬═══════════╬═════════════════╣ ││
│  │  ║ T. Ahmed   ║    287    ║  1.8 hrs  ║    94%    ║ [View][Remove]  ║ ║ ││
│  │  ╠════════════╬═══════════╬═══════════╬═══════════╬═════════════════╣ ││
│  │  ║ T. Chen    ║    245    ║  2.1 hrs  ║    91%    ║ [View][Remove]  ║ ║ ││
│  │  ╠════════════╬═══════════╬═══════════╬═══════════╬═════════════════╣ ││
│  │  ║ T. Smith   ║    198    ║  3.2 hrs  ║    89%    ║ [View][Remove]  ║ ║ ││
│  │  ╠════════════╬═══════════╬═══════════╬═══════════╬═════════════════╣ ││
│  │  ║ T. Lee     ║    156    ║  2.5 hrs  ║    93%    ║ [View][Remove]  ║ ║ ││
│  │  ╚════════════╩═══════════╩═══════════╩═══════════╩═════════════════╝ ││
│  │                                                                         ││
│  │  ⚠ T. Smith needs attention: Slowest review time (3.2 hrs)           ││
│  │  💡 Consider: Additional training or workload adjustment              ││
│  │                                                                         ││
│  │  ┌──────────────────┐  ┌──────────────────┐                          ││
│  │  │  Assign Moderator│  │  Export to CSV   │                          ││
│  │  └──────────────────┘  └──────────────────┘                          ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  ADMIN ACTIONS                                                         ││
│  │                                                                         ││
│  │  Quick Actions:                                                        ││
│  │  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐   ││
│  │  │  Override        │  │  Assign          │  │  View Full       │   ││
│  │  │  Decisions       │  │  Moderator       │  │  Audit Log       │   ││
│  │  └──────────────────┘  └──────────────────┘  └──────────────────┘   ││
│  │                                                                         ││
│  │  [i] Override allows admins to approve rejected content or vice versa ││
│  │  [i] All actions are logged for compliance (FR102)                    ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Admin Moderation Dashboard & Analytics showing platform-wide content moderation oversight
- Section 1: Moderation Queue Overview
  - Three metric cards: Pending Approval (42 items), Flagged Content (18 items), Avg Review Time (2.3 hours)
  - Status indicators (warning for flagged items, success for review time under target)
  - Quick action buttons: View Queue, View Flags
- Section 2: Recent Moderation Activity
  - Filter dropdowns for: All Actions, All Moderators, All Courses
  - Activity table with columns: Moderator, Action, Type, Course, Date, Reason
  - Rows showing: teacher name, moderation action (Approved/Rejected/Removed), content type (Question/Reply), course name, timestamp, rejection reason (if applicable)
  - Pagination showing "Showing 4 of 25 recent actions"
  - Export Log CSV button for compliance auditing (FR102)
- Section 3: Content Analytics
  - Four metric cards: Total Questions (1,284), Total Replies (3,567), Approval Rate (92%), Rejection Rate (8%)
  - Most Common Rejection Reasons horizontal bar chart:
    - Off-topic (42%)
    - Spam (29%)
    - Inappropriate (18%)
    - Low quality (11%)
  - Visual bars proportional to percentages
  - Export to CSV button
- Section 4: Flagging Analytics
  - Three metric cards: Total Flags (287), Flags Resolved (269), Flags Pending (18)
  - Most Flagged Content list showing:
    - Content preview (question/reply text)
    - Flag count, status, reason
    - View Content and View Flags action buttons
  - False flag rate metric with recommendation
  - Export to CSV button
- Section 5: Moderator Performance
  - Sort by dropdown (Items Reviewed, Avg Review Time, Approval Rate)
  - Moderator table with columns: Moderator name, Items Reviewed count, Avg Review Time, Approval Rate percentage
  - Action buttons: View profile, Remove moderator role
  - Performance warning for slowest moderator with actionable recommendation
  - Assign Moderator and Export to CSV buttons
- Section 6: Admin Actions
  - Quick action buttons:
    - Override Decisions (approve rejected content or reject approved content)
    - Assign Moderator (grant moderator role to teachers)
    - View Full Audit Log (compliance access to all moderation actions)
  - Info notes about override functionality and compliance logging
- All exports support compliance auditing requirements (FR102)
- Scrollable single-page layout with multiple analytics sections
- Clear visual hierarchy separating metrics, lists, and actions
- Accessible: keyboard navigation, ARIA labels for status indicators, clear focus states

### Mobile Layout (375px)

```
+----------------------------------+
|  Admin: Moderation      [Menu]  |
+----------------------------------+
|                                  |
| QUEUE OVERVIEW                   |
|                                  |
| +------------------------------+ |
| | Pending Approval             | |
| |        42 items              | |
| +------------------------------+ |
|                                  |
| +------------------------------+ |
| | Flagged Content              | |
| |        18 items              | |
| +------------------------------+ |
|                                  |
| +------------------------------+ |
| | Avg Review Time              | |
| |       2.3 hours              | |
| +------------------------------+ |
|                                  |
| ⚠ 18 flagged items need review  |
|                                  |
| [View Queue] [View Flags]       |
|                                  |
| RECENT ACTIVITY (25)             |
|                                  |
| Filter: [All v] [All v] [All v] |
|                                  |
| +------------------------------+ |
| | T. Ahmed                     | |
| | Approved Question            | |
| | AI Basics • Dec 11, 4:15 PM  | |
| +------------------------------+ |
|                                  |
| +------------------------------+ |
| | T. Chen                      | |
| | Rejected Reply               | |
| | ML Basics • Off-topic        | |
| | Dec 11, 3:42 PM              | |
| +------------------------------+ |
|                                  |
| [Export Log CSV]                 |
|                                  |
| CONTENT ANALYTICS                |
|                                  |
| +------------------------------+ |
| | Total Questions: 1,284       | |
| | Total Replies: 3,567         | |
| | Approval Rate: 92%           | |
| | Rejection Rate: 8%           | |
| +------------------------------+ |
|                                  |
| Rejection Reasons:               |
| Off-topic: 124 (42%)             |
| Spam: 87 (29%)                   |
| Inappropriate: 54 (18%)          |
| Low quality: 32 (11%)            |
|                                  |
| [Scroll for More Analytics]      |
+----------------------------------+
```

### Component Mapping (shadcn/ui)

- **Page Container:** Custom admin layout with sidebar navigation
- **Metric Cards:** `<Card>` with `<CardHeader>`, `<CardTitle>`, and `<CardContent>`
- **Metric Values:** Large text with custom styling
- **Status Indicators:** `<Badge variant="warning">` or `<Badge variant="success">`
- **View Queue/Flags Buttons:** `<Button variant="outline">`
- **Filter Dropdowns:** `<Select>` with `<SelectTrigger>` and `<SelectContent>`
- **Activity Table:** `<Table>` with `<TableHeader>`, `<TableBody>`, `<TableRow>`, `<TableCell>`
- **Export Button:** `<Button variant="secondary">` with download icon
- **Bar Charts:** Recharts `<BarChart>` or custom CSS progress bars
- **Pie Chart:** Recharts `<PieChart>` with legend
- **Line Chart:** Recharts `<LineChart>` for trends
- **Most Flagged Content Cards:** `<Card>` with action buttons
- **Moderator Performance Table:** `<Table>` with sortable columns
- **Action Buttons (View/Remove):** `<Button variant="ghost" size="sm">`
- **Alert Notices:** `<Alert variant="warning">` with `<AlertTitle>` and `<AlertDescription>`

### State Variants

**Empty State (No Moderation Activity):**
```
+------------------------------------------------------------------+
|  Admin: Moderation Dashboard & Analytics                         |
+------------------------------------------------------------------+
|                                                                  |
|  MODERATION QUEUE OVERVIEW                                       |
|                                                                  |
| ┌───────────────┐  ┌───────────────┐  ┌───────────────┐        |
| │ Pending       │  │ Flagged       │  │ Avg Review    │        |
| │ Approval      │  │ Content       │  │ Time          │        |
| │               │  │               │  │               │        |
| │    0 items    │  │    0 items    │  │    0 hours    │        |
| └───────────────┘  └───────────────┘  └───────────────┘        |
|                                                                  |
|  ✓ No items pending review - all caught up!                     |
|                                                                  |
|                                                                  |
|                   [No moderation activity yet]                   |
|                                                                  |
|       Platform content moderation is working smoothly.          |
|     Activity will appear here as users submit Q&A content.      |
|                                                                  |
+------------------------------------------------------------------+
```

**Loading State:**
```
+------------------------------------------------------------------+
|  Admin: Moderation Dashboard & Analytics                         |
+------------------------------------------------------------------+
|                                                                  |
|  MODERATION QUEUE OVERVIEW                                       |
|                                                                  |
| ┌───────────────┐  ┌───────────────┐  ┌───────────────┐        |
| │ ████████      │  │ ████████      │  │ ████████      │        |
| │ ████████      │  │ ████████      │  │ ████████      │        |
| │               │  │               │  │               │        |
| │   ████ ████   │  │   ████ ████   │  │   ████ ████   │        |
| └───────────────┘  └───────────────┘  └───────────────┘        |
|                                                                  |
|  Loading moderation analytics...                                 |
|                                                                  |
| ┌────────────────────────────────────────────────────────────┐  |
| │  RECENT MODERATION ACTIVITY                                │  |
| │                                                            │  |
| │  ████████████████████████████████████                     │  |
| │  ████████████████████████████████████████                 │  |
| │  ████████████████████████████████████                     │  |
| └────────────────────────────────────────────────────────────┘  |
+------------------------------------------------------------------+
```

**High Alert State (Many Pending Items):**
```
+------------------------------------------------------------------+
|  Admin: Moderation Dashboard & Analytics                         |
+------------------------------------------------------------------+
|                                                                  |
|  ┌──────────────────────────────────────────────────────────┐  |
|  │ ⚠ HIGH MODERATION BACKLOG                                │  |
|  │                                                            │  |
|  │ 128 items pending review (average wait time: 6.2 hours)  │  |
|  │                                                            │  |
|  │ Recommendation: Assign additional moderators or review    │  |
|  │ moderation workflow efficiency.                            │  |
|  │                                                            │  |
|  │ [Assign Moderators] [View Queue] [Dismiss]                │  |
|  └──────────────────────────────────────────────────────────┘  |
|                                                                  |
|  MODERATION QUEUE OVERVIEW                                       |
|                                                                  |
| ┌───────────────┐  ┌───────────────┐  ┌───────────────┐        |
| │ Pending       │  │ Flagged       │  │ Avg Review    │        |
| │ Approval      │  │ Content       │  │ Time          │        |
| │               │  │               │  │               │        |
| │  128 items    │  │   45 items    │  │   6.2 hours   │        |
| │  ⚠ HIGH      │  │   ⚠ HIGH     │  │   ⚠ SLOW     │        |
| └───────────────┘  └───────────────┘  └───────────────┘        |
+------------------------------------------------------------------+
```

**Export Success State:**
```
+------------------------------------------------------------------+
|                    ✓ EXPORT SUCCESSFUL                           |
+------------------------------------------------------------------+
|                                                                  |
|  Moderation log exported successfully.                           |
|                                                                  |
|  File: moderation_log_2024-12-11.csv                            |
|  Records: 2,458 entries                                          |
|  Date Range: Last 30 days                                        |
|                                                                  |
|                     [Download Now]  [Close]                      |
|                                                                  |
+------------------------------------------------------------------+
```

### Navigation Flow

- **Entry Points:**
  - Admin dashboard → "Moderation Analytics" link
  - Direct URL: `/admin/moderation` or `/admin/analytics/moderation`
  - Alert notification → "High moderation backlog detected" → Links to dashboard
  - Main navigation → "Admin" menu → "Moderation" submenu

- **Exit Points:**
  - "View Queue" button → Links to `/teacher/moderation` (moderation queue)
  - "View Flags" button → Links to flagged content queue
  - Moderator name links → Links to moderator profile or actions
  - Export buttons → Downloads CSV files
  - Back to main admin dashboard

- **Related Screens:**
  - Story 7.5: Teacher Q&A Moderation Interface (moderation queue)
  - Story 7.6: Student Content Flagging (source of flagged items)
  - Story 9.6: Admin Platform-Wide Analytics (platform overview)
  - Story 2.10: Admin User Management (moderator assignment)

### Accessibility Notes

- All metric cards have descriptive `aria-label` attributes (e.g., "Pending approval: 42 items")
- Charts have text alternatives and data tables for screen readers
- Filter dropdowns properly labeled with `aria-label`
- Status indicators use both color and text/icons (not color alone)
- Tables have proper heading markup (`<th>` with `scope` attributes)
- Sortable columns announce sort direction to screen readers
- Export buttons have clear descriptions ("Export moderation log as CSV")
- Alert notices use `role="alert"` for immediate screen reader announcement
- High contrast mode support for all charts and data visualizations
- Keyboard navigation: Tab through controls, Enter to activate, Arrow keys for charts
- Loading states announce progress to screen readers
- All data tables are responsive and maintain semantic structure on mobile
- Focus indicators clearly visible on all interactive elements
- Chart tooltips keyboard accessible with Escape to close

---
