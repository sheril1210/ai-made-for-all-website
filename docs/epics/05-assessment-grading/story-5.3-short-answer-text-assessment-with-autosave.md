# Story 5.3: Short-Answer Text Assessment with Autosave

**Epic:** Epic 5 - Assessment System & Grading

As a **student**,
I want **to answer short-answer questions with autosave functionality**,
So that **I don't lose my work if my browser closes unexpectedly**.

**Acceptance Criteria:**

**Given** I am taking an assessment with short-answer questions
**When** I view a short-answer question
**Then** I see:
- Question text
- Large text area (minimum 5 rows, resizable)
- Character count indicator (e.g., "245 characters")
- "Save Draft" button
- "Previous" and "Next" navigation buttons

**When** I type into the text area
**Then** Autosave triggers after 3 seconds of inactivity (debounced)
**And** Answer is upserted to `student_answers` table:
  - `answer_text` = textarea content
  - `is_correct` = NULL (requires manual grading)
  - `points_awarded` = NULL
**And** A subtle indicator shows "Saved" (fades out after 2 seconds)

**When** I click "Save Draft" manually
**Then** Answer is immediately saved
**And** Success indicator appears

**When** I navigate away and return to the question
**Then** Previously saved text is pre-filled in the textarea

**When** I submit the assessment
**Then** All short-answer questions are marked with `is_correct = NULL`
**And** `student_assessment_attempts.status = 'submitted'`
**And** Questions requiring manual grading prevent automatic score calculation
**And** `student_assessment_attempts.score = NULL` (pending teacher review)
**And** I see a message: "Your assessment has been submitted. Results will be available after teacher review."

---

## UI Wireframe

```
┌──────────────────────────────────────────────────────────────────────┐
│  Neural Networks Assessment        ⏱️ Time Remaining: 18:32        │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  Question 5 of 10                     [●●●●●○○○○○]                  │
│  ━━━━━━━━━━━━●───────────────────────                               │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │                                                                  │ │
│  │  Question 5 (15 points):                                        │ │
│  │                                                                  │ │
│  │  Explain the difference between supervised and unsupervised     │ │
│  │  learning. Provide one example of each.                         │ │
│  │                                                                  │ │
│  │  ┌────────────────────────────────────────────────────────────┐ │ │
│  │  │                                                             │ │ │
│  │  │ Supervised learning uses labeled data to train models,     │ │ │
│  │  │ where the algorithm learns from input-output pairs. For    │ │ │
│  │  │ example, email spam detection uses labeled emails          │ │ │
│  │  │ (spam/not spam) to train the classifier.                   │ │ │
│  │  │                                                             │ │ │
│  │  │ Unsupervised learning works with unlabeled data and        │ │ │
│  │  │ finds patterns automatically. For example, customer        │ │ │
│  │  │ segmentation in marketing groups customers based on        │ │ │
│  │  │ purchasing behavior without predefined categories.         │ │ │
│  │  │                                                             │ │ │
│  │  │                                                             │ │ │
│  │  │                                                             │ │ │
│  │  │_                                                            │ │ │
│  │  └────────────────────────────────────────────────────────────┘ │ │
│  │                                                                  │ │
│  │  245 characters                          ✓ Saved 2 seconds ago │ │
│  │                                                                  │ │
│  │  [ Save Draft ]                                                 │ │
│  │                                                                  │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
│  [← Previous Question]                   [Next Question →]          │
│                                                                       │
│  [Submit Assessment]                                                 │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘

SUBMISSION PENDING REVIEW:
┌──────────────────────────────────────────────────────────────────────┐
│  ✓ Assessment Submitted                                             │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  Your assessment has been submitted successfully!                    │
│                                                                       │
│  Results will be available after teacher review.                     │
│                                                                       │
│  You will receive a notification when grading is complete.           │
│                                                                       │
│  Submitted: March 15, 2025 at 2:30 PM                               │
│                                                                       │
│  [ Return to Dashboard ]                                             │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Question number and point value
- Question text with clear instructions
- Large resizable text area (minimum 5 rows)
- Cursor blinking in text area (active input)
- Character count indicator (updates live)
- Auto-save status indicator ("Saved X seconds ago")
- Auto-save triggers after 3 seconds of inactivity
- Manual "Save Draft" button for immediate save
- Success indicator fades after 2 seconds
- Previous/Next navigation buttons
- Submit button always visible
- Submitted answers persist when navigating between questions
- Post-submission confirmation message
- Clear messaging about pending teacher review
- Notification promise for grading completion
- Return to dashboard action

---
