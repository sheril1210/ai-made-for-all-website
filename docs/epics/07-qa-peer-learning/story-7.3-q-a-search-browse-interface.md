# Story 7.3: Q&A Search & Browse Interface

**Epic:** Epic 7 - Course-Level Q&A & Peer Learning

As a **student**,
I want **to search existing Q&A content before posting a question**,
So that **I can find answers quickly without duplicate questions**.

**Acceptance Criteria:**

**Given** I am viewing the course Q&A page
**When** I see the top of the page
**Then** I see:
- Search bar (prominent): "Search questions..."
- Filter dropdown: "All Questions / Unanswered / Answered"
- Sort dropdown: "Most Recent / Most Upvoted / Most Replies"

**When** I type in the search bar
**Then** Search is debounced (300ms delay)
**And** Questions are filtered by:
  - Title contains search term (case-insensitive)
  - Body contains search term (case-insensitive)
- Results update dynamically (no page reload)

**When** Search returns results
**Then** I see a list of matching questions with:
- Question title (bold, clickable)
- First 100 characters of body (truncated with "...")
- Metadata: Posted by {username}, {relative_time} ago, {reply_count} replies, {upvotes} upvotes
- Status indicator: ✓ Answered (green) or 🟡 Unanswered

**When** Search returns no results
**Then** I see empty state:
- Message: "No questions match your search. Be the first to ask!"
- "Ask a Question" button

**When** I select "Unanswered" filter
**Then** Only questions with `is_answered = FALSE` are shown

**When** I select "Most Upvoted" sort
**Then** Questions are sorted by `upvotes DESC`

**And** Search is optimized:
- Database: Full-text search using PostgreSQL `tsvector` or simple `ILIKE` for MVP
- Future: Elasticsearch or Typesense for advanced search (post-MVP)

## UI Wireframe

```
+------------------------------------------------------------------+
|  Course Q&A                                 [+ Ask a Question]   |
+------------------------------------------------------------------+
| +--------------------------------------------------------------+ |
| | Search questions...                                    [🔍] | |
| +--------------------------------------------------------------+ |
|                                                                  |
| Filter: [All Questions  v]  Sort: [Most Recent  v]              |
|                                                                  |
| Showing 8 questions                                              |
|                                                                  |
| +--------------------------------------------------------------+ |
| | ✓ How do neural networks learn from data?          👍 12    | |
| | Posted by JohnDoe • 2 hours ago • 5 replies                  | |
| | I understand the basic concept but I'm confused about...     | |
| +--------------------------------------------------------------+ |
|                                                                  |
| +--------------------------------------------------------------+ |
| | 🟡 What's the difference between AI and ML?        👍 8     | |
| | Posted by JaneSmith • 5 hours ago • 2 replies                | |
| | Can someone explain the key differences between...           | |
| +--------------------------------------------------------------+ |
|                                                                  |
| +--------------------------------------------------------------+ |
| | ✓ Best practices for training models?             👍 15    | |
| | Posted by AlexJ • 1 day ago • 8 replies                      | |
| | What are some tips for getting better results when...        | |
| +--------------------------------------------------------------+ |
|                                                                  |
| +--------------------------------------------------------------+ |
| | 🟡 Help with overfitting problem                   👍 3     | |
| | Posted by SamK • 2 days ago • 1 reply                        | |
| | My model keeps overfitting on the training data...           | |
| +--------------------------------------------------------------+ |
|                                                                  |
|                              [Load More]                         |
+------------------------------------------------------------------+
```

**Key UI Elements:**
- Prominent search bar with search icon
- Filter dropdown (All/Unanswered/Answered)
- Sort dropdown (Most Recent/Most Upvoted/Most Replies)
- Result count display
- Question cards with:
  - Status indicator (✓ Answered or 🟡 Unanswered)
  - Question title (bold, clickable)
  - Upvote count with icon
  - Metadata line (author, time, reply count)
  - Truncated question body preview (100 chars)
- "Ask a Question" button (top right)
- Load More pagination button
- Empty state for no results with "Ask a Question" CTA

### Mobile Layout (375px)

```
+----------------------------------+
|  Course Q&A      [+ Ask]         |
+----------------------------------+
| +------------------------------+ |
| | 🔍 Search questions...       | |
| +------------------------------+ |
|                                  |
| Filter: [All Questions v]        |
| Sort: [Most Recent v]            |
|                                  |
| Showing 8 questions              |
|                                  |
| +------------------------------+ |
| | ✓ How do neural networks     | |
| |   learn from data?           | |
| |                              | |
| | JohnDoe • 2h ago • 5 replies | |
| | 👍 12                         | |
| |                              | |
| | I understand the basic...    | |
| +------------------------------+ |
|                                  |
| +------------------------------+ |
| | 🟡 What's the difference     | |
| |    between AI and ML?        | |
| |                              | |
| | JaneSmith • 5h • 2 replies   | |
| | 👍 8                          | |
| |                              | |
| | Can someone explain...       | |
| +------------------------------+ |
|                                  |
|         [Load More]              |
|                                  |
+----------------------------------+
```

### Component Mapping (shadcn/ui)

