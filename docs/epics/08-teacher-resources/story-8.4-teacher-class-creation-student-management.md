# Story 8.4: Teacher Class Creation & Student Management

**Epic:** Epic 8 - Teacher Resources & Class Management

As a **teacher**,
I want **to create classes and add students to them**,
So that **I can organize students and track their progress**.

**Acceptance Criteria:**

**Given** I am logged in as a teacher
**When** I navigate to `/teacher/classes` or "My Classes"
**Then** I see:
- List of my classes (if any)
- "Create New Class" button

**When** I click "Create New Class"
**Then** A modal or form appears with:
- Class name input (required, max 100 chars)
  - Placeholder: "e.g., Grade 9 - AI Fundamentals"
- Description textarea (optional, max 500 chars)
- School year input (optional)
  - Placeholder: "e.g., 2024-2025"
- "Create Class" and "Cancel" buttons

**When** I submit the form
**Then** `teacher_classes` record is created with:
  - `teacher_id = current_user_id`
  - `class_name`, `description`, `school_year`
- Success message: "Class created successfully"
- I am redirected to class detail page: `/teacher/classes/{class_id}`

**When** I view a class detail page
**Then** I see:

**Section 1: Class Header**
- Class name (editable)
- Description (editable)
- School year (editable)
- "Edit Class" button

**Section 2: Students**
- Heading: "Students ({student_count})"
- Table with columns:
  - Student name
  - Email
  - Enrolled courses
  - Average progress (%)
  - Last activity date
  - Actions: "Remove from Class"

**When** I click "Add Students" button
**Then** A modal appears with:
- Search input: "Search students by name or email..."
- List of students matching search
- Checkbox selection
- "Add Selected Students" button

**When** I select students and click "Add Selected Students"
**Then** `teacher_class_students` records are created
**And** Students are linked to the class
**And** Success message: "{count} students added to class"

**When** I click "Remove from Class" on a student
**Then** Confirmation modal: "Are you sure you want to remove {student_name} from this class?"
**When** I confirm removal
**Then** `teacher_class_students` record is soft deleted (`deleted_at = now()`)
**And** Student no longer appears in class roster
**And** Student can still access previously shared courses (courses remain available)

**And** Bulk actions:
- Checkbox selection for multiple students
- "Remove Selected" button

## UI Wireframe

```
+------------------------------------------------------------------+
|  MY CLASSES                                        [+ New Class] |
+------------------------------------------------------------------+
|                                                                  |
|  Grade 9 - AI Fundamentals                         [Edit Class] |
|  School Year: 2024-2025                                          |
|  Description: Introduction to AI concepts for 9th grade students |
|                                                                  |
+==================================================================+
|                                                                  |
|  STUDENTS (24)                                    [+ Add Students]|
|                                                                  |
|  [☐] Remove Selected                                            |
|                                                                  |
| +--------------------------------------------------------------+ |
| | Name              | Email              | Courses | Avg   | Last  | Action |
| |                   |                    | Enrolled| Prog  | Active|        |
| +--------------------------------------------------------------+ |
| | [☐] Sarah Chen    | sarah@school.edu   | 3       | 67%   | 1d ago| [Remove]|
| | [☐] Mike Johnson  | mike@school.edu    | 2       | 45%   | 3d ago| [Remove]|
| | [☐] Alex Kim      | alex@school.edu    | 4       | 89%   | 2h ago| [Remove]|
| | [☐] Emma Davis    | emma@school.edu    | 2       | 78%   | 5h ago| [Remove]|
| | [☐] James Wilson  | james@school.edu   | 3       | 23%   | 7d ago| [Remove]|
| | [☐] Lisa Brown    | lisa@school.edu    | 1       | 91%   | 1h ago| [Remove]|
| +--------------------------------------------------------------+ |
|                                                                  |
|                              [Load More]                         |
|                                                                  |
+==================================================================+
|                                                                  |
|  SHARED COURSES (5)                                              |
|                                                                  |
|  • AI Fundamentals (24 students enrolled)                       |
|  • Machine Learning Basics (18 students enrolled)               |
|  • Data Science 101 (12 students enrolled)                      |
|  • Neural Networks Intro (8 students enrolled)                  |
|  • Ethics in AI (24 students enrolled)                          |
|                                                                  |
+------------------------------------------------------------------+

ADD STUDENTS MODAL:
+------------------------------------------------------------------+
|  Add Students to Grade 9 - AI Fundamentals          [X Close]   |
+------------------------------------------------------------------+
| +--------------------------------------------------------------+ |
| | Search students by name or email...                   [🔍] | |
| +--------------------------------------------------------------+ |
|                                                                  |
| [☐] Select All                                                  |
|                                                                  |
| [☐] Jordan Lee (jordan@school.edu) - Not in any class          |
| [☐] Taylor Smith (taylor@school.edu) - Grade 10 Class          |
| [☐] Morgan Davis (morgan@school.edu) - Not in any class        |
| [☐] Casey Johnson (casey@school.edu) - Grade 8 Class           |
|                                                                  |
|                                                                  |
|                                  [Cancel]  [Add Selected (2)]   |
+------------------------------------------------------------------+
```

