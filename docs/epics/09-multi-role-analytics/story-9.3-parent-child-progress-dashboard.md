# Story 9.3: Parent Child Progress Dashboard

**Epic:** Epic 9 - Multi-Role Analytics & Reporting

As a **parent**,
I want **to monitor my child's learning activity and progress**,
So that **I can support their learning journey and celebrate their achievements**.

**Acceptance Criteria:**

**Given** I am logged in as a parent with linked child accounts
**When** I navigate to `/parent/children` or `/parent/children/{child_id}/analytics`
**Then** I see:

**Section 1: Child Selector (if multiple children)**
- Dropdown or tabs to switch between children
- Each child shown with name and avatar

**Section 2: Overview Metrics**
- Courses enrolled
- Courses completed
- Certificates earned
- Current Dreyfus stage
- Last activity date (e.g., "Active 2 hours ago")

**Section 3: Recent Activity Summary (FR73, FR74)**
- Last 7 days of activity:
  - Courses accessed
  - Modules completed
  - Assessments taken (with scores if passed)
- Activity presented as timeline or simple list

**Section 4: Progress Visualization (UXR41)**
- Course completion progress bars for each enrolled course
- Each bar shows: Course title, progress percentage, "View Details" link

**Section 5: Certificates Earned**
- Grid of certificates with thumbnails
- "View" and "Download" buttons (same as Story 6.6)

**Section 6: Parent Guidance Tips (FR109)**
- Non-interactive suggestions based on child's progress:
  - If child hasn't logged in for 7+ days: "💡 Encourage {child_name} to continue their learning journey!"
  - If child failed an assessment: "💡 {child_name} might benefit from reviewing the material before retrying."
  - If child earned a certificate: "🎉 Celebrate {child_name}'s achievement! Recognition boosts motivation."
  - If child is progressing well: "✅ {child_name} is doing great! Keep supporting their curiosity."

**When** I click "View Details" on a course
**Then** I see detailed module-level progress:
- List of modules with completion status (✓ Complete / ⏳ In Progress / 🔒 Locked)
- Module titles (no access to module content - age-appropriate restriction per FR96)
- Completion dates

**And** Parent dashboard does NOT show:
- Full assessment questions or answers (FR96 - age-appropriate access restriction)
- Q&A content details (only activity count shown)
- Granular learning session data (respects child privacy)

**And** Notifications for significant activities (FR106):
- Parent receives in-app notification when:
  - Child completes a course
  - Child earns a certificate
  - Child advances to new Dreyfus stage
- Notification setting: Parent can enable/disable activity notifications in settings

**And** React Query polls child analytics every 60 seconds (AR37)

## UI Wireframe