- **Page Container:** `<div className="container mx-auto p-4">`
- **Search Bar:** `<Input type="search">` with `<Search>` icon
- **Filter Dropdown:** `<Select>` with `<SelectTrigger>`
- **Sort Dropdown:** `<Select>` with `<SelectTrigger>`
- **Question Cards:** `<Card>` with `<CardHeader>` and `<CardContent>`
- **Status Badge:** `<Badge variant="default">` (Answered) or `<Badge variant="secondary">` (Unanswered)
- **Upvote Button:** `<Button variant="ghost" size="sm">` with thumb icon
- **Ask Button:** `<Button variant="default">` (top right, sticky on mobile)
- **Load More:** `<Button variant="outline">`

### State Variants

**Empty State (No Questions):**
```
+------------------------------------------------------------------+
|  Course Q&A                                 [+ Ask a Question]   |
+------------------------------------------------------------------+
| +--------------------------------------------------------------+ |
| | Search questions...                                    [🔍] | |
| +--------------------------------------------------------------+ |
|                                                                  |
| Filter: [All Questions  v]  Sort: [Most Recent  v]              |
|                                                                  |
|                                                                  |
|                                                                  |
|                         💬                                       |
|                                                                  |
|                 No questions yet                                 |
|                                                                  |
|     Be the first to ask a question in this course!              |
|                                                                  |
|                   [Ask a Question]                               |
|                                                                  |
|                                                                  |
+------------------------------------------------------------------+
```

**Empty State (No Search Results):**
```
+------------------------------------------------------------------+
|  Course Q&A                                 [+ Ask a Question]   |
+------------------------------------------------------------------+
| +--------------------------------------------------------------+ |
| | neural networks                                        [🔍] | |
| +--------------------------------------------------------------+ |
|                                                                  |
| Filter: [Unanswered  v]  Sort: [Most Recent  v]  [Clear]        |
|                                                                  |
| Showing 0 questions                                              |
|                                                                  |
|                         🔍                                       |
|                                                                  |
|          No questions match your search                          |
|                                                                  |
|   Try different keywords or adjust your filters.                |
|                                                                  |
|              [Clear Search]  [Ask a Question]                    |
|                                                                  |
|                                                                  |
+------------------------------------------------------------------+
```

**Loading State:**
```
+------------------------------------------------------------------+
|  Course Q&A                                 [+ Ask a Question]   |
+------------------------------------------------------------------+
| +--------------------------------------------------------------+ |
| | Search questions...                                    [🔍] | |
| +--------------------------------------------------------------+ |
|                                                                  |
| Filter: [All Questions  v]  Sort: [Most Recent  v]              |
|                                                                  |
| Loading questions...                                             |
|                                                                  |
| +--------------------------------------------------------------+ |
| | ████████████████░░░░░░░░░░░░░░░░░░░░░░░░                    | |
| | ░░░░░░░░░ • ░░░░░░ • ░░░░░░░░                               | |
| +--------------------------------------------------------------+ |
|                                                                  |
| +--------------------------------------------------------------+ |
| | ████████████████████░░░░░░░░░░░░░░░░░░░░                    | |
| | ░░░░░░░░░ • ░░░░░░ • ░░░░░░░░                               | |
| +--------------------------------------------------------------+ |
|                                                                  |
+------------------------------------------------------------------+
```

**Search Active State:**
```
+------------------------------------------------------------------+
|  Course Q&A                                 [+ Ask a Question]   |
+------------------------------------------------------------------+
| +--------------------------------------------------------------+ |
| | neural networks                                   [🔍] [X]  | |
| +--------------------------------------------------------------+ |
|                                                                  |
| Filter: [All Questions  v]  Sort: [Most Upvoted  v]  [Clear]    |
|                                                                  |
| Showing 3 questions matching "neural networks"                   |
|                                                                  |
| +--------------------------------------------------------------+ |
| | ✓ How do neural networks learn from data?          👍 12    | |
| | Posted by JohnDoe • 2 hours ago • 5 replies                  | |
| | I understand the basic concept but I'm confused about...     | |
| +--------------------------------------------------------------+ |
|                                                                  |
| +--------------------------------------------------------------+ |
| | ✓ Best practices for training neural networks?     👍 15    | |
| | Posted by AlexJ • 1 day ago • 8 replies                      | |
| | What are some tips for getting better results when...        | |
| +--------------------------------------------------------------+ |
|                                                                  |
+------------------------------------------------------------------+
```

### Navigation Flow

- **Entry Points:**
  - Course detail page → "Q&A" tab
  - Student dashboard → "Recent Q&A Activity" widget
  - Module viewer → "Ask in Q&A" link

- **Exit Points:**
  - Click question card → Story 7.4 (Threaded Discussion View)
  - Click "Ask a Question" → Story 7.2 (Post Question Modal)
  - Breadcrumb → Back to course detail

- **Related Screens:**
  - Story 7.2: Post Question Interface (modal)
  - Story 7.4: Threaded Q&A Discussion View (question detail)
  - Story 3.7: Course Detail Page (parent)

### Accessibility Notes

- Search input has `aria-label="Search questions"`
- Filter/Sort dropdowns have proper labels
- Question cards are keyboard navigable
- Status badges have `aria-label` (e.g., "Answered" / "Unanswered")
- Empty states have descriptive text for screen readers
- Skeleton loaders have `aria-busy="true"` during loading

---
