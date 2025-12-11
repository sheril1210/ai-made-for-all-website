# Story 5.2: Multiple-Choice Question (MCQ) Assessment Interface

**Epic:** Epic 5 - Assessment System & Grading

As a **student**,
I want **to complete multiple-choice assessments with instant validation**,
So that **I can test my knowledge and get immediate feedback on MCQ questions**.

**Acceptance Criteria:**

**Given** I am enrolled in a course with a published MCQ assessment
**When** I navigate to the assessment page
**Then** I see:
- Assessment title and description
- Time limit (if applicable) displayed prominently
- Total questions and points
- "Start Assessment" button

**When** I click "Start Assessment"
**Then** A new `student_assessment_attempts` record is created with `status = 'in_progress'`
**And** Timer starts counting (if time_limit_minutes is set)
**And** I see the first question with:
  - Question text
  - Radio buttons for MCQ options (from question_metadata.options)
  - "Previous" and "Next" navigation buttons
  - "Submit Assessment" button (enabled only on last question)
  - Progress indicator (e.g., "Question 3 of 10")

**When** I select an answer option
**Then** The answer is auto-saved to `student_answers` table (upsert pattern)
**And** The radio button remains checked
**And** No visual feedback about correctness is shown (prevent answer sharing)

**When** I navigate between questions
**Then** Previously selected answers are pre-filled
**And** Unanswered questions show empty radio buttons

**When** I click "Submit Assessment"
**Then** A confirmation modal appears: "Are you sure you want to submit? You cannot change answers after submission."
**When** I confirm submission
**Then** `student_assessment_attempts.status` is updated to 'submitted'
**And** `student_assessment_attempts.submitted_at` is set to now()
**And** MCQ questions are auto-graded:
  - `student_answers.is_correct` is set based on comparing answer_metadata with question_metadata.correct_answer
  - `student_answers.points_awarded` is set (full points if correct, 0 if incorrect)
**And** `calculate_attempt_score()` function computes total score
**And** `student_assessment_attempts.score` and `passed` are updated
**And** I am redirected to the assessment results page (Story 5.9)

**When** The time limit expires
**Then** The assessment is automatically submitted with current answers
**And** A notification shows: "Time's up! Your assessment has been submitted."

---

## UI Wireframe

```
ASSESSMENT START PAGE:
┌──────────────────────────────────────────────────────────────────────┐
│  Assessment: Module 3 Knowledge Check                                │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │                                                                  │ │
│  │  Test your knowledge of Neural Networks                         │ │
│  │                                                                  │ │
│  │  ⏱️  Time Limit: 30 minutes                                     │ │
│  │  📝  Total Questions: 10                                        │ │
│  │  🎯  Total Points: 100                                          │ │
│  │  ✅  Passing Score: 70%                                         │ │
│  │                                                                  │ │
│  │  Instructions:                                                   │ │
│  │  • Answer all questions to the best of your ability            │ │
│  │  • You can navigate between questions freely                   │ │
│  │  • Your answers are auto-saved                                 │ │
│  │  • Click Submit when you're ready to finish                    │ │
│  │                                                                  │ │
│  │              [ Start Assessment ]                               │ │
│  │                                                                  │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘

ASSESSMENT IN PROGRESS:
┌──────────────────────────────────────────────────────────────────────┐
│  Neural Networks Assessment        ⏱️ Time Remaining: 23:47        │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  Question 3 of 10                     [●●●○○○○○○○]                  │
│  ━━━━━━━━●──────────────────────────                                │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │                                                                  │ │
│  │  Question 3 (10 points):                                        │ │
│  │                                                                  │ │
│  │  What is the primary function of an activation function in      │ │
│  │  a neural network?                                              │ │
│  │                                                                  │ │
│  │  ○  A) To initialize the weights of the network                │ │
│  │                                                                  │ │
│  │  ●  B) To introduce non-linearity into the model               │ │
│  │                                                                  │ │
│  │  ○  C) To normalize the input data                             │ │
│  │                                                                  │ │
│  │  ○  D) To calculate the loss function                          │ │
│  │                                                                  │ │
│  │                                                                  │ │
│  │  ✓ Answer saved automatically                                   │ │
│  │                                                                  │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
│  [← Previous Question]                   [Next Question →]          │
│                                                                       │
│  [Submit Assessment]                                                 │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘

SUBMISSION CONFIRMATION:
┌──────────────────────────────────────────────────────────────────────┐
│  ⚠️  Confirm Submission                                             │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  Are you sure you want to submit your assessment?                    │
│                                                                       │
│  You have answered 8 of 10 questions.                                │
│  You cannot change your answers after submission.                    │
│                                                                       │
│  [ Cancel ]              [ Yes, Submit Assessment ]                  │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Assessment start page with overview (time, questions, points, passing score)
- Clear instructions for students
- Large "Start Assessment" button
- Timer display (countdown) in header
- Progress indicator showing current question (3 of 10)
- Visual progress bar
- Question number and point value
- Question text clearly displayed
- Radio button options for MCQ (single selection)
- Selected option indicated with filled circle (●)
- Unselected options with empty circle (○)
- Auto-save confirmation message
- Previous/Next navigation buttons
- Submit button (always visible)
- Confirmation modal before submission
- Warning about unanswered questions
- Auto-submit notification when time expires

---
