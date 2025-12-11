# Story 8.3: Lesson Plan Detail View & Download

**Epic:** Epic 8 - Teacher Resources & Class Management

As a **teacher**,
I want **to view full lesson plan details and download resources**,
So that **I can prepare lessons for my classroom**.

**Acceptance Criteria:**

**Given** I am viewing the lesson plan library
**When** I click "View Details" on a lesson plan
**Then** I navigate to `/teacher/lesson-plans/{lesson_plan_id}`
**And** I see:

**Section 1: Header**
- Lesson plan title (large heading)
- Metadata:
  - Subject tag
  - Age group badge
  - Dreyfus stage badge
  - Duration (e.g., "45 minutes")
- "Download Lesson Plan PDF" button (if `file_url` exists)

**Section 2: Overview**
- Description (full text)
- Learning Objectives (bulleted list from JSONB)
  - Example:
    - "Students will understand the concept of machine learning"
    - "Students will identify real-world applications of AI"

**Section 3: Materials Needed**
- Bulleted list from JSONB
  - Example:
    - "Projector or smartboard"
    - "Student handouts (see resources below)"
    - "Internet access"

**Section 4: Procedure**
- Full lesson procedure (formatted text, markdown or HTML)
- Step-by-step instructions
- Example:
  1. **Introduction (10 min):** Begin with a video on AI basics...
  2. **Activity (20 min):** Students work in pairs to identify AI in daily life...
  3. **Discussion (10 min):** Class discussion on ethics...
  4. **Wrap-Up (5 min):** Summary and homework assignment...

**Section 5: Assessment Ideas**
- Suggested assessment approaches (text)
- Example: "Use a quiz to assess understanding of key concepts. See attached worksheet."

**Section 6: Downloadable Resources**
- List of supplemental files (from `lesson_plan_resources` table):
  - 📄 "Student Worksheet.pdf" (250 KB) - Download button
  - 📊 "Presentation Slides.pptx" (1.2 MB) - Download button
  - 🖼️ "Infographic.png" (450 KB) - Download button

**When** I click "Download Lesson Plan PDF"
**Then** The main lesson plan PDF downloads from Supabase Storage
**And** Filename: `{lesson_plan_title}_lesson_plan.pdf`

**When** I click a resource download button
**Then** The resource file downloads
**And** Download is tracked (optional analytics)

**And** Accessibility:
- All links have descriptive text (not "Click here")
- PDF downloads are accessible (tagged PDFs per Story 10.4)

## UI Wireframe

```
+------------------------------------------------------------------+
|  < Back to Library                                               |
+------------------------------------------------------------------+
|                                                                  |
|  Neural Networks Explained                                       |
|  Age: 14-17 | ML Basics | Intermediate | 60 min                 |
|                                                                  |
|                                     [📥 Download Lesson Plan PDF]|
|                                                                  |
+==================================================================+
|                                                                  |
|  OVERVIEW                                                        |
|                                                                  |
|  This hands-on lesson teaches students the fundamentals of      |
|  neural networks through interactive activities and real-world   |
|  examples. Students will learn how neurons work together to      |
|  solve complex problems.                                         |
|                                                                  |
|  LEARNING OBJECTIVES                                             |
|  • Students will understand the structure of neural networks    |
|  • Students will identify how layers process information        |
|  • Students will apply concepts through practical examples      |
|  • Students will evaluate neural network applications           |
|                                                                  |
|  MATERIALS NEEDED                                                |
|  • Projector or smartboard                                      |
|  • Student handouts (see resources below)                       |
|  • Internet access                                              |
|  • Whiteboard and markers                                       |
|                                                                  |
+==================================================================+
|                                                                  |
|  PROCEDURE                                                       |
|                                                                  |
|  1. INTRODUCTION (10 min)                                        |
|     Begin with a video on neural network basics. Ask students   |
|     to identify examples of AI they use daily. Discuss how      |
|     neural networks mimic brain structure.                      |
|                                                                  |
|  2. MAIN ACTIVITY (30 min)                                       |
|     Students work in pairs to build a simple neural network     |
|     diagram. Provide worksheets with templates. Walk through    |
|     forward propagation as a class. Have students present       |
|     their diagrams.                                             |
|                                                                  |
|  3. DISCUSSION (15 min)                                          |
|     Class discussion on ethics and limitations. Address         |
|     questions about bias in training data. Show real-world      |
|     applications in medicine and autonomous vehicles.           |
|                                                                  |
|  4. WRAP-UP (5 min)                                              |
|     Summary and homework assignment to explore TensorFlow       |
|     Playground. Preview next lesson on backpropagation.         |
|                                                                  |
+==================================================================+
|                                                                  |
|  ASSESSMENT IDEAS                                                |
|                                                                  |
|  Use a quiz to assess understanding of neural network structure.|
|  Have students complete the worksheet and evaluate their        |
|  diagrams for accuracy. Check for understanding through exit    |
|  tickets asking "What is one thing you learned today?"          |
|                                                                  |
+==================================================================+
|                                                                  |
|  DOWNLOADABLE RESOURCES                                          |
|                                                                  |
|  📄 Student Worksheet.pdf (250 KB)          [Download]          |
|  📊 Presentation Slides.pptx (1.2 MB)       [Download]          |
|  🖼️ Neural Network Diagram.png (450 KB)    [Download]          |
|                                                                  |
+------------------------------------------------------------------+
```

**Key UI Elements:**
- Back navigation to lesson plan library
- Lesson plan header with:
  - Title (large heading)
  - Metadata badges (Age, Subject, Stage, Duration)
  - Download PDF button (prominent, right-aligned)
