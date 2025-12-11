# Story 7.7: Parent Q&A Activity Summary (FR61)

**Epic:** Epic 7 - Course-Level Q&A & Peer Learning

As a **parent**,
I want **to see my child's Q&A activity summary without viewing full content**,
So that **I can monitor participation while respecting age-appropriate boundaries**.

**Acceptance Criteria:**

**Given** I am logged in as a parent with linked child accounts
**When** I navigate to `/parent/children/{child_id}/activity`
**Then** I see a "Q&A Activity" section with:
- Total questions posted: {count}
- Total replies posted: {count}
- Helpful replies received: {count} (number of replies marked helpful)
- Last activity date: {date}

**And** Activity timeline shows:
- "{child_name} posted a question in {course_title}" ({relative_time} ago)
- "{child_name} replied to a question in {course_title}" ({relative_time} ago)
- "{child_name}'s reply was marked helpful in {course_title}" ({relative_time} ago)

**And** Parent does NOT see:
- Full question/reply text (FR61, FR96 - age-appropriate restriction)
- Other students' names or content
- Flagged or rejected content details

**And** If child's content is flagged/rejected:
- Parent sees notification: "One of {child_name}'s questions was removed by a moderator. Reason: {high-level_reason}."
- High-level reason only: "Inappropriate language" (not specific profanity details)

