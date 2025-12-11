# Story 5.9: Teacher Bulk Feedback & Grading Efficiency

**Epic:** Epic 5 - Assessment System & Grading

As a **teacher**,
I want **bulk grading tools and reusable feedback snippets**,
So that **I can grade assessments efficiently at scale**.

**Acceptance Criteria:**

**Given** I am in the grading queue interface
**When** I grade multiple students with similar mistakes
**Then** I can use "Feedback Templates":
  - Dropdown showing saved feedback snippets
  - Examples: "Good work, but review the definition of X", "Excellent analysis!", "Missing key concept: Y"
  - Selecting a template pre-fills the feedback textarea
  - I can edit template text before saving

**When** I grade a question
**Then** I can save feedback as a reusable template:
  - "Save as Template" checkbox
  - Template name input field
  - Templates are stored in `teacher_feedback_templates` table:
    - `id`, `teacher_id`, `template_name`, `template_text`, `created_at`

**When** Grading similar questions across multiple students
**Then** I can use "Quick Grade" mode:
  - Points input has keyboard shortcuts (e.g., press "F" for full points, "H" for half points)
  - "Grade & Next" keyboard shortcut (Enter key)
  - Tab navigation between fields

**And** Grading interface shows student context:
  - Student's age group (10-13, 14-17, 18-22) displayed next to name
  - Student's Dreyfus stage (beginner, intermediate) shown
  - This helps calibrate feedback appropriateness

**When** I finish grading all pending assessments for a course
**Then** A summary appears:
  - Total graded: X students
  - Average score: Y%
  - Pass rate: Z%
  - "Export to CSV" button for grade records

## UI Wireframe

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Teacher: Grading Queue                               [Profile] [Settings] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Course: Machine Learning Basics  •  Assessment: Midterm Project           │
│                                                                             │
│  Pending: 24 submissions  •  Graded: 18  •  Total: 42 students            │
│                                                                             │
│  [Quick Grade Mode: ON]  •  Keyboard shortcuts enabled                    │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  GRADING INTERFACE                                                     ││
│  │                                                                         ││
│  │  Student: Sarah Johnson  •  Age: 15 (14-17)  •  Dreyfus: Intermediate ││
│  │  Submitted: Dec 10, 2025 at 3:45 PM                                   ││
│  │                                                                         ││
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  ││
│  │                                                                         ││
│  │  Question 1: Explain supervised learning (10 points)                   ││
│  │                                                                         ││
│  │  Student Answer:                                                       ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │ Supervised learning is when you train a machine learning model  │  ││
│  │  │ using labeled data. The model learns patterns from examples     │  ││
│  │  │ that have both input features and correct output labels.        │  ││
│  │  │ For example, training a model to recognize cats vs dogs using   │  ││
│  │  │ images that are labeled "cat" or "dog".                         │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  Points Earned:  ┌───────┐  / 10   [F] Full  [H] Half               ││
│  │                  │   9   │                                            ││
│  │                  └───────┘                                            ││
│  │                                                                         ││
│  │  Feedback:                                                             ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │ Excellent explanation! You captured the key concepts clearly.   │  ││
│  │  │ Consider adding an example of regression vs classification.     │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  Feedback Templates:  ┌───────────────────────────────────────┐      ││
│  │                       │ Select template...              [▼]   │      ││
│  │                       └───────────────────────────────────────┘      ││
│  │  Common:  • Excellent work!  • Good effort  • Review concept X       ││
│  │                                                                         ││
│  │  ☐ Save as Template:  ┌─────────────────────────────────────┐        ││
│  │                       │ Template name (optional)           │        ││
│  │                       └─────────────────────────────────────┘        ││
│  │                                                                         ││
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  ││
│  │                                                                         ││
│  │  Question 2: What is overfitting? (10 points)                         ││
│  │                                                                         ││
│  │  Student Answer:                                                       ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │ Overfitting is when a model memorizes the training data...      │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  [Grading interface continues for remaining questions...]             ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐        │
│  │  Grade & Next    │  │  Save Draft      │  │  Cancel          │        │
│  │  [Enter]         │  │                  │  │                  │        │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘        │
│                                                                             │
│  ⌨ Keyboard Shortcuts: [Enter] Grade & Next • [Tab] Next Field • [F] Full Points • [H] Half Points
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

FEEDBACK TEMPLATE DROPDOWN (Expanded):
┌────────────────────────────────────────────────────────────────────────────┐
│  Feedback Templates:  ┌───────────────────────────────────────┐            │
│                       │ Select template...              [▼]   │            │
│                       ├───────────────────────────────────────┤            │
│                       │ ✨ MY TEMPLATES                       │            │
│                       │ Excellent work - all concepts correct │            │
│                       │ Good effort, review definition of X   │            │
│                       │ Missing key concept: Y                │            │
│                       │ Great analysis, add more examples     │            │
│                       ├───────────────────────────────────────┤            │
│                       │ 📋 COMMON FEEDBACK                    │            │
│                       │ Excellent work!                       │            │
│                       │ Good progress, keep practicing        │            │
│                       │ Review lecture notes on this topic    │            │
│                       └───────────────────────────────────────┘            │
└────────────────────────────────────────────────────────────────────────────┘

