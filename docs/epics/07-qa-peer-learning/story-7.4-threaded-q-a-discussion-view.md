# Story 7.4: Threaded Q&A Discussion View

**Epic:** Epic 7 - Course-Level Q&A & Peer Learning

As a **student**,
I want **to view question threads with replies and vote on helpful answers**,
So that **I can learn from discussions and highlight useful responses**.

**Acceptance Criteria:**

**Given** I am viewing the Q&A list
**When** I click on a question title
**Then** I navigate to `/courses/{course_id}/qa/{question_id}`
**And** I see the full thread:

**Section 1: Question**
- Question title (large heading)
- Question body (full text, formatted)
- Posted by: {username} | {relative_time} ago (e.g., "2 hours ago")
- Module tag (if applicable): "Module 3: Neural Networks"
- Upvote button: "👍 {upvotes}"
- Status: ✓ Answered (if `is_answered = TRUE`)

**When** I click the upvote button on a question
**Then** Upvote is recorded:
  - Check if I already voted (query `qa_votes` table)
  - If not voted: Insert into `qa_votes`, call `increment_upvote()`
  - If already voted: Show message "You already upvoted this question"
  - Upvote count increments
  - Button state changes (filled icon, disabled)

**Section 2: Replies**
- Heading: "{reply_count} Replies"
- List of approved replies, sorted by:
  - Helpful replies first (`is_helpful = TRUE`)
  - Then by upvotes DESC
  - Then by created_at ASC (oldest first)

**Reply Display:**
- Reply body (full text, formatted)
- Posted by: {username} (with role badge if teacher: "👨‍🏫 Teacher")
- {relative_time} ago
- Upvote button: "👍 {upvotes}"
- "Mark as Helpful" button (only visible to question author or teacher)
- Badge: "✓ Helpful Answer" (if `is_helpful = TRUE`, green highlight)

**When** I click upvote on a reply
**Then** Same upvote logic as questions

**When** I (as question author) click "Mark as Helpful"
**Then** `qa_replies.is_helpful` is set to TRUE
**And** `qa_questions.is_answered` is set to TRUE (marks question as resolved)
**And** Reply gets green "✓ Helpful Answer" badge
**And** Success message: "Reply marked as helpful"

**When** A teacher marks a reply as helpful
**Then** Same behavior as above (teachers can mark any reply helpful)

**Section 3: Post Reply**
- Textarea: "Write your reply..."
- "Post Reply" button
- Character count: Max 2000 characters

**When** I type a reply and click "Post Reply"
**Then** Reply is created:
  - Sanitized for XSS (same as question body)
  - `status = 'pending_moderation'`
  - Success message: "Your reply has been submitted for review."
- Reply appears in "My Replies" section with "⏳ Pending Review" badge

**And** Age-appropriate filtering (FR60):
- Content is moderated before display
- Inappropriate language is blocked (profanity filter)

## UI Wireframe

```
+------------------------------------------------------------------+
|  < Back to Q&A                                                   |
+------------------------------------------------------------------+
|                                                                  |
|  How do neural networks learn from data?                 👍 12  |
|  Posted by JohnDoe • 2 hours ago • Module 3: Neural Networks    |
|  [✓ Answered]                                                    |
|                                                                  |
|  I understand the basic concept of neural networks but I'm       |
|  confused about how they actually learn from training data.      |
|  Can someone explain the backpropagation process in simple       |
|  terms?                                                          |
|                                                                  |
+==================================================================+
|                                                                  |
|  5 REPLIES                                                       |
|                                                                  |
|  +--------------------------------------------------------------+|
|  | ✓ HELPFUL ANSWER                                            ||
|  | Posted by DrSmith 👨‍🏫 Teacher • 1 hour ago          👍 8  ||
|  |                                                              ||
|  | Great question! Neural networks learn through a process     ||
|  | called backpropagation. Think of it like this: the network  ||
|  | makes a prediction, compares it to the correct answer, and  ||
|  | adjusts its internal weights to improve next time...        ||
|  |                                                              ||
|  | [Mark as Helpful]                                           ||
|  +--------------------------------------------------------------+|
|                                                                  |
|  +--------------------------------------------------------------+|
|  | Posted by JaneSmith • 45 minutes ago               👍 5    ||
|  |                                                              ||
|  | I found this helpful: imagine the network is learning to    ||
|  | recognize cats. Each time it gets one wrong, it tweaks the  ||
|  | "importance" of different features (ears, whiskers, etc.)   ||
|  |                                                              ||
|  | [Mark as Helpful]                                           ||
|  +--------------------------------------------------------------+|
|                                                                  |
|  +--------------------------------------------------------------+|
|  | Posted by AlexJ • 30 minutes ago                   👍 2    ||
|  |                                                              ||
|  | There's also a great video on this in Module 3 that breaks  ||
|  | down the math step by step.                                 ||
|  |                                                              ||
|  | [Mark as Helpful]                                           ||
|  +--------------------------------------------------------------+|
|                                                                  |
+==================================================================+
|                                                                  |
|  POST YOUR REPLY                                                 |
|  +--------------------------------------------------------------+|
|  | Write your reply...                                         ||
|  |                                                             ||
|  |                                                             ||
|  +--------------------------------------------------------------+|
|                                              350 / 2000 characters|
|                                                                  |
|                                             [Post Reply]         |
+------------------------------------------------------------------+
```

**Key UI Elements:**
- Back navigation to Q&A list
- Question header with:
  - Title (large, prominent)
  - Author, timestamp, module tag
  - Upvote button with count
  - Answered status badge