**And** Privacy considerations:
- Parent can see only their own child's activity (not other students)
- Activity summary is non-intrusive (respects child's learning autonomy)

## UI Wireframe

```
+------------------------------------------------------------------+
|  MY CHILDREN'S PROGRESS > Sarah Chen                             |
+------------------------------------------------------------------+
| [Overview] [Q&A Activity] [Course Progress] [Certificates]      |
+------------------------------------------------------------------+
|                                                                  |
|  Q&A ACTIVITY SUMMARY                                            |
|                                                                  |
| +--------------------------------------------------------------+ |
| | Activity Metrics                                             | |
| |                                                              | |
| | +------------------+ +------------------+ +-----------------+| |
| | | Questions Posted | | Replies Posted   | | Helpful Replies|| |
| | |        8         | |        24        | |       12       || |
| | +------------------+ +------------------+ +-----------------+| |
| |                                                              | |
| | Last Activity: 2 hours ago                                  | |
| +--------------------------------------------------------------+ |
|                                                                  |
| +--------------------------------------------------------------+ |
| | Recent Q&A Activity                                          | |
| |                                                              | |
| | Wednesday, Dec 11                                            | |
| | • Posted a question in AI Fundamentals (2 hours ago)        | |
| | • Replied to a question in ML Basics (3 hours ago)          | |
| |                                                              | |
| | Tuesday, Dec 10                                              | |
| | • Reply marked helpful in Neural Networks (1 day ago)       | |
| | • Posted a question in Data Science 101 (1 day ago)         | |
| |                                                              | |
| | Monday, Dec 9                                                | |
| | • Replied to a question in AI Fundamentals (2 days ago)     | |
| | • Posted a question in Ethics in AI (2 days ago)            | |
| +--------------------------------------------------------------+ |
|                                                                  |
| +--------------------------------------------------------------+ |
| | Moderation Notices                                           | |
| |                                                              | |
| | ⚠ One of Sarah's questions was removed by a moderator      | |
| |   Reason: Off-topic                                          | |
| |   Date: Dec 8, 2024                                          | |
| |                                                              | |
| | ℹ This is normal - moderators ensure all content stays     | |
| |   on-topic and helpful for learning.                         | |
| +--------------------------------------------------------------+ |
|                                                                  |
+------------------------------------------------------------------+
```

**Key UI Elements:**
- Tab navigation for child's activity sections
- Q&A Activity Summary section with:
  - Three metric cards showing counts (Questions Posted, Replies Posted, Helpful Replies)
  - Last activity timestamp
- Recent Q&A Activity timeline showing:
  - Date groupings
  - Activity descriptions (posted question, replied to question, marked helpful)
  - Course context
  - Relative timestamps
  - NO access to full question/reply text (privacy-respecting per FR61)
- Moderation Notices section showing:
  - High-level removal reasons (not detailed content)
  - Date of moderation action
  - Educational context for parent
- Clean, non-intrusive design respecting child autonomy
- Mobile-responsive layout

### Mobile Layout (375px)

```
+----------------------------------+
|  Sarah Chen > Q&A Activity      |
+----------------------------------+
| [Overview] [Q&A] [Progress]     |
+----------------------------------+
|                                  |
| Q&A ACTIVITY SUMMARY             |
|                                  |
| +------------------------------+ |
| | Questions Posted             | |
| |         8                    | |
| +------------------------------+ |
|                                  |
| +------------------------------+ |
| | Replies Posted               | |
| |        24                    | |
| +------------------------------+ |
|                                  |
| +------------------------------+ |
| | Helpful Replies              | |
| |        12                    | |
| +------------------------------+ |
|                                  |
| Last Activity: 2 hours ago       |
|                                  |
| RECENT ACTIVITY                  |
|                                  |
| Wednesday, Dec 11                |
| • Posted a question in AI        |
|   Fundamentals (2h ago)          |
| • Replied to a question in       |
|   ML Basics (3h ago)             |
|                                  |
| Tuesday, Dec 10                  |
| • Reply marked helpful in        |
|   Neural Networks (1d ago)       |
| • Posted a question in Data      |
|   Science 101 (1d ago)           |
|                                  |
| [View More Activity]             |
|                                  |
+----------------------------------+
```

### Component Mapping (shadcn/ui)

- **Tab Navigation:** `<Tabs>` with `<TabsList>` and `<TabsTrigger>`
- **Metric Cards:** `<Card>` with `<CardHeader>` and `<CardContent>`
- **Metric Value:** Custom styled div with large text
- **Last Activity Timestamp:** `<span className="text-sm text-muted-foreground">`
- **Activity Timeline:** `<Card>` with custom timeline styling
- **Date Grouping:** `<h3 className="font-semibold">`
- **Activity Item:** Custom `<li>` with bullet points
- **Moderation Notice Card:** `<Alert variant="warning">` with `<AlertTitle>` and `<AlertDescription>`
- **View More Button:** `<Button variant="outline">`

### State Variants

**Empty State (No Q&A Activity):**
```
+------------------------------------------------------------------+
|  MY CHILDREN'S PROGRESS > Sarah Chen                             |
+------------------------------------------------------------------+
| [Overview] [Q&A Activity] [Course Progress] [Certificates]      |
+------------------------------------------------------------------+
|                                                                  |
|  Q&A ACTIVITY SUMMARY                                            |
|                                                                  |
| +--------------------------------------------------------------+ |
| | Activity Metrics                                             | |
| |                                                              | |
| | +------------------+ +------------------+ +-----------------+| |
| | | Questions Posted | | Replies Posted   | | Helpful Replies|| |
| | |        0         | |        0         | |       0        || |
| | +------------------+ +------------------+ +-----------------+| |
| +--------------------------------------------------------------+ |
|                                                                  |
|                                                                  |
|                  [No Q&A activity yet]                           |
|                                                                  |
|  Sarah hasn't participated in course Q&A discussions yet.       |
|  Encourage them to ask questions and help peers!                |
|                                                                  |
+------------------------------------------------------------------+
```

**Loading State:**
```
+------------------------------------------------------------------+
|  MY CHILDREN'S PROGRESS > Sarah Chen                             |
+------------------------------------------------------------------+
| [Overview] [Q&A Activity] [Course Progress] [Certificates]      |
+------------------------------------------------------------------+
|                                                                  |
|  Q&A ACTIVITY SUMMARY                                            |
|                                                                  |
| +--------------------------------------------------------------+ |
| | Activity Metrics                                             | |
| |                                                              | |
| | +------------------+ +------------------+ +-----------------+| |
| | | ████████████████ | | ████████████████ | | ███████████████|| |
| | |      ████        | |      ████        | |      ████      || |
| | +------------------+ +------------------+ +-----------------+| |
| +--------------------------------------------------------------+ |
|                                                                  |
| +--------------------------------------------------------------+ |
| | ████████████████████████████                                 | |
| | ████████████████████████████████████                        | |
| | ████████████████████████████                                 | |
| +--------------------------------------------------------------+ |
|                                                                  |
|  Loading Q&A activity...                                         |
+------------------------------------------------------------------+
```

**Moderation Notice State:**
```
+------------------------------------------------------------------+
|  MY CHILDREN'S PROGRESS > Sarah Chen                             |
+------------------------------------------------------------------+
|                                                                  |
| +--------------------------------------------------------------+ |
| | ⚠ MODERATION NOTICE                                         | |
| |                                                              | |
| | One of Sarah's questions was removed by a moderator.        | |
| |                                                              | |
| | Reason: Inappropriate language                               | |
| | Date: December 8, 2024                                       | |
| |                                                              | |
| | This is a learning opportunity. Content moderation helps    | |
| | maintain a safe, respectful environment for all students.   | |
| | Consider discussing appropriate online communication with   | |
| | Sarah.                                                       | |
| |                                                              | |
| | [Understood] [Contact Support]                               | |
| +--------------------------------------------------------------+ |
+------------------------------------------------------------------+
```

### Navigation Flow

- **Entry Points:**
  - Parent dashboard → Child profile → "Q&A Activity" tab
  - Direct URL: `/parent/children/{child_id}/activity?tab=qa`
  - Notification → "Your child posted a question" → Links to Q&A activity
  - Child progress overview → "View Q&A Activity" link

- **Exit Points:**
  - Tab navigation → Switch to Overview/Course Progress/Certificates
  - Back button → Returns to parent dashboard or child list
  - Child selector dropdown → Switch to another child's activity

- **Related Screens:**
  - Story 9.3: Parent Child Progress Dashboard (parent view of overview)
  - Story 7.2: Post Question Interface (where child posts questions)
  - Story 7.5: Teacher Q&A Moderation (moderation actions shown here)

### Accessibility Notes

- Tab navigation has proper `role="tablist"` and keyboard support
- Metric cards have descriptive labels for screen readers
- Activity timeline is properly structured with heading hierarchy
- Relative timestamps have `aria-label` with absolute dates (e.g., "2 hours ago, December 11, 2024, 2:30 PM")
- Moderation notices use `<Alert>` with `role="alert"` for important announcements
- Empty state provides clear, encouraging messaging
- Loading skeleton announces "Loading Q&A activity" to screen readers
- All interactive elements keyboard accessible
- Color is not the sole indicator (icons + text used)
- Focus states clearly visible on all interactive elements
- Activity descriptions concise and scannable for cognitive accessibility

---