SAVE TEMPLATE MODAL:
┌────────────────────────────────────────────────────────────────────────────┐
│  💾 Save Feedback as Template                                         [×] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Feedback Text:                                                            │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │ Excellent explanation! You captured the key concepts clearly.      │   │
│  │ Consider adding an example of regression vs classification.        │   │
│  └────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  Template Name:                                                            │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │ Great supervised learning explanation                              │   │
│  └────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  [i] This template will be saved to your reusable feedback library        │
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐                              │
│  │  Save Template   │  │     Cancel       │                              │
│  └──────────────────┘  └──────────────────┘                              │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

GRADING COMPLETE SUMMARY:
┌────────────────────────────────────────────────────────────────────────────┐
│  ✓ Grading Complete!                                                   [×] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Course: Machine Learning Basics                                           │
│  Assessment: Midterm Project                                               │
│                                                                             │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│                                                                             │
│  📊 GRADING SUMMARY                                                        │
│                                                                             │
│  Total Students Graded: 42                                                 │
│  Average Score: 84%                                                        │
│  Pass Rate: 88% (37/42 passed)                                            │
│                                                                             │
│  Score Distribution:                                                       │
│  90-100%: ████████████████ 16 students (38%)                              │
│  80-89%:  ████████████ 12 students (29%)                                  │
│  70-79%:  ████████ 9 students (21%)                                       │
│  60-69%:  ███ 3 students (7%)                                             │
│  Below 60%: ██ 2 students (5%)                                            │
│                                                                             │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│                                                                             │
│  Next Steps:                                                               │
│  • Students have been notified of their grades                            │
│  • 2 students need follow-up (scored below 60%)                           │
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐       │
│  │  Export to CSV   │  │  View Analytics  │  │     Close        │       │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘       │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

QUICK GRADE MODE (Keyboard Navigation):
┌────────────────────────────────────────────────────────────────────────────┐
│  ⚡ QUICK GRADE MODE ACTIVE                                                │
│                                                                             │
│  Keyboard Shortcuts:                                                       │
│  • [Enter]  = Grade & advance to next student                             │
│  • [Tab]    = Navigate between fields                                     │
│  • [F]      = Assign full points for current question                     │
│  • [H]      = Assign half points for current question                     │
│  • [Ctrl+S] = Save draft without advancing                                │
│  • [Esc]    = Exit grading (save progress)                                │
│                                                                             │
│  [i] Focus indicators and screen reader announcements active              │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Grading queue header showing:
  - Course and assessment title
  - Pending vs graded vs total submissions count
  - Quick Grade Mode toggle with keyboard shortcuts enabled indicator
- Student context panel:
  - Student name with age group (helps calibrate feedback appropriateness)
  - Dreyfus stage (beginner/intermediate/etc.) for context
  - Submission timestamp
- Question-by-question grading interface:
  - Question text with point value
  - Student answer display (scrollable text area)
  - Points earned input field with keyboard shortcuts ([F] full, [H] half)
  - Feedback textarea with rich text support
  - Feedback template dropdown with two sections:
    - My Templates (teacher's saved templates)
    - Common Feedback (platform defaults)
  - "Save as Template" checkbox with template name input
- Template selection functionality:
  - Dropdown pre-fills feedback textarea
  - Teacher can edit template text before applying
  - Quick access to frequently used feedback
- Save Template modal:
  - Shows feedback text being saved
  - Template name input field
  - Stored in `teacher_feedback_templates` table
- Action buttons:
  - Grade & Next (primary action with [Enter] keyboard shortcut)
  - Save Draft (for incomplete grading)
  - Cancel (discard changes)
- Keyboard navigation support:
  - Tab between fields
  - Enter to submit and advance
  - F for full points, H for half points
  - Ctrl+S to save draft
  - Esc to exit
- Grading complete summary modal showing:
  - Total students graded
  - Average score and pass rate
  - Score distribution histogram
  - Breakdown by score ranges with visual bars
  - Next steps (notifications sent, follow-up needed)
  - Export to CSV button for grade records
  - View Analytics link to assessment analytics dashboard
- Quick Grade Mode reference panel:
  - Complete list of keyboard shortcuts
  - Accessibility notes (focus indicators, screen reader support)
- Student context helps teachers:
  - Calibrate feedback for age appropriateness (10-13 vs 14-17 vs 18-22)
  - Adjust expectations based on Dreyfus stage
- Accessible: full keyboard navigation, ARIA live regions for feedback, clear focus states

---