- Content sections with clear headings:
  - Overview (full description)
  - Learning Objectives (bulleted list)
  - Materials Needed (bulleted list)
  - Procedure (numbered steps with time allocations)
  - Assessment Ideas (paragraph text)
- Downloadable Resources section showing:
  - File icon matching file type
  - Filename with size
  - Individual Download buttons
- Clean, printable layout
- Accessible navigation and links
- Mobile-responsive design

### Mobile Layout (375px)

```
+----------------------------------+
|  < Back                          |
+----------------------------------+
|                                  |
| Neural Networks Explained        |
| Age: 14-17 | ML | Int. | 60 min  |
|                                  |
| [📥 Download PDF]               |
|                                  |
+==================================+
|                                  |
| OVERVIEW                         |
|                                  |
| This hands-on lesson teaches    |
| students the fundamentals of    |
| neural networks through          |
| interactive activities...        |
|                                  |
| LEARNING OBJECTIVES              |
| • Understand neural network     |
|   structure                      |
| • Identify how layers process   |
|   information                    |
| • Apply concepts through        |
|   practical examples             |
|                                  |
| MATERIALS NEEDED                 |
| • Projector or smartboard       |
| • Student handouts (see below)  |
| • Internet access               |
|                                  |
+==================================+
|                                  |
| PROCEDURE                        |
|                                  |
| 1. INTRODUCTION (10 min)        |
| Begin with a video on neural    |
| network basics...                |
|                                  |
| 2. MAIN ACTIVITY (30 min)       |
| Students work in pairs to       |
| build a simple neural...         |
|                                  |
| [Scroll for more]                |
|                                  |
+----------------------------------+
```

### Component Mapping (shadcn/ui)

- **Back Button:** `<Button variant="ghost">` with back arrow icon
- **Page Header:** Custom styled header with title and metadata
- **Metadata Badges:** `<Badge>` with various variants
- **Download Button:** `<Button variant="default">` with download icon
- **Section Dividers:** `<Separator>`
- **Section Headings:** `<h2>` with custom styling
- **Overview Text:** `<p>` with proper typography
- **Learning Objectives List:** `<ul>` with custom bullet styling
- **Materials Needed List:** `<ul>` with custom styling
- **Procedure Steps:** `<ol>` with numbered styling and bold step headings
- **Downloadable Resources Section:** `<Card>` with file list
- **Resource File Items:** Custom styled list items with icons
- **Download Resource Buttons:** `<Button variant="outline" size="sm">`
- **Print View:** CSS print styles for clean printing

### State Variants

**Loading State:**
```
+------------------------------------------------------------------+
|  < Back to Library                                               |
+------------------------------------------------------------------+
|                                                                  |
|  ████████████████████████████                                    |
|  ████ ████ | ████ | ████████████ | ████                        |
|                                                                  |
|                                     [████████████████████████]   |
|                                                                  |
+==================================================================+
|                                                                  |
|  ████████                                                        |
|                                                                  |
|  ████████████████████████████████████████████████████           |
|  ████████████████████████████████████████████████████           |
|  ████████████████████████████████████████                       |
|                                                                  |
|  Loading lesson plan...                                          |
+------------------------------------------------------------------+
```

**Download Success State:**
```
+------------------------------------------------------------------+
|                    ✓ DOWNLOAD STARTED                            |
+------------------------------------------------------------------+
|                                                                  |
|  Your lesson plan is downloading.                                |
|                                                                  |
|  File: Neural_Networks_Explained_Lesson_Plan.pdf                |
|  Size: 2.4 MB                                                    |
|                                                                  |
|                            [Close]                               |
|                                                                  |
+------------------------------------------------------------------+
```

**Download Error State:**
```
+------------------------------------------------------------------+
|                    ⚠ DOWNLOAD FAILED                            |
+------------------------------------------------------------------+
|                                                                  |
|  Unable to download lesson plan.                                 |
|                                                                  |
|  The file may be temporarily unavailable. Please try again.     |
|                                                                  |
|                     [Retry]  [Close]                             |
|                                                                  |
+------------------------------------------------------------------+
```

### Navigation Flow

- **Entry Points:**
  - Lesson Plan Library (Story 8.2) → Click "View Details" on card
  - Direct URL: `/teacher/lesson-plans/{lesson_plan_id}`
  - Teacher dashboard → Recommended lesson plan card
  - Search results → Lesson plan link

- **Exit Points:**
  - "Back to Library" button → Returns to lesson plan library
  - Download button → Initiates PDF download (stays on page)
  - Resource download buttons → Downloads individual files
  - Main navigation → Other teacher sections

- **Related Screens:**
  - Story 8.2: Lesson Plan Library Interface (parent page)
  - Story 8.9: Teacher Dashboard Overview (entry point)
  - Story 8.1: Lesson Plan Database Schema (data source)

### Accessibility Notes

- "Back to Library" button has clear label and keyboard support
- Page title uses proper heading hierarchy (`<h1>`)
- Metadata badges have descriptive text (not icons alone)
- Download button has `aria-label="Download lesson plan PDF"`
- All section headings use semantic HTML (`<h2>`, `<h3>`)
- Lists use proper semantic markup (`<ul>`, `<ol>`, `<li>`)
- PDF downloads are tagged for accessibility
- Resource file names are descriptive
- Download links have file type and size announced to screen readers
- Print styles ensure clean, accessible printed output
- Keyboard navigation supported throughout
- Focus indicators clearly visible
- Loading state announces "Loading lesson plan" to screen readers
- Error states use `role="alert"` for immediate announcement

---