**Key UI Elements:**
- "New Class" button in top right
- Class header section showing:
  - Class name (editable inline or via Edit button)
  - School year
  - Description
  - "Edit Class" button
- Students section with:
  - Student count badge
  - "Add Students" button
  - Bulk action toolbar with "Remove Selected"
  - Student table with columns:
    - Checkbox for bulk selection
    - Name (linked to student profile)
    - Email
    - Enrolled courses count
    - Average progress percentage
    - Last activity timestamp
    - Remove action button
  - Pagination with "Load More"
- Shared Courses section showing courses assigned to class
- Add Students modal featuring:
  - Search bar for finding students
  - Select All checkbox
  - Student list with checkboxes
  - Display of existing class membership
  - Cancel and Add Selected buttons with count

### Mobile Layout (375px)

```
+----------------------------------+
|  MY CLASSES         [+ New]     |
+----------------------------------+
|                                  |
| Grade 9 - AI Fundamentals        |
| 2024-2025                 [Edit] |
|                                  |
| Intro to AI concepts for 9th    |
| grade students                   |
|                                  |
+==================================+
|                                  |
| STUDENTS (24)      [+ Add]      |
|                                  |
| [☐] Remove(0)                   |
|                                  |
| +------------------------------+ |
| | [☐] Sarah Chen               | |
| | sarah@school.edu             | |
| | 3 courses | 67% avg          | |
| | Active 1d ago       [Remove] | |
| +------------------------------+ |
|                                  |
| +------------------------------+ |
| | [☐] Mike Johnson             | |
| | mike@school.edu              | |
| | 2 courses | 45% avg          | |
| | Active 3d ago       [Remove] | |
| +------------------------------+ |
|                                  |
|       [Load More]                |
|                                  |
| SHARED COURSES (5)               |
|                                  |
| • AI Fundamentals (24 enrolled) |
| • ML Basics (18 enrolled)       |
|                                  |
+----------------------------------+
```

### Component Mapping (shadcn/ui)

- **New Class Button:** `<Button variant="default" size="sm">`
- **Class Header Section:** `<Card>` with `<CardHeader>` and `<CardContent>`
- **Edit Class Button:** `<Button variant="outline" size="sm">`
- **Students Section:** `<Card>` with table/list layout
- **Add Students Button:** `<Button variant="default" size="sm">`
- **Bulk Remove Toolbar:** Custom div with checkbox and button
- **Student Cards (Mobile):** `<Card>` for each student
- **Student Table (Desktop):** `<Table>` with `<TableHeader>`, `<TableBody>`
- **Checkbox:** `<Checkbox>` for bulk selection
- **Remove Button:** `<Button variant="destructive" size="sm">`
- **Load More Button:** `<Button variant="ghost">`
- **Shared Courses List:** Custom styled list
- **Add Students Modal:** `<Dialog>` with `<DialogContent>`
- **Search Input:** `<Input type="search">`
- **Student Selection List:** Custom list with checkboxes
- **Add Selected Button:** `<Button variant="default">` with count