- Full question body
- Replies section with count
- Reply cards showing:
  - "Helpful Answer" badge for marked replies (green highlight)
  - Author with role badge (Teacher icon for teachers)
  - Timestamp and upvote count
  - Full reply text
  - "Mark as Helpful" button (visible to question author and teachers)
- Reply composition area with:
  - Text area with placeholder
  - Character counter
  - Post Reply button
- Threaded sorting: Helpful answers first, then by upvotes

### Mobile Layout (375px)

```
+----------------------------------+
| ← Q&A                            |
+----------------------------------+
| How do neural networks learn?   |
| JohnDoe • 2 hours ago   👍 12   |
| ✓ Answered                      |
|                                  |
| I understand the basic concept  |
| but I'm confused about how the  |
| learning process actually works.|
| Can someone explain?            |
|                                  |
+==================================+
|                                  |
| REPLIES (3)                      |
|                                  |
| +------------------------------+ |
| | ✓ Helpful Answer             | |
| | 👨‍🏫 Teacher Sarah • 1h 👍 8 | |
| |                              | |
| | Neural networks learn through| |
| | backpropagation. The network | |
| | makes a prediction, compares | |
| | it to the correct answer...  | |
| +------------------------------+ |
|                                  |
| +------------------------------+ |
| | JaneSmith • 45m       👍 5   | |
| |                              | |
| | I found this helpful...      | |
| |                              | |
| | [Mark as Helpful]            | |
| +------------------------------+ |
|                                  |
| POST YOUR REPLY                  |
| +------------------------------+ |
| | Write your reply...          | |
| |                              | |
| +------------------------------+ |
|                    350 / 2000    |
|                                  |
|           [Post Reply]           |
|                                  |
+----------------------------------+
```

### Component Mapping (shadcn/ui)

- **Back Button:** `<Button variant="ghost">` with `<ChevronLeft>` icon
- **Question Card:** `<Card>` with `<CardHeader>` and `<CardContent>`
- **Upvote Button:** `<Button variant="ghost" size="sm">` with thumb icon
- **Status Badge:** `<Badge variant="success">` for answered
- **Module Tag:** `<Badge variant="secondary">`
- **Reply Cards:** `<Card>` with conditional `className` for helpful answer
- **Helpful Badge:** `<Badge variant="default" className="bg-green-500">`
- **Teacher Icon:** `<GraduationCap>` icon from lucide-react
- **Mark Helpful Button:** `<Button variant="outline" size="sm">`
- **Reply Textarea:** `<Textarea maxLength={2000}>`
- **Post Reply Button:** `<Button variant="default">`

### State Variants

**No Replies State:**
```
+------------------------------------------------------------------+
|  ← Back to Q&A                                                   |
+------------------------------------------------------------------+
| How do neural networks learn from data?                          |
| Posted by JohnDoe • 2 hours ago • Module: Neural Networks 👍 12 |
| 🟡 Unanswered                                                    |
|                                                                  |
| I understand the basic concept but I'm confused about how the    |
| learning process actually works. Can someone explain?            |
|                                                                  |
+==================================================================+
|                                                                  |
|  REPLIES (0)                                                     |
|                                                                  |
|                         💬                                       |
|                                                                  |
|                 No replies yet                                   |
|                                                                  |
|            Be the first to help answer this question!           |
|                                                                  |
+==================================================================+
|                                                                  |
|  POST YOUR REPLY                                                 |
|  +--------------------------------------------------------------+|
|  | Write your reply...                                         ||
|  +--------------------------------------------------------------+|
|                                              0 / 2000 characters|
|                                             [Post Reply]         |
+------------------------------------------------------------------+
```

**Loading Replies State:**
```
+------------------------------------------------------------------+
|  ← Back to Q&A                                                   |
+------------------------------------------------------------------+
| How do neural networks learn from data?                          |
| Posted by JohnDoe • 2 hours ago • Module: Neural Networks 👍 12 |
|                                                                  |
+==================================================================+
|                                                                  |
|  REPLIES (3) - Loading...                                        |
|                                                                  |
|  +--------------------------------------------------------------+|
|  | ████████████████████████░░░░░░░░░░░░░░░░░░░░░░░             ||
|  | ░░░░░░░░ • ░░░░░░░░                                         ||
|  |                                                              ||
|  | ████████████████████████████████████░░░░░░░░░░░░░░░░       ||
|  +--------------------------------------------------------------+|
|                                                                  |
+------------------------------------------------------------------+
```

**Reply Submitted Success:**
```
+------------------------------------------------------------------+
|  ✓ Reply Posted Successfully                                     |
|                                                                  |
|  Your reply has been submitted for moderation.                   |
|  It will appear after review.                                    |
|                                                                  |
|                                         [Dismiss]                |
+------------------------------------------------------------------+
```

### Navigation Flow

- **Entry Points:**
  - Story 7.3: Q&A Search & Browse → Click question card
  - Notification: "New reply to your question" → Direct link
  - Module page: "Related Q&A" widget → Question link

- **Exit Points:**
  - Back button → Story 7.3 (Q&A list)
  - Module tag click → Filter Q&A by module
  - Author profile click → User profile (future)

- **Related Screens:**
  - Story 7.2: Post Question (related action)
  - Story 7.3: Q&A Search & Browse (parent)
  - Story 7.5: Teacher Moderation (for reply review)

### Accessibility Notes

- Back button has `aria-label="Back to Q&A list"`
- Upvote buttons have `aria-label="Upvote this question/reply"`
- Helpful Answer badge has `aria-label="Marked as helpful answer"`
- Reply composition has proper focus management
- Character counter announced by screen readers
- Teacher role badge has `aria-label="Teacher response"`

---