```
+------------------------------------------------------------------+
|  MY CHILDREN'S PROGRESS                                          |
+------------------------------------------------------------------+
|                                                                  |
|  Select Child: [Sarah Chen v] [Emma Chen] [Michael Chen]        |
|                                                                  |
+==================================================================+
|                                                                  |
|  OVERVIEW - Sarah Chen                                           |
|                                                                  |
| +-------------+ +-------------+ +-------------+ +---------------+|
| | Courses     | | Courses     | | Certificates| | Dreyfus      ||
| | Enrolled    | | Completed   | | Earned      | | Stage        ||
| |             | |             | |             | |              ||
| |      4      | |      2      | |      1      | | Intermediate ||
| +-------------+ +-------------+ +-------------+ +---------------+|
|                                                                  |
|  Last Activity: Active 2 hours ago                               |
|                                                                  |
+==================================================================+
|                                                                  |
|  RECENT ACTIVITY (Last 7 Days)                                   |
|                                                                  |
|  Wednesday, Dec 11                                               |
|  • Completed Module: Neural Networks Overview                   |
|  • Passed Assessment: ML Basics Quiz (Score: 85%)               |
|                                                                  |
|  Monday, Dec 9                                                   |
|  • Started Course: Data Science 101                             |
|  • Completed Module: Introduction to Data                       |
|                                                                  |
|  Friday, Dec 6                                                   |
|  • Earned Certificate: AI Fundamentals                          |
|  • Completed Module: Ethics in AI                               |
|                                                                  |
+==================================================================+
|                                                                  |
|  COURSE PROGRESS                                                 |
|                                                                  |
| +--------------------------------------------------------------+ |
| | AI Fundamentals                                              | |
| | +--------------------------------------------------------+ | | |
| | |████████████████████████████████████████████████████100%| | |
| | +--------------------------------------------------------+ | | |
| | Completed: 8/8 modules • Certificate earned              | | |
| | [View Details]                                           | | |
| +--------------------------------------------------------------+ |
|                                                                  |
| +--------------------------------------------------------------+ |
| | Machine Learning Basics                                      | |
| | +--------------------------------------------------------+ | | |
| | |██████████████████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░65%| | |
| | +--------------------------------------------------------+ | | |
| | Completed: 5/8 modules • Last accessed 2 hours ago       | | |
| | [View Details]                                           | | |
| +--------------------------------------------------------------+ |
|                                                                  |
| +--------------------------------------------------------------+ |
| | Data Science 101                                             | |
| | +--------------------------------------------------------+ | | |
| | |████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░20%| | |
| | +--------------------------------------------------------+ | | |
| | Completed: 2/10 modules • Last accessed 2 days ago       | | |
| | [View Details]                                           | | |
| +--------------------------------------------------------------+ |
|                                                                  |
+==================================================================+
|                                                                  |
|  CERTIFICATES EARNED                                             |
|                                                                  |
| +---------------------------+                                    |
| | AI Fundamentals           |                                    |
| | [Certificate Badge]       |                                    |
| |                           |                                    |
| | Earned: Dec 6, 2024       |                                    |
| | [View] [Download]         |                                    |
| +---------------------------+                                    |
|                                                                  |
+==================================================================+
|                                                                  |
|  PARENT GUIDANCE TIPS                                            |
|                                                                  |
|  🎉 Celebrate Sarah's achievement!                               |
|     Sarah just earned the AI Fundamentals certificate.          |
|     Recognition boosts motivation and reinforces learning.      |
|                                                                  |
|  ✅ Sarah is doing great!                                        |
|     Sarah has been consistently active and making excellent     |
|     progress. Keep supporting their curiosity and passion.      |
|                                                                  |
+------------------------------------------------------------------+
```

**Key UI Elements:**
- Child selector at top (tabs or dropdown for multiple children)
- Overview section with 4 metric cards:
  - Courses Enrolled count
  - Courses Completed count
  - Certificates Earned count
  - Current Dreyfus Stage badge
  - Last activity timestamp
- Recent Activity timeline (last 7 days):
  - Grouped by date
  - Activity descriptions (courses, modules, assessments, certificates)
  - Assessment scores when passed
  - No access to full assessment content (FR96)
- Course Progress section with cards showing:
  - Course title
  - Visual progress bar with percentage
  - Modules completed count (e.g., "5/8 modules")
  - Last accessed timestamp or completion status
  - "View Details" link for module-level breakdown
- Certificates Earned section:
  - Certificate cards with badge visual
  - Earned date
  - View and Download buttons
- Parent Guidance Tips section:
  - Contextual suggestions based on child's activity
  - Supportive messaging (celebrate achievements, encourage consistency)
  - Non-intrusive, educational guidance
  - Icons for different tip types
- Auto-refresh every 60 seconds
- Privacy-respecting (no Q&A content details, no full assessment views)
- Mobile-responsive layout
- Warm, family-friendly color palette

### Mobile Layout (375px)

```
+----------------------------------+
| My Children's Progress           |
+----------------------------------+
| Child: [Sarah Chen v]            |
+----------------------------------+
| Enrolled: 4  Completed: 2        |
| Certificates: 1                  |
| Stage: 🌿 Intermediate           |
| Last active: 2 hours ago         |
+==================================+
| RECENT ACTIVITY (Last 7 Days)    |
|                                  |
| Wed, Dec 11                      |
| • Completed Module: Neural Nets  |
| • Passed Assessment: 85%         |
|                                  |
| Mon, Dec 9                       |
| • Started Course: Data Sci 101   |
|                                  |
| [View All Activity]              |
+==================================+
| COURSE PROGRESS                  |
|                                  |
| AI Fundamentals                  |
| ████████████████████████100%     |
| 8/8 modules • Certificate earned |
| [View Details]                   |
|                                  |
| Machine Learning Basics          |
| ██████████████░░░░░░░░░░65%      |
| 5/8 modules • Last: 2h ago       |
| [View Details]                   |
+==================================+
| PARENT GUIDANCE TIPS             |
|                                  |
| 🎉 Celebrate Sarah's achievement!|
| Sarah just earned AI Fundamentals|
| certificate. Recognition boosts  |
| motivation!                      |
+----------------------------------+
```

