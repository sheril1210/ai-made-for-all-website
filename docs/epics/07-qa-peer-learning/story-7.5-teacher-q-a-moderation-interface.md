# Story 7.5: Teacher Q&A Moderation Interface

**Epic:** Epic 7 - Course-Level Q&A & Peer Learning

As a **teacher**,
I want **to moderate Q&A content (approve, reject, remove)**,
So that **I can ensure discussions are safe and on-topic**.

**Acceptance Criteria:**

**Given** I am logged in as a teacher
**When** I navigate to `/teacher/moderation` or the "Q&A Moderation" section
**Then** I see a moderation queue with tabs:
- **Pending Approval** (questions/replies with `status = 'pending_moderation'`)
- **Flagged Content** (questions/replies with `status = 'flagged'`)
- **All Approved**
- **All Rejected**

**Section: Pending Approval**
- Table with columns:
  - Content (question title or reply snippet, first 100 chars)
  - Type (Question / Reply)
  - Posted by (student name, age group)
  - Course
  - Posted date
  - Actions: "Approve" | "Reject" | "View Full"

**When** I click "View Full" on pending content
**Then** A modal opens showing:
- Full question/reply text
- Student name and age group
- Course and module context
- Actions: "Approve" | "Reject with Reason"

**When** I click "Approve"
**Then** Content status is updated to 'approved'
**And** Content becomes visible in Q&A section
**And** `moderation_log` entry created:
  - `action = 'approved'`
  - `moderator_id = current_user_id`
  - `content_type`, `content_id`
**And** Student receives notification: "Your question/reply has been approved and is now visible."

**When** I click "Reject"
**Then** A modal appears asking for rejection reason:
  - Dropdown: "Off-topic / Inappropriate language / Spam / Duplicate / Other"
  - Optional text field: "Additional details for student"
- "Confirm Reject" button

**When** I confirm rejection
**Then** Content status is updated to 'rejected'
**And** `moderation_reason` is saved
**And** `moderation_log` entry created: `action = 'rejected'`
**And** Student receives notification: "Your question/reply was not approved. Reason: {reason}"

**Section: Flagged Content**
- Shows questions/replies that users flagged (from `qa_flags` table)
- Each item shows:
  - Content snippet
  - Number of flags: "{count} users flagged this"
  - Flag reasons (aggregate): "3 spam, 1 inappropriate"
- Actions: "Approve (Dismiss Flags)" | "Remove Content"

**When** I click "Approve (Dismiss Flags)"
**Then** Content status remains 'approved'
**And** All related `qa_flags` records are marked `status = 'reviewed_approved'`
**And** `moderation_log` entry: `action = 'approved'`

**When** I click "Remove Content"
**Then** Confirmation modal: "Are you sure? This will hide the content."
**When** I confirm removal
**Then** Content status is updated to 'rejected' (or soft deleted)
**And** All related `qa_flags` marked `status = 'reviewed_removed'`
**And** `moderation_log` entry: `action = 'removed'`
**And** Content author receives notification: "Your content was removed due to community flags."

**And** Bulk actions:
- Checkbox selection for multiple items
- "Approve Selected" | "Reject Selected" buttons

## UI Wireframe

```
+------------------------------------------------------------------+
|  Q&A MODERATION DASHBOARD                                        |
+------------------------------------------------------------------+
|  [Pending Approval] [Flagged Content] [All Approved] [Rejected] |
+------------------------------------------------------------------+
|                                                                  |
|  Pending Approval (12 items)                                    |
|                                                                  |
|  [☐] Approve Selected    [Reject Selected]                      |
|                                                                  |
| +--------------------------------------------------------------+ |
| | [☐] QUESTION | How do I fix this error in my code?          | |
| |                                                              | |
| | Posted by: Sarah Chen (Age 14) • Course: AI Fundamentals    | |
| | Posted: 10 minutes ago                                       | |
| |                                                              | |
| | Preview: I'm getting an error when trying to train my       | |
| | neural network model. The error says "dimension mismatch"   | |
| | and I don't know...                                          | |
| |                                                              | |
| | [View Full] [Approve] [Reject]                              | |
| +--------------------------------------------------------------+ |
|                                                                  |
| +--------------------------------------------------------------+ |
| | [☐] REPLY | Re: Best practices for training models?          | |
| |                                                              | |
| | Posted by: Mike Johnson (Age 16) • Course: ML Basics        | |
| | Posted: 25 minutes ago                                       | |
| |                                                              | |
| | Preview: You should definitely try using a larger batch     | |
| | size and lowering the learning rate. That worked for me...  | |
| |                                                              | |
| | [View Full] [Approve] [Reject]                              | |
| +--------------------------------------------------------------+ |
|                                                                  |
| +--------------------------------------------------------------+ |
| | [☐] QUESTION | What are embeddings?                          | |
| |                                                              | |
| | Posted by: Alex Kim (Age 13) • Course: NLP Fundamentals     | |
| | Posted: 1 hour ago                                           | |
| |                                                              | |
| | Preview: I keep hearing about embeddings in the lessons but | |
| | I don't understand what they are. Can someone explain...    | |
| |                                                              | |
| | [View Full] [Approve] [Reject]                              | |
| +--------------------------------------------------------------+ |
|                                                                  |
|                              [Load More]                         |
+------------------------------------------------------------------+
```