### State Variants

**Empty State (No Students):**
```
+------------------------------------------------------------------+
|  MY CLASSES                                        [+ New Class] |
+------------------------------------------------------------------+
|                                                                  |
|  Grade 9 - AI Fundamentals                         [Edit Class] |
|  School Year: 2024-2025                                          |
|  Description: Introduction to AI concepts for 9th grade students |
|                                                                  |
+==================================================================+
|                                                                  |
|  STUDENTS (0)                                    [+ Add Students]|
|                                                                  |
|                                                                  |
|                     [No students in this class]                  |
|                                                                  |
|     Click "Add Students" to start building your class roster.   |
|                                                                  |
|                        [+ Add Students]                          |
|                                                                  |
+------------------------------------------------------------------+
```

**Loading State:**
```
+------------------------------------------------------------------+
|  MY CLASSES                                        [+ New Class] |
+------------------------------------------------------------------+
|                                                                  |
|  ████████████████████████████                      [Edit Class] |
|  ████████████████                                                |
|  ████████████████████████████████████████████████████           |
|                                                                  |
+==================================================================+
|                                                                  |
|  STUDENTS (...)                                  [+ Add Students]|
|                                                                  |
| +--------------------------------------------------------------+ |
| | [☐] ████████████        ████████████        █████  █████     ||
| +--------------------------------------------------------------+ |
| +--------------------------------------------------------------+ |
| | [☐] ████████████        ████████████        █████  █████     ||
| +--------------------------------------------------------------+ |
|                                                                  |
|  Loading students...                                             |
+------------------------------------------------------------------+
```

**Remove Confirmation Modal:**
```
+------------------------------------------------------------------+
|                    REMOVE STUDENT FROM CLASS                     |
+------------------------------------------------------------------+
|                                                                  |
|  Are you sure you want to remove Sarah Chen from this class?   |
|                                                                  |
|  The student will no longer appear in your class roster, but   |
|  will retain access to any courses you've shared.               |
|                                                                  |
|                                [Cancel]  [Remove Student]       |
|                                                                  |
+------------------------------------------------------------------+
```

**Add Students Success:**
```
+------------------------------------------------------------------+
|                    ✓ STUDENTS ADDED                             |
+------------------------------------------------------------------+
|                                                                  |
|                5 students added to Grade 9 - AI Fundamentals    |
|                                                                  |
|              They now appear in your class roster.              |
|                                                                  |
|                            [Close]                               |
|                                                                  |
+------------------------------------------------------------------+
```

### Navigation Flow

- **Entry Points:**
  - Teacher dashboard → "My Classes" link
  - Direct URL: `/teacher/classes` or `/teacher/classes/{class_id}`
  - Main navigation → "Classes" menu item
  - Create class from dashboard widget

- **Exit Points:**
  - View student profile → Navigate to `/teacher/students/{student_id}/analytics`
  - Edit class → Opens edit modal or form
  - Add students → Opens add students modal
  - Remove students → Confirmation modal, then returns to class view
  - Main navigation → Other teacher sections

- **Related Screens:**
  - Story 8.6: Teacher Class Progress Dashboard (progress tab)
  - Story 8.9: Teacher Dashboard Overview (entry point)
  - Story 9.4: Teacher Class Analytics (analytics view)

### Accessibility Notes

- "New Class" and "Add Students" buttons have clear labels
- Class header information uses proper semantic structure
- Student table has proper `<th>` headers with `scope` attributes
- Checkboxes have hidden labels for screen readers
- Bulk action buttons disabled when no items selected
- Remove confirmation modal traps focus
- Student count announced to screen readers when updated
- Empty state provides clear call-to-action
- Loading skeleton announces "Loading students" to screen readers
- Keyboard navigation: Tab through controls, Space to select checkboxes
- Focus indicators clearly visible on all interactive elements
- Success/error messages use `role="alert"`

---
