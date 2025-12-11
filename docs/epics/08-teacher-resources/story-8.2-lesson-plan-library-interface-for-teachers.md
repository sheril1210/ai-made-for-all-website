# Story 8.2: Lesson Plan Library Interface for Teachers

**Epic:** Epic 8 - Teacher Resources & Class Management

As a **teacher**,
I want **to browse and search a library of lesson plans**,
So that **I can find teaching materials relevant to my classroom needs**.

**Acceptance Criteria:**

**Given** I am logged in as a teacher
**When** I navigate to `/teacher/lesson-plans` or "Lesson Plan Library"
**Then** I see:

**Section 1: Search & Filters**
- Search bar: "Search lesson plans..."
- Filter dropdowns:
  - Age Group: [All / 10-13 / 14-17 / 18-22]
  - Subject: [All / AI Fundamentals / Machine Learning / Data Science / ...]
  - Dreyfus Stage: [All / Beginner / Intermediate / Competent / ...]
  - Duration: [All / < 30 min / 30-60 min / 60+ min]

**Section 2: Lesson Plan Grid**
- Grid layout (3 columns on desktop, 1 on mobile)
- Each card shows:
  - Title
  - Subject tag
  - Age group badge (e.g., "10-13")
  - Dreyfus stage badge
  - Duration (e.g., "45 min")
  - Brief description (truncated to 100 chars)
  - "View Details" button

**When** I apply filters
**Then** Lesson plans are filtered in real-time
**And** Result count appears: "Showing 12 lesson plans"

**When** I search by keyword
**Then** Search matches:
  - Title (case-insensitive)
  - Description
  - Subject
- Results update dynamically

**When** No results match filters
**Then** Empty state appears:
- Message: "No lesson plans match your criteria. Try adjusting filters."
- "Clear Filters" button

**And** Performance:
- Lesson plans paginated (20 per page)
- React Query caches results (staleTime: 5 minutes)

## UI Wireframe

```
+------------------------------------------------------------------+
|  LESSON PLAN LIBRARY                                             |
+------------------------------------------------------------------+
| +--------------------------------------------------------------+ |
| | Search lesson plans...                                 [🔍] | |
| +--------------------------------------------------------------+ |
|                                                                  |
| Age Group: [All v]  Subject: [All v]  Stage: [All v]  Duration: [All v]
|                                                                  |
| Showing 12 lesson plans                          [Clear Filters] |
|                                                                  |
| +------------------+ +------------------+ +--------------------+ |
| | AI Ethics        | | Neural Networks  | | Data Science Intro | |
| | Basics           | | Explained        | |                    | |
| |                  | |                  | |                    | |
| | Age: 14-17       | | Age: 14-17       | | Age: 10-13        | |
| | Subject: AI      | | Subject: ML      | | Subject: Data     | |
| | Stage: Beginner  | | Stage: Intermed. | | Stage: Beginner   | |
| | Duration: 45 min | | Duration: 60 min | | Duration: 45 min  | |
| |                  | |                  | |                   | |
| | Introduction to  | | Hands-on lesson  | | Fun activities to | |
| | ethical consider | | teaching how...  | | introduce kids... | |
| |                  | |                  | |                   | |
| | [View Details]   | | [View Details]   | | [View Details]    | |
| +------------------+ +------------------+ +--------------------+ |
|                                                                  |
| +------------------+ +------------------+ +--------------------+ |
| | Machine Learning | | AI Applications  | | Computer Vision   | |
| | Fundamentals     | | in Healthcare    | | Basics            | |
| |                  | |                  | |                   | |
| | Age: 18-22       | | Age: 18-22       | | Age: 14-17        | |
| | Subject: ML      | | Subject: AI      | | Subject: CV       | |
| | Stage: Competent | | Stage: Intermed. | | Stage: Beginner   | |
| | Duration: 90 min | | Duration: 60 min | | Duration: 45 min  | |
| |                  | |                  | |                   | |
| | Advanced lesson  | | Explore real-wor | | Learn about image | |
| | covering core... | | ld applications. | | recognition and.. | |
| |                  | |                  | |                   | |
| | [View Details]   | | [View Details]   | | [View Details]    | |
| +------------------+ +------------------+ +--------------------+ |
|                                                                  |
|                          [Load More Plans]                       |
+------------------------------------------------------------------+
```