**Key UI Elements:**
- Tab navigation (Pending Approval, Flagged Content, All Approved, Rejected)
- Item count badge on active tab
- Bulk action toolbar with checkboxes:
  - Select all checkbox
  - Approve Selected button
  - Reject Selected button
- Moderation queue table with cards showing:
  - Checkbox for bulk selection
  - Content type badge (Question/Reply)
  - Content title or first line
  - Author name and age group
  - Course context
  - Posted timestamp
  - Preview of content (truncated to 100 chars)
  - Action buttons: View Full, Approve, Reject
- "View Full" opens modal with complete content and moderation form
- Flagged Content tab shows flag count and reasons
- Responsive design for mobile moderation

### Mobile Layout (375px)

```
+----------------------------------+
|  Q&A MODERATION          [Menu] |
+----------------------------------+
| [Pending(12)] [Flagged(3)]      |
+----------------------------------+
|                                  |
| [☐] Approve(0) [Reject(0)]      |
|                                  |
| +------------------------------+ |
| | [☐] QUESTION                 | |
| |                              | |
| | How do I fix this error?     | |
| |                              | |
| | Sarah Chen (Age 14)          | |
| | AI Fundamentals • 10m ago    | |
| |                              | |
| | I'm getting an error when    | |
| | trying to train my neural... | |
| |                              | |
| | [View] [Approve] [Reject]    | |
| +------------------------------+ |
|                                  |
| +------------------------------+ |
| | [☐] REPLY                    | |
| |                              | |
| | Re: Best practices for...    | |
| |                              | |
| | Mike Johnson (Age 16)        | |
| | ML Basics • 25m ago          | |
| |                              | |
| | You should try using a       | |
| | larger batch size and...     | |
| |                              | |
| | [View] [Approve] [Reject]    | |
| +------------------------------+ |
|                                  |
|          [Load More]             |
+----------------------------------+
```

### Component Mapping (shadcn/ui)

- **Tab Navigation:** `<Tabs>` with `<TabsList>` and `<TabsTrigger>`
- **Item Count Badge:** `<Badge variant="secondary">`
- **Bulk Action Toolbar:** Custom div with `<Checkbox>` and `<Button>`
- **Select All Checkbox:** `<Checkbox>`
- **Approve/Reject Buttons:** `<Button variant="default">` and `<Button variant="destructive">`
- **Moderation Cards:** `<Card>` with `<CardHeader>` and `<CardContent>`
- **Content Type Badge:** `<Badge variant="outline">`
- **Checkbox:** `<Checkbox>` for bulk selection
- **Action Buttons:** `<Button variant="outline" size="sm">`
- **View Full Modal:** `<Dialog>` with `<DialogContent>`
- **Rejection Reason Dropdown:** `<Select>` with `<SelectTrigger>` and `<SelectContent>`
- **Load More Button:** `<Button variant="ghost">`

### State Variants

**Empty State (No Pending Items):**
```
+------------------------------------------------------------------+
|  Q&A MODERATION DASHBOARD                                        |
+------------------------------------------------------------------+
|  [Pending Approval] [Flagged Content] [All Approved] [Rejected] |
+------------------------------------------------------------------+
|                                                                  |
|  Pending Approval (0 items)                                     |
|                                                                  |
|                                                                  |
|                    [No items pending approval]                   |
|                                                                  |
|                   All content has been reviewed!                 |
|                                                                  |
|          [View Approved Content] [View Flagged Content]         |
|                                                                  |
+------------------------------------------------------------------+
```