### Component Mapping (shadcn/ui)

- **Container:** `<div className="container mx-auto p-4">`
- **Child Selector:** `<Select>` with `<SelectTrigger>` (tabs on desktop)
- **Metric Cards:** `<Card className="grid grid-cols-2">`
- **Last Activity Badge:** `<Badge variant="secondary">` with relative time
- **Activity Timeline:** `<div className="space-y-3">` with date grouping
- **Course Progress Cards:** `<Card>` with `<Progress>` component
- **Progress Bar:** `<Progress value={65} className="h-3">`
- **View Details Button:** `<Button variant="outline" size="sm">`
- **Certificate Badge:** `<Badge variant="success">` with trophy icon
- **Guidance Tips:** `<Alert>` component with icon variants

### State Variants

**No Children Linked:**
```
+------------------------------------------------------------------+
|  MY CHILDREN'S PROGRESS                                          |
+------------------------------------------------------------------+
|                                                                  |
|                         👨‍👩‍👧‍👦                                       |
|                                                                  |
|              No children linked to your account                  |
|                                                                  |
|    Link your child's account to monitor their learning journey. |
|                                                                  |
|                   [Link Child Account]                           |
|                                                                  |
+------------------------------------------------------------------+
```

**Child Inactive (7+ days):**
```
+------------------------------------------------------------------+
|  MY CHILDREN'S PROGRESS - Sarah Chen                             |
+------------------------------------------------------------------+
|  +-------------+ +-------------+ +-------------+ +---------------+|
|  | Enrolled: 4 | | Completed:2 | | Certs: 1    | | Intermediate ||
|  +-------------+ +-------------+ +-------------+ +---------------+|
|  Last Activity: ⚠️ 8 days ago                                    |
+------------------------------------------------------------------+
|                                                                  |
|  RECENT ACTIVITY (Last 7 Days)                                   |
|                                                                  |
|                         📅                                       |
|                                                                  |
|              No recent activity                                  |
|                                                                  |
+==================================================================+
|                                                                  |
|  PARENT GUIDANCE TIPS                                            |
|                                                                  |
|  💡 Encourage Sarah to continue their learning journey!          |
|     It's been 8 days since Sarah last logged in. A gentle       |
|     reminder might help them stay on track.                     |
|                                                                  |
+------------------------------------------------------------------+
```

**Loading State:**
```
+------------------------------------------------------------------+
|  MY CHILDREN'S PROGRESS - Loading...                             |
+------------------------------------------------------------------+
|  +-------------+ +-------------+ +-------------+ +---------------+|
|  | ░░░░░░░░░░  | | ░░░░░░░░░░  | | ░░░░░░░░░░  | | ░░░░░░░░░░  ||
|  +-------------+ +-------------+ +-------------+ +---------------+|
|                                                                  |
|  ████████████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░           |
|  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░           |
+------------------------------------------------------------------+
```

### Navigation Flow

- **Entry Points:**
  - Parent login → Dashboard (landing page)
  - Top navigation → "My Children" link
  - Notification → "View child's progress" link

- **Exit Points:**
  - "View Details" on course → Module-level progress breakdown
  - Child selector → Switch to different child
  - Certificate card → Story 6.6 (Parent Certificate Access)
  - "Link Child Account" → Account linking flow

- **Related Screens:**
  - Story 7.7: Parent Q&A Activity Summary
  - Story 6.6: Parent/Professional Certificate Access
  - Story 9.9: Notification Settings (parent preferences)

### Accessibility Notes

- Child selector has `aria-label="Select child to view progress"`
- Metric cards have descriptive `aria-label` attributes
- Activity timeline uses semantic `<time>` elements with datetime attributes
- Progress bars have `aria-valuenow`, `aria-valuemin`, `aria-valuemax`
- "At Risk" indicators have `role="alert"` for immediate notification
- Guidance tips use `<Alert>` with appropriate `role="status"`
- Course detail links have descriptive labels (not just "View")
- Privacy-respecting: No sensitive assessment content shown
- Last activity announced as "Last active 2 hours ago"
- Auto-refresh announced to screen readers with aria-live

---