**Key UI Elements:**
- Search bar with search icon for keyword search
- Filter dropdowns for:
  - Age Group (All, 10-13, 14-17, 18-22)
  - Subject (All, AI Fundamentals, Machine Learning, Data Science, etc.)
  - Dreyfus Stage (All, Beginner, Intermediate, Competent, etc.)
  - Duration (All, <30 min, 30-60 min, 60+ min)
- Result count display
- "Clear Filters" button
- Grid layout (3 columns on desktop, responsive on mobile)
- Lesson plan cards showing:
  - Title (bold, prominent)
  - Badge indicators (Age, Subject, Stage, Duration)
  - Brief description (truncated to fit card)
  - "View Details" button
- Pagination with "Load More Plans" button
- Empty state for no results with filter adjustment suggestion

### Mobile Layout (375px)

```
+----------------------------------+
|  LESSON PLAN LIBRARY     [Menu] |
+----------------------------------+
| +------------------------------+ |
| | Search lesson plans...  [🔍] | |
| +------------------------------+ |
|                                  |
| Age: [All v] Subject: [All v]   |
| Stage: [All v] Time: [All v]    |
|                                  |
| Showing 12 plans  [Clear]       |
|                                  |
| +------------------------------+ |
| | AI Ethics Basics             | |
| |                              | |
| | Age: 14-17 | AI | Beginner   | |
| | Duration: 45 min             | |
| |                              | |
| | Introduction to ethical      | |
| | considerations...            | |
| |                              | |
| | [View Details]               | |
| +------------------------------+ |
|                                  |
| +------------------------------+ |
| | Neural Networks Explained    | |
| |                              | |
| | Age: 14-17 | ML | Inter.     | |
| | Duration: 60 min             | |
| |                              | |
| | Hands-on lesson teaching     | |
| | how neural networks...       | |
| |                              | |
| | [View Details]               | |
| +------------------------------+ |
|                                  |
|       [Load More Plans]          |
+----------------------------------+
```

### Component Mapping (shadcn/ui)

- **Page Container:** Custom teacher layout
- **Search Bar:** `<Input type="search">` with search icon
- **Filter Dropdowns:** `<Select>` with `<SelectTrigger>` and `<SelectContent>`
- **Result Count:** `<span className="text-sm text-muted-foreground">`
- **Clear Filters Button:** `<Button variant="ghost" size="sm">`
- **Lesson Plan Grid:** CSS Grid with responsive columns
- **Lesson Plan Cards:** `<Card>` with `<CardHeader>`, `<CardTitle>`, `<CardDescription>`, `<CardFooter>`
- **Age Group Badge:** `<Badge variant="secondary">`
- **Subject Badge:** `<Badge variant="outline">`
- **Dreyfus Stage Badge:** `<Badge variant="default">`
- **Duration Badge:** `<Badge variant="secondary">`
- **Description Text:** `<CardDescription>` with truncated text
- **View Details Button:** `<Button variant="outline" size="sm">`
- **Load More Button:** `<Button variant="ghost">`

### State Variants

**Empty State (No Results):**
```
+------------------------------------------------------------------+
|  LESSON PLAN LIBRARY                                             |
+------------------------------------------------------------------+
| +--------------------------------------------------------------+ |
| | Search lesson plans...                                 [🔍] | |
| +--------------------------------------------------------------+ |
|                                                                  |
| Age Group: [14-17 v]  Subject: [Data Science v]  Stage: [Expert v]  Duration: [<30 min v]
|                                                                  |
| Showing 0 lesson plans                         [Clear Filters]  |
|                                                                  |
|                                                                  |
|                   [No lesson plans found]                        |
|                                                                  |
|    No lesson plans match your current filters.                  |
|            Try adjusting your search criteria.                  |
|                                                                  |
|                       [Clear Filters]                            |
|                                                                  |
+------------------------------------------------------------------+
```