**Loading State:**
```
+------------------------------------------------------------------+
|  Q&A MODERATION DASHBOARD                                        |
+------------------------------------------------------------------+
|  [Pending Approval] [Flagged Content] [All Approved] [Rejected] |
+------------------------------------------------------------------+
|                                                                  |
|  Pending Approval (...)                                         |
|                                                                  |
| +--------------------------------------------------------------+ |
| | [☐] ████████                                                 | |
| |                                                              | |
| | ████████████ (███ ██) • ████ • ████████                     | |
| | ████████ ████                                                | |
| |                                                              | |
| | ████████: ████████████████████████████████████████          | |
| |                                                              | |
| | [████] [████████] [██████]                                  | |
| +--------------------------------------------------------------+ |
|                                                                  |
| +--------------------------------------------------------------+ |
| | [☐] ████████                                                 | |
| |                                                              | |
| | ████████████ (███ ██) • ████ • ████████                     | |
| +--------------------------------------------------------------+ |
|                                                                  |
|  Loading moderation queue...                                     |
+------------------------------------------------------------------+
```

**Approval Success Modal:**
```
+------------------------------------------------------------------+
|                    CONTENT APPROVED                              |
+------------------------------------------------------------------+
|                                                                  |
|                            ✓                                     |
|                                                                  |
|               Question successfully approved!                    |
|                                                                  |
|  The student has been notified that their content is now        |
|  visible in the Q&A section.                                    |
|                                                                  |
|                        [Close]  [View Next]                      |
|                                                                  |
+------------------------------------------------------------------+
```

**Rejection Reason Modal:**
```
+------------------------------------------------------------------+
|                    REJECT CONTENT                                |
+------------------------------------------------------------------+
|                                                                  |
|  Why are you rejecting this content?                            |
|                                                                  |
| +--------------------------------------------------------------+ |
| | Reason (required) *                                          | |
| | +----------------------------------------------------------+ | |
| | | [Select reason                                        v] | | |
| | +----------------------------------------------------------+ | |
| |                                                              | |
| | Options:                                                     | |
| | - Off-topic                                                  | |
| | - Inappropriate language                                     | |
| | - Spam                                                       | |
| | - Duplicate                                                  | |
| | - Other                                                      | |
| +--------------------------------------------------------------+ |
|                                                                  |
| +--------------------------------------------------------------+ |
| | Additional Details (optional)                                | |
| | +----------------------------------------------------------+ | |
| | | Provide context for the student...                       | |
| | |                                                          | |
| | +----------------------------------------------------------+ | |
| +--------------------------------------------------------------+ |
|                                                                  |
|                                [Cancel]  [Confirm Rejection]    |
|                                                                  |
+------------------------------------------------------------------+
```

### Navigation Flow

- **Entry Points:**
  - Teacher dashboard → "Q&A Moderation" widget or link
  - Direct URL: `/teacher/moderation`
  - Notification → "New question requires review" → Links to moderation queue
  - Main navigation → "Moderation" menu item

- **Exit Points:**
  - After approval → Returns to moderation queue with success message
  - After rejection → Returns to moderation queue
  - Close/Cancel → Returns to teacher dashboard
  - Tab navigation → Switches between Pending/Flagged/Approved/Rejected views

- **Related Screens:**
  - Story 7.2: Post Question Interface (where questions originate)
  - Story 7.6: Student Content Flagging (source of flagged content)
  - Story 7.8: Admin Moderation Dashboard (admin-level oversight)
  - Story 8.9: Teacher Dashboard (entry point)

### Accessibility Notes

- Tabs have proper `role="tablist"` and `aria-selected` states
- Each moderation card has descriptive `aria-label` (e.g., "Question by Sarah Chen, posted 10 minutes ago")
- Checkboxes have labels (hidden visually but present for screen readers)
- Bulk action buttons disabled when no items selected
- Modal dialogs trap focus and have proper ARIA labels
- Action buttons have descriptive text (not just icons)
- Keyboard shortcuts: Tab to navigate, Space to select checkboxes, Enter to open modals
- Status badges use both color and text (not color alone)
- Loading skeleton screens announce "Loading moderation queue" to screen readers
- Success/error messages have `role="alert"` for immediate announcement
- All form fields in rejection modal properly labeled with `aria-required`

---
