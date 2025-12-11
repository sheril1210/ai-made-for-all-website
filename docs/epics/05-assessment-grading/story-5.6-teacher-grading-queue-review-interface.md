# Story 5.6: Teacher Grading Queue & Review Interface

**Epic:** Epic 5 - Assessment System & Grading

As a **teacher**,
I want **a grading queue showing all submitted assessments requiring manual review**,
So that **I can efficiently grade text and file upload answers**.

**Acceptance Criteria:**

**Given** I am logged in as a teacher
**When** I navigate to `/teacher/grading-queue`
**Then** I see a table of assessments requiring manual grading with columns:
- Student name (from profiles.full_name)
- Course title
- Assessment title
- Submission date (student_assessment_attempts.submitted_at)
- Status badge:
  - "Pending Review" (status = 'submitted')
  - "Partially Graded" (some answers graded, some pending)
  - "Graded" (all answers graded, status = 'graded')
- "Review" button

**And** Table is sortable by submission date (oldest first by default)
**And** Filters exist:
  - Course dropdown (show only my courses)
  - Status filter (Pending / Partially Graded / All)

**When** I click "Review" on an assessment
**Then** I am taken to `/teacher/grading/{attempt_id}`
**And** I see:
  - Student name and assessment title
  - All questions in sequence
  - For MCQ questions: Student answer, correct answer, auto-graded result (read-only)
  - For text/file questions: Question text, student answer/file, grading interface

**When** I view a short-answer question
**Then** I see:
  - Question text
  - Student's answer text (read-only)
  - Points input field (0 to question.points)
  - Feedback textarea (optional)
  - "Grade Next" button

**When** I view a file upload question
**Then** I see:
  - Question text
  - File preview (embedded PDF viewer or image display)
  - Download button
  - Points input field
  - Feedback textarea

**When** I enter points and click "Grade Next"
**Then** `student_answers` is updated:
  - `points_awarded` = entered value
  - `feedback` = entered text
  - `graded_by` = my user_id
  - `graded_at` = now()
**And** Next ungraded question appears automatically
**And** Progress indicator updates (e.g., "5 of 8 questions graded")

**When** All questions are graded
**Then** `calculate_attempt_score()` is called to compute final score
**And** `student_assessment_attempts` is updated:
  - `status = 'graded'`
  - `score` = final calculated score
  - `passed` = TRUE/FALSE based on passing_score
**And** Confirmation appears: "Assessment graded successfully"
**And** Student notification is triggered (Story 5.10)
**And** I am returned to the grading queue

---

## UI Wireframe

```
GRADING QUEUE LIST:
┌──────────────────────────────────────────────────────────────────────┐
│  Teacher Grading Queue                                               │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  Filters: [All Courses ▼]  [Pending Review ▼]     🔍 Search         │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │ Student      │ Course      │ Assessment   │ Submitted  │ Status │ │
│  ├──────────────┼─────────────┼──────────────┼────────────┼────────┤ │
│  │ Sarah Ahmed  │ Intro to AI │ Module 3 Quiz│ 3/14 10:30 │ ⏳ Pen│ │
│  │              │             │              │            │ -ding  │ │
│  │              │             │              │ [Review]           │ │
│  ├──────────────┼─────────────┼──────────────┼────────────┼────────┤ │
│  │ John Smith   │ Python 101  │ Final Exam   │ 3/13 15:45 │ 📝 Par│ │
│  │              │             │              │            │ -tial  │ │
│  │              │             │              │ [Review]           │ │
│  ├──────────────┼─────────────┼──────────────┼────────────┼────────┤ │
│  │ Maya Patel   │ Intro to AI │ Module 2 Quiz│ 3/12 09:15 │ ⏳ Pen│ │
│  │              │             │              │            │ -ding  │ │
│  │              │             │              │ [Review]           │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
│  Page 1 of 3                          [← Previous]  [Next →]        │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘

GRADING REVIEW INTERFACE:
┌──────────────────────────────────────────────────────────────────────┐
│  Grading: Sarah Ahmed - Module 3 Knowledge Check                     │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  Progress: 5 of 8 questions graded  [●●●●●○○○]                      │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │ Question 1 (MCQ) - Auto-graded                                  │ │
│  │ What is supervised learning?                                    │ │
│  │                                                                  │ │
│  │ Student Answer: B) Learning with labeled data                  │ │
│  │ Correct Answer: B) Learning with labeled data                  │ │
│  │ ✅ Correct - 10/10 points                                       │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │ Question 5 (Short Answer) - Needs Grading                       │ │
│  │                                                                  │ │
│  │ Explain the difference between supervised and unsupervised      │ │
│  │ learning. Provide one example of each.                          │ │
│  │                                                                  │ │
│  │ ┌──────────────────────────────────────────────────────────────┐│ │
│  │ │ Student Answer:                                              ││ │
│  │ │                                                              ││ │
│  │ │ Supervised learning uses labeled data to train models,       ││ │
│  │ │ where the algorithm learns from input-output pairs. For      ││ │
│  │ │ example, email spam detection uses labeled emails            ││ │
│  │ │ (spam/not spam) to train the classifier.                     ││ │
│  │ │                                                              ││ │
│  │ │ Unsupervised learning works with unlabeled data and finds    ││ │
│  │ │ patterns automatically. For example, customer segmentation   ││ │
│  │ │ in marketing groups customers based on purchasing behavior   ││ │
│  │ │ without predefined categories.                               ││ │
│  │ └──────────────────────────────────────────────────────────────┘│ │
│  │                                                                  │ │
│  │ Points (0-15): [14__________]                                   │ │
│  │                                                                  │ │
│  │ Feedback (optional):                                            │ │
│  │ ┌──────────────────────────────────────────────────────────────┐│ │
│  │ │ Excellent explanation! Both examples are clear and           ││ │
│  │ │ accurate. -1 for minor grammar issue.                        ││ │
│  │ └──────────────────────────────────────────────────────────────┘│ │
│  │                                                                  │ │
│  │              [ Grade & Next Question → ]                        │ │
│  │                                                                  │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
│  [← Previous Question]          [Skip]          [Save & Exit]       │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Grading queue table with sortable columns
- Filters for course and status
- Search functionality for finding specific students
- Status badges (Pending Review, Partially Graded, Graded)
- Submission date sorting (oldest first by default)
- "Review" button for each assessment
- Progress indicator showing graded vs. total questions
- Auto-graded MCQ questions (read-only display)
- Student answer displayed in read-only text box
- Points input field with range validation (0 to max points)
- Optional feedback text area for teacher comments
- "Grade & Next Question" button for workflow efficiency
- Auto-advance to next ungraded question
- Previous/Next navigation for manual control
- Skip button to defer difficult questions
- Save & Exit to pause grading and return later
- Final confirmation upon completing all questions
- Pagination for large grading queues

---