**Loading State:**
```
+------------------------------------------------------------------+
|  LESSON PLAN LIBRARY                                             |
+------------------------------------------------------------------+
| +--------------------------------------------------------------+ |
| | Search lesson plans...                                 [🔍] | |
| +--------------------------------------------------------------+ |
|                                                                  |
| Age Group: [All v]  Subject: [All v]  Stage: [All v]  Duration: [All v]
|                                                                  |
| Loading...                                    [Clear Filters]   |
|                                                                  |
| +------------------+ +------------------+ +--------------------+ |
| | ████████████████ | | ████████████████ | | ████████████████  | |
| | ████████████████ | | ████████████████ | | ████████████████  | |
| |                  | |                  | |                   | |
| | ████ ████ ████   | | ████ ████ ████   | | ████ ████ ████    | |
| | ████████ ████    | | ████████ ████    | | ████████ ████     | |
| |                  | |                  | |                   | |
| | ████████████████ | | ████████████████ | | ████████████████  | |
| | ████████████████ | | ████████████████ | | ████████████████  | |
| |                  | |                  | |                   | |
| | [████████████]   | | [████████████]   | | [████████████]    | |
| +------------------+ +------------------+ +--------------------+ |
|                                                                  |
|  Loading lesson plans...                                         |
+------------------------------------------------------------------+
```

**Search Results State:**
```
+------------------------------------------------------------------+
|  LESSON PLAN LIBRARY                                             |
+------------------------------------------------------------------+
| +--------------------------------------------------------------+ |
| | neural networks                                        [🔍] | |
| +--------------------------------------------------------------+ |
|                                                                  |
| Age Group: [All v]  Subject: [All v]  Stage: [All v]  Duration: [All v]
|                                                                  |
| Showing 3 lesson plans                         [Clear Filters]  |
|                                                                  |
| +------------------+ +------------------+ +--------------------+ |
| | Neural Networks  | | Understanding    | | Neural Network   | |
| | Explained        | | Deep Learning    | | Applications     | |
| |                  | |                  | |                  | |
| | Age: 14-17       | | Age: 18-22       | | Age: 14-17       | |
| | Subject: ML      | | Subject: ML      | | Subject: AI      | |
| | Stage: Intermed. | | Stage: Competent | | Stage: Beginner  | |
| | Duration: 60 min | | Duration: 90 min | | Duration: 45 min | |
| |                  | |                  | |                  | |
| | Hands-on lesson  | | Advanced lesson  | | Explore real-world|
| | teaching how...  | | covering deep... | | neural network..| |
| |                  | |                  | |                  | |
| | [View Details]   | | [View Details]   | | [View Details]   | |
| +------------------+ +------------------+ +--------------------+ |
|                                                                  |
+------------------------------------------------------------------+
```

### Navigation Flow

- **Entry Points:**
  - Teacher dashboard → "Browse Lesson Plans" link
  - Direct URL: `/teacher/lesson-plans`
  - Main navigation → "Resources" menu → "Lesson Plans"
  - Dashboard widget → "Recommended Lesson Plans" → "View All"

- **Exit Points:**
  - "View Details" on card → Navigate to lesson plan detail page (Story 8.3)
  - Back button → Returns to teacher dashboard
  - Main navigation → Other teacher sections

- **Related Screens:**
  - Story 8.3: Lesson Plan Detail View & Download (destination after clicking "View Details")
  - Story 8.9: Teacher Dashboard Overview (entry point from dashboard)
  - Story 8.1: Lesson Plan Database Schema (data source)

### Accessibility Notes

- Search input has `aria-label="Search lesson plans"`
- Filter dropdowns have descriptive labels for screen readers
- Result count announced to screen readers when updated
- Lesson plan cards have semantic heading structure (`<h3>` for titles)
- Badges use both color and text (not color alone)
- "View Details" buttons have descriptive text (not just "View")
- Keyboard navigation: Tab to navigate, Enter to activate filters/buttons
- Loading state announces "Loading lesson plans" to screen readers
- Empty state provides clear instructions for adjustment
- Grid maintains semantic structure when reflowing on mobile
- Focus indicators clearly visible on all interactive elements
- Filter changes announce updated result count to screen readers

---
